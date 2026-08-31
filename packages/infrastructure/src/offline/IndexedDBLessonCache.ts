import type { ILessonCache, LessonDTO } from '@onebillionlearners/application';
import { IndexedDBAdapter } from '../indexeddb/IndexedDBAdapter';

const DB_NAME = 'onebillionlearners';
const STORE = 'lessons';

/**
 * Offline lesson cache backed by the existing IndexedDBAdapter's 'lessons'
 * object store (already created by IndexedDBAdapter.open() — no schema
 * migration needed here). Stores/returns plain LessonDTOs only.
 *
 * Browser-only: IndexedDBAdapter uses the global `indexedDB`, so this must
 * never be instantiated in a server context (Route Handlers, tests running
 * under Node without a DOM). It's used from the student lesson page, which
 * is a 'use client' component.
 */
export class IndexedDBLessonCache implements ILessonCache {
  private adapter: IndexedDBAdapter;
  private opening: Promise<void> | null = null;

  constructor(adapter: IndexedDBAdapter = new IndexedDBAdapter(DB_NAME)) {
    this.adapter = adapter;
  }

  private async ensureOpen(): Promise<void> {
    if (!this.opening) {
      this.opening = this.adapter.open();
    }
    return this.opening;
  }

  async cacheLesson(lesson: LessonDTO): Promise<void> {
    await this.ensureOpen();
    await this.adapter.put(STORE, lesson);
  }

  async getCachedLesson(lessonId: string): Promise<LessonDTO | null> {
    await this.ensureOpen();
    return this.adapter.get<LessonDTO>(STORE, lessonId);
  }
}