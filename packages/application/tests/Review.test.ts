import { describe, it, expect } from 'vitest';
import { NotFoundError, ValidationError } from '@onebillionlearners/shared';
import { ApproveLessonReviewUseCase } from '../src/use-cases/authoring/ApproveLessonReviewUseCase';
import { SubmitLessonForReviewUseCase } from '../src/use-cases/authoring/SubmitLessonForReviewUseCase';
import { FakeLessonRepository, FakeReviewRepository } from './fake-repositories';
import { Lesson, Review } from '@onebillionlearners/domain';

const TEACHER = { userId: 'teacher-1', role: 'Teacher' as const };

function makeLesson(id: string, status: Lesson['status'] = 'review') {
  return new Lesson(id, {
    title: 'Fractions',
    description: 'desc',
    content: [],
    packId: 'pack-1',
    order: 0,
    status,
    createdBy: 'teacher-1',
  });
}

describe('ApproveLessonReviewUseCase (H-4)', () => {
  it('throws NotFoundError and does not persist the approval when the lesson is missing', async () => {
    const lessonRepo = new FakeLessonRepository();
    const reviewRepo = new FakeReviewRepository();
    await reviewRepo.save(new Review('review-1', {
      lessonId: 'missing-lesson',
      reviewerId: 'teacher-1',
      status: 'pending',
    }));
    const useCase = new ApproveLessonReviewUseCase(lessonRepo, reviewRepo);

    await expect(useCase.execute(TEACHER, 'review-1')).rejects.toBeInstanceOf(NotFoundError);

    // The review must remain pending: it must not be silently approved
    // when the lesson-side update cannot happen.
    const review = await reviewRepo.findById('review-1');
    expect(review?.status).toBe('pending');
  });

  it('publishes the lesson and approves the review when the lesson exists', async () => {
    const lessonRepo = new FakeLessonRepository();
    await lessonRepo.save(makeLesson('lesson-1'));
    const reviewRepo = new FakeReviewRepository();
    await reviewRepo.save(new Review('review-1', {
      lessonId: 'lesson-1',
      reviewerId: 'teacher-1',
      status: 'pending',
    }));
    const useCase = new ApproveLessonReviewUseCase(lessonRepo, reviewRepo);

    await useCase.execute(TEACHER, 'review-1');

    expect((await reviewRepo.findById('review-1'))?.status).toBe('approved');
    expect((await lessonRepo.findById('lesson-1'))?.status).toBe('published');
  });
});

describe('SubmitLessonForReviewUseCase (M-2)', () => {
  it('throws when a pending review already exists for the lesson', async () => {
    const lessonRepo = new FakeLessonRepository();
    await lessonRepo.save(makeLesson('lesson-1', 'draft'));
    const reviewRepo = new FakeReviewRepository();
    await reviewRepo.save(new Review('existing-review', {
      lessonId: 'lesson-1',
      reviewerId: 'teacher-1',
      status: 'pending',
    }));
    const useCase = new SubmitLessonForReviewUseCase(lessonRepo, reviewRepo);

    await expect(useCase.execute(TEACHER, 'lesson-1', 'teacher-2')).rejects.toBeInstanceOf(ValidationError);
  });

  it('creates a review when no pending review exists for the lesson', async () => {
    const lessonRepo = new FakeLessonRepository();
    await lessonRepo.save(makeLesson('lesson-1', 'draft'));
    const reviewRepo = new FakeReviewRepository();
    const useCase = new SubmitLessonForReviewUseCase(lessonRepo, reviewRepo);

    const review = await useCase.execute(TEACHER, 'lesson-1', 'teacher-2');

    expect(review.status).toBe('pending');
    expect((await lessonRepo.findById('lesson-1'))?.status).toBe('review');
  });
});