import { Pack } from '@onebillionlearners/domain';
import { IPackRepository, ICurriculumRepository } from '@onebillionlearners/domain';
import { NotFoundError } from '@onebillionlearners/shared';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireRole } from '../../authorization/AuthContext';

export class CreatePackUseCase {
  private logger = createLogger('CreatePackUseCase');

  constructor(
    private packRepo: IPackRepository,
    private curriculumRepo: ICurriculumRepository
  ) {}

  async execute(
    caller: Caller,
    name: string,
    description: string,
    curriculumId: string,
    order: number,
    createdBy: string
  ): Promise<Pack> {
    requireRole(caller, ['Teacher', 'Admin']);
    // H-3: verify the parent curriculum exists before creating an orphaned pack.
    const curriculum = await this.curriculumRepo.findById(curriculumId);
    if (!curriculum) {
      throw new NotFoundError('Curriculum', curriculumId);
    }

    const pack = new Pack(crypto.randomUUID(), {
      name,
      description,
      curriculumId,
      order,
      status: 'draft',
      createdBy,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await this.packRepo.save(pack);
    this.logger.info(`Pack created: ${pack.id} (${name})`);
    return pack;
  }
}