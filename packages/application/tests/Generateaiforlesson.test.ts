import { describe, it, expect } from 'vitest';
import { NotFoundError, ValidationError, ForbiddenError, UnauthorizedError } from '@onebillionlearners/shared';
import { GenerateAIForLessonUseCase } from '../src/use-cases/authoring/GenerateAIForLessonUseCase';
import { FakeLessonRepository, FakeQuizRepository, FakeAIProvider } from './fake-repositories';
import { Lesson } from '@onebillionlearners/domain';

const TEACHER = { userId: 'teacher-1', role: 'Teacher' as const };
const STUDENT = { userId: 'student-1', role: 'Student' as const };

function makeLesson(id: string) {
  return new Lesson(id, {
    title: 'Draft lesson',
    description: 'desc',
    content: [],
    packId: 'pack-1',
    order: 0,
    status: 'draft',
    createdBy: 'teacher-1',
  });
}

describe('GenerateAIForLessonUseCase (P0: real AI output must be validated before persistence)', () => {
  it('rejects a caller without Teacher/Admin role', async () => {
    const lessonRepo = new FakeLessonRepository();
    await lessonRepo.save(makeLesson('lesson-1'));
    const aiProvider = new FakeAIProvider();
    const useCase = new GenerateAIForLessonUseCase(lessonRepo, aiProvider);

    await expect(
      useCase.execute(STUDENT, 'lesson-1', 'fractions', 'beginner')
    ).rejects.toThrow(ForbiddenError);
  });

  it('rejects an unauthenticated caller', async () => {
    const lessonRepo = new FakeLessonRepository();
    await lessonRepo.save(makeLesson('lesson-1'));
    const aiProvider = new FakeAIProvider();
    const useCase = new GenerateAIForLessonUseCase(lessonRepo, aiProvider);

    await expect(
      useCase.execute(null, 'lesson-1', 'fractions', 'beginner')
    ).rejects.toThrow(UnauthorizedError);
  });

  it('throws NotFoundError when the lesson does not exist', async () => {
    const lessonRepo = new FakeLessonRepository();
    const aiProvider = new FakeAIProvider();
    const useCase = new GenerateAIForLessonUseCase(lessonRepo, aiProvider);

    await expect(
      useCase.execute(TEACHER, 'missing-lesson', 'fractions', 'beginner')
    ).rejects.toThrow(NotFoundError);
  });

  it('updates the lesson content and language, and persists the quiz, on valid AI output', async () => {
    const lessonRepo = new FakeLessonRepository();
    const quizRepo = new FakeQuizRepository();
    await lessonRepo.save(makeLesson('lesson-1'));
    const aiProvider = new FakeAIProvider();
    aiProvider.structuredResponse = {
      title: 'Fractions for beginners',
      content: 'A fraction represents part of a whole.',
      objectives: ['Identify a numerator', 'Identify a denominator'],
      language: 'am',
      quiz: {
        questions: [{ question: 'What is 1/2?', options: ['Half', 'Third'], correctAnswer: 0 }],
      },
    };
    const useCase = new GenerateAIForLessonUseCase(lessonRepo, aiProvider, quizRepo);

    const result = await useCase.execute(TEACHER, 'lesson-1', 'fractions', 'beginner', 'am');

    expect(result.language).toBe('am');
    const updated = await lessonRepo.findById('lesson-1');
    expect(updated?.language).toBe('am');
    expect(updated?.content).toEqual([
      { type: 'text', data: { text: 'A fraction represents part of a whole.' } },
    ]);

    const quizzes = await quizRepo.findByLesson('lesson-1');
    expect(quizzes).toHaveLength(1);
    expect(quizzes[0].questions[0].correctAnswer).toBe(0);
  });

  it('does NOT persist anything when the AI output fails validation (missing title)', async () => {
    const lessonRepo = new FakeLessonRepository();
    const quizRepo = new FakeQuizRepository();
    const original = makeLesson('lesson-1');
    await lessonRepo.save(original);
    const aiProvider = new FakeAIProvider();
    aiProvider.structuredResponse = {
      // no title
      content: 'Some content',
      objectives: ['obj'],
      language: 'en',
    };
    const useCase = new GenerateAIForLessonUseCase(lessonRepo, aiProvider, quizRepo);

    await expect(
      useCase.execute(TEACHER, 'lesson-1', 'fractions', 'beginner')
    ).rejects.toThrow(ValidationError);

    const unchanged = await lessonRepo.findById('lesson-1');
    expect(unchanged?.content).toEqual([]); // untouched — no partial write
    expect(unchanged?.language).toBe('en'); // untouched default
    expect(await quizRepo.findByLesson('lesson-1')).toHaveLength(0);
  });

  it('does NOT persist anything when the AI output has an invalid quiz (bad correctAnswer index)', async () => {
    const lessonRepo = new FakeLessonRepository();
    const quizRepo = new FakeQuizRepository();
    await lessonRepo.save(makeLesson('lesson-1'));
    const aiProvider = new FakeAIProvider();
    aiProvider.structuredResponse = {
      title: 'Fractions',
      content: 'Some content',
      objectives: ['obj'],
      language: 'en',
      quiz: { questions: [{ question: 'Q?', options: ['A', 'B'], correctAnswer: 9 }] },
    };
    const useCase = new GenerateAIForLessonUseCase(lessonRepo, aiProvider, quizRepo);

    await expect(
      useCase.execute(TEACHER, 'lesson-1', 'fractions', 'beginner')
    ).rejects.toThrow(ValidationError);

    const unchanged = await lessonRepo.findById('lesson-1');
    expect(unchanged?.content).toEqual([]);
    expect(await quizRepo.findByLesson('lesson-1')).toHaveLength(0);
  });

  it('still updates lesson content when no quizRepo is supplied, even if AI generated a quiz', async () => {
    const lessonRepo = new FakeLessonRepository();
    await lessonRepo.save(makeLesson('lesson-1'));
    const aiProvider = new FakeAIProvider();
    aiProvider.structuredResponse = {
      title: 'Fractions',
      content: 'Some content',
      objectives: ['obj'],
      language: 'en',
      quiz: { questions: [{ question: 'Q?', options: ['A', 'B'], correctAnswer: 0 }] },
    };
    const useCase = new GenerateAIForLessonUseCase(lessonRepo, aiProvider); // no quizRepo

    const result = await useCase.execute(TEACHER, 'lesson-1', 'fractions', 'beginner');
    expect(result.content).toBe('Some content');
    const updated = await lessonRepo.findById('lesson-1');
    expect(updated?.content).toEqual([{ type: 'text', data: { text: 'Some content' } }]);
  });
});