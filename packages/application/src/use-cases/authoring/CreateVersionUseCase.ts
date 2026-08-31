import { ILessonRepository } from '@onebillionlearners/domain';
import { IVersionRepository } from '@onebillionlearners/domain';
import { Version } from '@onebillionlearners/domain';
import { NotFoundError } from '@onebillionlearners/shared';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireRole } from '../../authorization/AuthContext';

export class CreateVersionUseCase {
  private logger = createLogger('CreateVersionUseCase');

  constructor(
    private lessonRepo: ILessonRepository,
    private versionRepo: IVersionRepository
  ) {}

  async execute(caller: Caller, lessonId: string, createdBy: string, comment?: string): Promise<Version> {
    requireRole(caller, ['Teacher', 'Admin']);
    const lesson = await this.lessonRepo.findById(lessonId);
    if (!lesson) {
      throw new NotFoundError('Lesson', lessonId);
    }

    // Get latest version number
    const latestVersion = await this.versionRepo.getLatestVersion(lessonId);
    const nextVersion = latestVersion ? latestVersion.versionNumber + 1 : 1;

    const version = new Version(crypto.randomUUID(), {
      lessonId,
      versionNumber: nextVersion,
      content: lesson.content, // snapshot
      createdBy,
      comment,
      createdAt: new Date(),
    });

    await this.versionRepo.save(version);
    this.logger.info(`Version ${nextVersion} created for lesson ${lessonId}`);
    return version;
  }
}