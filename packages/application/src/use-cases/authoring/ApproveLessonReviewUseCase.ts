import { ILessonRepository } from '@onebillionlearners/domain';
import { IReviewRepository } from '@onebillionlearners/domain';
import { NotFoundError } from '@onebillionlearners/shared';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireRole } from '../../authorization/AuthContext';

export class ApproveLessonReviewUseCase {
  private logger = createLogger('ApproveLessonReviewUseCase');

  constructor(
    private lessonRepo: ILessonRepository,
    private reviewRepo: IReviewRepository
  ) {}

  async execute(caller: Caller, reviewId: string): Promise<void> {
    requireRole(caller, ['Teacher', 'Admin']);
    const review = await this.reviewRepo.findById(reviewId);
    if (!review) {
      throw new NotFoundError('Review', reviewId);
    }

    // H-4: verify the lesson exists BEFORE mutating the review, so a
    // missing lesson throws instead of silently approving a review whose
    // lesson can never be published.
    const lesson = await this.lessonRepo.findById(review.lessonId);
    if (!lesson) {
      throw new NotFoundError('Lesson', review.lessonId);
    }

    review.approve();
    await this.reviewRepo.update(review);

    lesson.changeStatus('published');
    await this.lessonRepo.update(lesson);
    this.logger.info(`Lesson ${lesson.id} published after review approval.`);
    this.logger.info(`Review approved: ${reviewId}`);
  }
}