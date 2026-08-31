import { IRepository } from './IRepository';
import { Version } from '../entities/Version';

export interface IVersionRepository extends IRepository<Version> {
  findByLesson(lessonId: string): Promise<Version[]>;
  getLatestVersion(lessonId: string): Promise<Version | null>;
}
