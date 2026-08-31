import { School } from '@onebillionlearners/domain';
import { ISchoolRepository, IOrganizationRepository } from '@onebillionlearners/domain';
import { NotFoundError } from '@onebillionlearners/shared';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireRole } from '../../authorization/AuthContext';

export class CreateSchoolUseCase {
  private logger = createLogger('CreateSchoolUseCase');

  constructor(
    private schoolRepo: ISchoolRepository,
    private orgRepo: IOrganizationRepository,
  ) {}

  async execute(caller: Caller, name: string, organizationId: string, address?: string): Promise<School> {
    requireRole(caller, ['Admin']);
    const org = await this.orgRepo.findById(organizationId);
    if (!org) throw new NotFoundError('Organization', organizationId);

    const school = new School(crypto.randomUUID(), {
      name,
      organizationId,
      address,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await this.schoolRepo.save(school);
    this.logger.info(`School created: ${school.id} (${name}) under org ${organizationId}`);
    return school;
  }
}