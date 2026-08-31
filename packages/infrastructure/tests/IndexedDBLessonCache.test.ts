import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { IndexedDBLessonCache } from '../src/offline/IndexedDBLessonCache';
import { IndexedDBAdapter } from '../src/indexeddb/IndexedDBAdapter';
import type { LessonDTO } from '@onebillionlearners/application';

function makeLessonDTO(overrides: Partial<LessonDTO> = {}): LessonDTO {
  return {
    id: 'lesson-1',
    title: 'Fractions',
    description: 'Intro to fractions',
    content: [{ type: 'text', data: { text: 'A fraction is part of a whole.' } }],
    status: 'published',
    language: 'en',
    ...overrides,
  };
}

/**
 * Each test gets its own uniquely-named IndexedDBAdapter/database, so tests
 * are isolated from each other under fake-indexeddb's shared global
 * `indexedDB` without needing to reset any global state between them.
 */
function makeCache(): IndexedDBLessonCache {
  const dbName = `test-lessons-${Math.random().toString(36).slice(2)}`;
  return new IndexedDBLessonCache(new IndexedDBAdapter(dbName));
}

describe('IndexedDBLessonCache', () => {
  it('1. cacheLesson() stores a lesson without throwing', async () => {
    const cache = makeCache();
    await expect(cache.cacheLesson(makeLessonDTO())).resolves.toBeUndefined();
  });

  it('2. getCachedLesson() retrieves a previously cached lesson', async () => {
    const cache = makeCache();
    const dto = makeLessonDTO();

    await cache.cacheLesson(dto);
    const result = await cache.getCachedLesson('lesson-1');

    expect(result).toEqual(dto);
  });

  it('3. a missing lesson ID returns null', async () => {
    const cache = makeCache();

    const result = await cache.getCachedLesson('never-cached-lesson');

    expect(result).toBeNull();
  });

  it('4. cached data survives across separate method calls on the same cache instance', async () => {
    const cache = makeCache();

    await cache.cacheLesson(makeLessonDTO({ id: 'lesson-1', title: 'Fractions' }));
    await cache.cacheLesson(makeLessonDTO({ id: 'lesson-2', title: 'Decimals' }));

    const first = await cache.getCachedLesson('lesson-1');
    const second = await cache.getCachedLesson('lesson-2');

    expect(first?.title).toBe('Fractions');
    expect(second?.title).toBe('Decimals');
  });

  it('5. round-trips every LessonDTO field the student UI depends on', async () => {
    const cache = makeCache();
    const dto = makeLessonDTO({
      id: 'lesson-42',
      title: 'Multiplying fractions',
      description: 'Advanced fractions',
      content: [
        { type: 'text', data: { text: 'Multiply numerators, then denominators.' } },
        { type: 'quiz', data: { questionCount: 3 } },
      ],
      status: 'published',
      language: 'am',
    });

    await cache.cacheLesson(dto);
    const cached = await cache.getCachedLesson('lesson-42');

    expect(cached?.id).toBe('lesson-42');
    expect(cached?.title).toBe('Multiplying fractions');
    expect(cached?.description).toBe('Advanced fractions');
    expect(cached?.content).toEqual(dto.content);
    expect(cached?.status).toBe('published');
    expect(cached?.language).toBe('am');
  });

  it('6. re-caching the same lesson id overwrites the previously cached value', async () => {
    // IndexedDBAdapter.put() uses IDBObjectStore.put (not .add), which is
    // an upsert keyed on the 'lessons' store's keyPath ('id') — so caching
    // the same id twice is expected to overwrite, not duplicate or error.
    const cache = makeCache();

    await cache.cacheLesson(makeLessonDTO({ id: 'lesson-1', title: 'Draft title' }));
    await cache.cacheLesson(makeLessonDTO({ id: 'lesson-1', title: 'Final title' }));

    const cached = await cache.getCachedLesson('lesson-1');
    expect(cached?.title).toBe('Final title');
  });
});