import { IRepository } from './IRepository';
import { Curriculum } from '../entities/Curriculum';

export interface ICurriculumRepository extends IRepository<Curriculum> {
  findBySchool(schoolId: string): Promise<Curriculum[]>;
  findByStatus(status: 'draft' | 'published' | 'archived'): Promise<Curriculum[]>;
}
