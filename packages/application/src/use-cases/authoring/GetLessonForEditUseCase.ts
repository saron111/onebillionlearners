import { ILessonRepository } from '@onebillionlearners/domain';
import { NotFoundError } from '@onebillionlearners/shared';
import { createLogger } from '@onebillionlearners/shared';
import { LessonDTO } from '../../dtos/LessonDTO';
import { LessonMapper } from '../../mappers/LessonMapper';
import { Caller, requireRole } from '../../authorization/AuthContext';

/**
 * Read-side counterpart to UpdateLessonUseCase / SubmitLessonForReviewUseCase.
 *
 * apps/web/app/teacher/lessons/[id]/edit/page.tsx previously called
 * `container.resolve('ILessonRepository').findById()` directly, bypassing
 * the Application layer's authorization boundary — any client could load
 * any lesson's full editable content with no role check. This use case
 * enforces the same Teacher/Admin requirement already applied to the
 * corresponding write use cases, and returns a DTO rather than the mutable
 * Domain entity (same boundary rule as GetLessonForStudentUseCase).
 */
export class GetLessonForEditUseCase {
  private logger = createLogger('GetLessonForEditUseCase');

  constructor(private lessonRepo: ILessonRepository) {}

  async execute(caller: Caller, lessonId: string): Promise<LessonDTO> {
    requireRole(caller, ['Teacher', 'Admin']);
    const lesson = await this.lessonRepo.findById(lessonId);
    if (!lesson) {
      throw new NotFoundError('Lesson', lessonId);
    }
    return LessonMapper.toDTO(lesson);
  }
}