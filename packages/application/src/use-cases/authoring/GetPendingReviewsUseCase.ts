import { IReviewRepository } from '@onebillionlearners/domain';
import { Review } from '@onebillionlearners/domain';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireRole } from '../../authorization/AuthContext';

/**
 * Read-side counterpart to ApproveLessonReviewUseCase / RejectLessonReviewUseCase.
 *
 * The review queue UI (apps/web/app/teacher/reviews/page.tsx) previously
 * called `container.resolve('IReviewRepository').findAll()` directly,
 * bypassing the Application layer's authorization boundary entirely — any
 * client-side code (or a forged fetch) could read every review record
 * with no role check at all. This use case is now the trust boundary for
 * that read, matching the Teacher/Admin role requirement already enforced
 * on the corresponding write use cases.
 */
export class GetPendingReviewsUseCase {
  private logger = createLogger('GetPendingReviewsUseCase');

  constructor(private reviewRepo: IReviewRepository) {}

  async execute(caller: Caller): Promise<Review[]> {
    requireRole(caller, ['Teacher', 'Admin']);
    const all = await this.reviewRepo.findAll();
    return all.filter(r => r.status === 'pending');
  }
}