import { ILessonRepository } from '@onebillionlearners/domain';
import { IReviewRepository } from '@onebillionlearners/domain';
import { NotFoundError } from '@onebillionlearners/shared';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireRole } from '../../authorization/AuthContext';

export class RejectLessonReviewUseCase {
  private logger = createLogger('RejectLessonReviewUseCase');

  constructor(
    private lessonRepo: ILessonRepository,
    private reviewRepo: IReviewRepository
  ) {}

  async execute(caller: Caller, reviewId: string, feedback: string): Promise<void> {
    requireRole(caller, ['Teacher', 'Admin']);
    const review = await this.reviewRepo.findById(reviewId);
    if (!review) {
      throw new NotFoundError('Review', reviewId);
    }

    // H-4: verify the lesson exists before mutating the review.
    const lesson = await this.lessonRepo.findById(review.lessonId);
    if (!lesson) {
      throw new NotFoundError('Lesson', review.lessonId);
    }

    review.reject(feedback);
    await this.reviewRepo.update(review);

    lesson.changeStatus('draft');
    await this.lessonRepo.update(lesson);
    this.logger.info(`Lesson ${lesson.id} reverted to draft after rejection.`);
    this.logger.info(`Review rejected: ${reviewId}`);
  }
}