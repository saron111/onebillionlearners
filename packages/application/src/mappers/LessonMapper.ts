import { Lesson } from '@onebillionlearners/domain';
import { LessonDTO } from '../dtos/LessonDTO';

export class LessonMapper {
  static toDTO(lesson: Lesson): LessonDTO {
    return {
      id: lesson.id,
      title: lesson.title,
      description: lesson.description,
      // Copy the array so the DTO does not alias the Domain entity's
      // mutable internal state.
      content: lesson.content.map(block => ({ ...block })),
      status: lesson.status,
      language: lesson.language,
    };
  }
}