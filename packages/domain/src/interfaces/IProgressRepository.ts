import { IRepository } from './IRepository';
import { Progress } from '../entities/Progress';

export interface IProgressRepository extends IRepository<Progress> {
  findByUserAndLesson(userId: string, lessonId: string): Promise<Progress | null>;
  findByUser(userId: string): Promise<Progress[]>;
}
