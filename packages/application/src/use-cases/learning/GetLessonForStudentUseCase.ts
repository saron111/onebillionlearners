import { ILessonRepository } from '@onebillionlearners/domain';
import { NotFoundError, LessonUnavailableOfflineError } from '@onebillionlearners/shared';
import { createLogger } from '@onebillionlearners/shared';
import { LessonDTO } from '../../dtos/LessonDTO';
import { LessonMapper } from '../../mappers/LessonMapper';
import { ILessonCache } from '../../interfaces/ILessonCache';

export class GetLessonForStudentUseCase {
  private logger = createLogger('GetLessonForStudentUseCase');

  constructor(
    private lessonRepo: ILessonRepository,
    private lessonCache?: ILessonCache
  ) {}

  async execute(lessonId: string): Promise<LessonDTO> {
    const lesson = await (async () => {
      try {
        return await this.lessonRepo.findById(lessonId);
      } catch (err) {
        // The repository itself is unreachable (offline / network failure) —
        // this is NOT "the lesson doesn't exist", so it must not surface as
        // NotFoundError. Fall back to whatever is cached, if anything.
        this.logger.info(`Lesson repository unreachable for ${lessonId}, falling back to cache`, { err });
        return undefined;
      }
    })();

    if (lesson === undefined) {
      return this.serveFromCacheOrThrow(lessonId);
    }

    if (!lesson) {
      throw new NotFoundError('Lesson', lessonId);
    }
    // Only allow viewing if published (or if student has access)
    if (lesson.status !== 'published') {
      throw new Error('Lesson is not available');
    }

    // C-3/H-1: return a plain DTO, not the mutable Domain entity, across
    // the Application/UI boundary.
    const dto = LessonMapper.toDTO(lesson);

    if (this.lessonCache) {
      try {
        await this.lessonCache.cacheLesson(dto);
      } catch (err) {
        // A cache write failure must never turn an otherwise-successful
        // online fetch into an error for the caller.
        this.logger.error(`Failed to cache lesson ${lessonId} after a successful fetch`, { err });
      }
    }

    return dto;
  }

  private async serveFromCacheOrThrow(lessonId: string): Promise<LessonDTO> {
    if (this.lessonCache) {
      const cached = await this.lessonCache.getCachedLesson(lessonId);
      if (cached) {
        return cached;
      }
    }
    throw new LessonUnavailableOfflineError(lessonId);
  }
}