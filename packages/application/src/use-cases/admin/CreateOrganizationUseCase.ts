import { Organization } from '@onebillionlearners/domain';
import { IOrganizationRepository } from '@onebillionlearners/domain';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireRole } from '../../authorization/AuthContext';

export class CreateOrganizationUseCase {
  private logger = createLogger('CreateOrganizationUseCase');

  constructor(private orgRepo: IOrganizationRepository) {}

  async execute(caller: Caller, name: string, description?: string): Promise<Organization> {
    requireRole(caller, ['Admin']);
    const organization = new Organization(crypto.randomUUID(), {
      name,
      description,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await this.orgRepo.save(organization);
    this.logger.info(`Organization created: ${organization.id} (${name})`);
    return organization;
  }
}