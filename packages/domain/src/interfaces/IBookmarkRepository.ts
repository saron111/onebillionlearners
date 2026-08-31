import { IRepository } from './IRepository';
import { Bookmark } from '../entities/Bookmark';

export interface IBookmarkRepository extends IRepository<Bookmark> {
  findByUser(userId: string): Promise<Bookmark[]>;
  findByUserAndLesson(userId: string, lessonId: string): Promise<Bookmark | null>;
}
