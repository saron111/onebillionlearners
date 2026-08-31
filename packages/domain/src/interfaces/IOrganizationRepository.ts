import { IRepository } from './IRepository';
import { Organization } from '../entities/Organization';

export interface IOrganizationRepository extends IRepository<Organization> {
  findByName(name: string): Promise<Organization[]>;
}
