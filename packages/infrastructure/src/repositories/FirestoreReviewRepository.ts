import { DocumentData } from 'firebase/firestore';
import { FirestoreRepository } from './base/FirestoreRepository';
import { Review } from '@onebillionlearners/domain';

export class FirestoreReviewRepository extends FirestoreRepository<Review> {
  protected collectionName = 'reviews';

  protected fromFirestore(data: DocumentData, id: string): Review {
    return new Review(id, {
      lessonId: data.lessonId,
      reviewerId: data.reviewerId,
      status: data.status,
      feedback: data.feedback,
      createdAt: data.createdAt?.toDate(),
      updatedAt: data.updatedAt?.toDate(),
    });
  }

  protected toFirestore(entity: Review): DocumentData {
    return {
      lessonId: entity.lessonId,
      reviewerId: entity.reviewerId,
      status: entity.status,
      feedback: entity.feedback,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      deletedAt: entity.deletedAt,
    };
  }

  async findByLesson(lessonId: string): Promise<Review[]> {
    const { where } = await import('firebase/firestore');
    return this.queryConstraints([where('lessonId', '==', lessonId)]);
  }

  async findByReviewer(reviewerId: string): Promise<Review[]> {
    const { where } = await import('firebase/firestore');
    return this.queryConstraints([where('reviewerId', '==', reviewerId)]);
  }

  async findPendingByLesson(lessonId: string): Promise<Review[]> {
    const { where } = await import('firebase/firestore');
    return this.queryConstraints([
      where('lessonId', '==', lessonId),
      where('status', '==', 'pending')
    ]);
  }
}
