import { ILessonRepository } from '@onebillionlearners/domain';
import { IReviewRepository } from '@onebillionlearners/domain';
import { Review } from '@onebillionlearners/domain';
import { NotFoundError, ValidationError } from '@onebillionlearners/shared';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireRole } from '../../authorization/AuthContext';

export class SubmitLessonForReviewUseCase {
  private logger = createLogger('SubmitLessonForReviewUseCase');

  constructor(
    private lessonRepo: ILessonRepository,
    private reviewRepo: IReviewRepository
  ) {}

  async execute(caller: Caller, lessonId: string, reviewerId: string): Promise<Review> {
    requireRole(caller, ['Teacher', 'Admin']);
    const lesson = await this.lessonRepo.findById(lessonId);
    if (!lesson) {
      throw new NotFoundError('Lesson', lessonId);
    }

    // M-2: reject if a pending review already exists for this lesson
    const pending = await this.reviewRepo.findPendingByLesson(lessonId);
    if (pending.length > 0) {
      throw new ValidationError(`Lesson ${lessonId} already has a pending review`);
    }

    // Change lesson status to review
    lesson.changeStatus('review');
    await this.lessonRepo.update(lesson);

    // Create review record
    const review = new Review(crypto.randomUUID(), {
      lessonId,
      reviewerId,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await this.reviewRepo.save(review);

    this.logger.info(`Lesson submitted for review: ${lessonId} by reviewer ${reviewerId}`);
    return review;
  }
}