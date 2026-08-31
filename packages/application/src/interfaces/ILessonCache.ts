import { LessonDTO } from '../dtos/LessonDTO';

/**
 * Read-side cache abstraction for lessons, used by GetLessonForStudentUseCase
 * to support offline reads. Deliberately works in LessonDTO (the same plain,
 * serializable shape already returned across the Application/UI boundary —
 * see LessonMapper / C-3/H-1), not the mutable Lesson domain entity, so a
 * cached record is always safe to hand straight back to the UI.
 *
 * This lives in the application layer (not domain) because it's a
 * view/read-model concern tied to LessonDTO, not a domain repository for
 * Lesson entities. The student lesson page depends only on
 * GetLessonForStudentUseCase — it has no knowledge of IndexedDB or Firestore.
 */
export interface ILessonCache {
  cacheLesson(lesson: LessonDTO): Promise<void>;
  getCachedLesson(lessonId: string): Promise<LessonDTO | null>;
}