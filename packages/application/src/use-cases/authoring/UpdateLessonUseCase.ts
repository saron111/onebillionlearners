import { ILessonRepository } from '@onebillionlearners/domain';
import { Lesson, LessonContent } from '@onebillionlearners/domain';
import { NotFoundError } from '@onebillionlearners/shared';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireRole } from '../../authorization/AuthContext';

export class UpdateLessonUseCase {
  private logger = createLogger('UpdateLessonUseCase');

  constructor(private lessonRepo: ILessonRepository) {}

  async execute(
    caller: Caller,
    lessonId: string,
    updates: {
      title?: string;
      description?: string;
      content?: LessonContent[];
      order?: number;
      status?: 'draft' | 'review' | 'published' | 'archived';
    }
  ): Promise<Lesson> {
    requireRole(caller, ['Teacher', 'Admin']);
    const lesson = await this.lessonRepo.findById(lessonId);
    if (!lesson) {
      throw new NotFoundError('Lesson', lessonId);
    }

    if (updates.title) lesson.title = updates.title;
    if (updates.description) lesson.description = updates.description;
    if (updates.content) lesson.updateContent(updates.content);
    if (updates.order !== undefined) lesson.reorder(updates.order);
    if (updates.status) lesson.changeStatus(updates.status);

    await this.lessonRepo.update(lesson);
    this.logger.info(`Lesson updated: ${lessonId}`);
    return lesson;
  }
}