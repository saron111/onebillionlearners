import { IRepository } from './IRepository';
import { School } from '../entities/School';

export interface ISchoolRepository extends IRepository<School> {
  findByOrganization(organizationId: string): Promise<School[]>;
}
