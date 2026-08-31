import { BaseEntity } from '../entities/BaseEntity';

export interface IRepository<T extends BaseEntity> {
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  save(entity: T): Promise<void>;
  delete(id: string): Promise<void>;
  update(entity: T): Promise<void>;
  /**
   * Returns the number of documents in the collection without fetching
   * their contents. Backed by Firestore's native count aggregation query
   * (getCountFromServer) — added for M-6 so callers that only need a
   * total (e.g. GetStudentDashboardUseCase's totalLessons) no longer have
   * to read every document via findAll() just to measure the collection.
   */
  count(): Promise<number>;
}