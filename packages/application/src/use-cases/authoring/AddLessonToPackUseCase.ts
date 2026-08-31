import { ILessonRepository } from '@onebillionlearners/domain';
import { IPackRepository } from '@onebillionlearners/domain';
import { NotFoundError } from '@onebillionlearners/shared';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireRole } from '../../authorization/AuthContext';

export class AddLessonToPackUseCase {
  private logger = createLogger('AddLessonToPackUseCase');

  constructor(
    private packRepo: IPackRepository,
    private lessonRepo: ILessonRepository
  ) {}

  async execute(caller: Caller, packId: string, lessonId: string): Promise<void> {
    requireRole(caller, ['Teacher', 'Admin']);
    const pack = await this.packRepo.findById(packId);
    if (!pack) {
      throw new NotFoundError('Pack', packId);
    }

    const lesson = await this.lessonRepo.findById(lessonId);
    if (!lesson) {
      throw new NotFoundError('Lesson', lessonId);
    }

    // M-4: use the named domain mutation (bumps updatedAt) instead of a
    // direct field assignment.
    lesson.assignToPack(packId);
    await this.lessonRepo.update(lesson);
    this.logger.info(`Lesson ${lessonId} added to pack ${packId}`);
  }
}