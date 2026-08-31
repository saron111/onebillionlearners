import { Curriculum } from '@onebillionlearners/domain';
import { ICurriculumRepository, ISchoolRepository } from '@onebillionlearners/domain';
import { NotFoundError } from '@onebillionlearners/shared';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireRole } from '../../authorization/AuthContext';

export class CreateCurriculumUseCase {
  private logger = createLogger('CreateCurriculumUseCase');

  constructor(
    private curriculumRepo: ICurriculumRepository,
    private schoolRepo: ISchoolRepository,
  ) {}

  async execute(caller: Caller, name: string, schoolId: string, createdBy: string, description?: string): Promise<Curriculum> {
    requireRole(caller, ['Admin']);
    const school = await this.schoolRepo.findById(schoolId);
    if (!school) throw new NotFoundError('School', schoolId);

    const curriculum = new Curriculum(crypto.randomUUID(), {
      name,
      description,
      schoolId,
      status: 'draft',
      createdBy,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await this.curriculumRepo.save(curriculum);
    this.logger.info(`Curriculum created: ${curriculum.id} (${name}) under school ${schoolId}`);
    return curriculum;
  }
}