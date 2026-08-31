import { IRepository } from './IRepository';
import { Quiz } from '../entities/Quiz';

export interface IQuizRepository extends IRepository<Quiz> {
  findByLesson(lessonId: string): Promise<Quiz[]>;
}
