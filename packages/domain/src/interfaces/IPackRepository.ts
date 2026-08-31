import { IRepository } from './IRepository';
import { Pack } from '../entities/Pack';

export interface IPackRepository extends IRepository<Pack> {
  findByCurriculum(curriculumId: string): Promise<Pack[]>;
}
