import { IRepository } from './IRepository';
import { Review } from '../entities/Review';

export interface IReviewRepository extends IRepository<Review> {
  findByLesson(lessonId: string): Promise<Review[]>;
  findByReviewer(reviewerId: string): Promise<Review[]>;
  findPendingByLesson(lessonId: string): Promise<Review[]>;
}
