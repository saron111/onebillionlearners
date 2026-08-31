import { IPackRepository } from '@onebillionlearners/domain';
import { NotFoundError } from '@onebillionlearners/shared';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireRole } from '../../authorization/AuthContext';

export class UpdatePackUseCase {
  private logger = createLogger('UpdatePackUseCase');

  constructor(private packRepo: IPackRepository) {}

  async execute(
    caller: Caller,
    packId: string,
    updates: {
      name?: string;
      description?: string;
      order?: number;
      status?: 'draft' | 'published' | 'archived';
    }
  ): Promise<void> {
    requireRole(caller, ['Teacher', 'Admin']);
    const pack = await this.packRepo.findById(packId);
    if (!pack) {
      throw new NotFoundError('Pack', packId);
    }

    // M-3: one updateDetails() call, and !== undefined (not truthiness)
    // so an explicit empty string still applies.
    if (updates.name !== undefined || updates.description !== undefined) {
      pack.updateDetails(
        updates.name !== undefined ? updates.name : pack.name,
        updates.description !== undefined ? updates.description : pack.description
      );
    }
    if (updates.order !== undefined) pack.order = updates.order;
    if (updates.status) pack.changeStatus(updates.status);

    await this.packRepo.update(pack);
    this.logger.info(`Pack updated: ${packId}`);
  }
}