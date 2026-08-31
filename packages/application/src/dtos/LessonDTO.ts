import { LessonContent } from '@onebillionlearners/domain';

/**
 * Plain, read-only data for a lesson as consumed by the student-facing UI.
 *
 * This intentionally does NOT expose Domain behavior (updateContent,
 * changeStatus, reorder, assignToPack, softDelete, ...) or any field the
 * UI has no legitimate use for (createdBy, deletedAt). It is a snapshot,
 * not a reference into a mutable Domain entity.
 */
export interface LessonDTO {
  id: string;
  title: string;
  description: string;
  content: LessonContent[];
  status: 'draft' | 'review' | 'published' | 'archived';
  language: string;
}