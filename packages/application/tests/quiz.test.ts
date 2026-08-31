import { describe, it, expect } from 'vitest';
import { ValidationError } from '@onebillionlearners/shared';
import { SubmitQuizUseCase } from '../src/use-cases/learning/SubmitQuizUseCase';
import { FakeQuizRepository, FakeProgressRepository } from './fake-repositories';
import { Quiz } from '@onebillionlearners/domain';

const STUDENT = { userId: 'student-1', role: 'Student' as const };

describe('SubmitQuizUseCase (H-2)', () => {
  it('rejects a zero-question quiz instead of persisting a NaN score', async () => {
    const quizRepo = new FakeQuizRepository();
    await quizRepo.save(new Quiz('quiz-empty', {
      title: 'Empty quiz',
      lessonId: 'lesson-1',
      questions: [],
    }));
    const progressRepo = new FakeProgressRepository();
    const useCase = new SubmitQuizUseCase(quizRepo, progressRepo);

    await expect(useCase.execute(STUDENT, 'quiz-empty', 'student-1', [])).rejects.toBeInstanceOf(ValidationError);

    // No progress record should have been written for this attempt.
    const progress = await progressRepo.findByUserAndLesson('student-1', 'lesson-1');
    expect(progress).toBeNull();
  });

  it('computes a valid 0-100 score for a normal quiz', async () => {
    const quizRepo = new FakeQuizRepository();
    await quizRepo.save(new Quiz('quiz-1', {
      title: 'Fractions quiz',
      lessonId: 'lesson-1',
      questions: [
        { question: '1/2 + 1/2 = ?', options: ['1', '2'], correctAnswer: 0 },
        { question: '1/4 + 1/4 = ?', options: ['1/2', '1'], correctAnswer: 0 },
      ],
    }));
    const progressRepo = new FakeProgressRepository();
    const useCase = new SubmitQuizUseCase(quizRepo, progressRepo);

    const result = await useCase.execute(STUDENT, 'quiz-1', 'student-1', [0, 1]);

    expect(result.total).toBe(2);
    expect(result.correct).toBe(1);
    expect(result.score).toBe(50);
    expect(Number.isNaN(result.score)).toBe(false);

    const progress = await progressRepo.findByUserAndLesson('student-1', 'lesson-1');
    expect(progress?.score).toBe(50);
    expect(progress?.completed).toBe(true);
  });
});