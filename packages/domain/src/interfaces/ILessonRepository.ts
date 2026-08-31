import { IRepository } from './IRepository';
import { Lesson } from '../entities/Lesson';

export interface ILessonRepository extends IRepository<Lesson> {
  findByPack(packId: string): Promise<Lesson[]>;
}
