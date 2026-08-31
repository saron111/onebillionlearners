import { describe, it, expect } from 'vitest';
import { NotFoundError, LessonUnavailableOfflineError } from '@onebillionlearners/shared';
import { GetLessonForStudentUseCase } from '../src/use-cases/learning/GetLessonForStudentUseCase';
import { FakeLessonRepository, FakeLessonCache } from './fake-repositories';
import { Lesson } from '@onebillionlearners/domain';

function makePublishedLesson(id: string) {
  return new Lesson(id, {
    title: 'Fractions',
    description: 'Intro to fractions',
    content: [{ type: 'text', data: { text: 'A fraction is part of a whole.' } }],
    packId: 'pack-1',
    order: 0,
    status: 'published',
    createdBy: 'teacher-1',
  });
}

/**
 * A repository whose findById always throws, simulating "we're offline /
 * Firestore is unreachable" rather than "the lesson doesn't exist".
 */
class UnreachableLessonRepository extends FakeLessonRepository {
  async findById(): Promise<Lesson | null> {
    throw new Error('network request failed');
  }
}

describe('GetLessonForStudentUseCase (offline-aware reads)', () => {
  it('1. returns the lesson as a DTO on successful online retrieval', async () => {
    const lessonRepo = new FakeLessonRepository();
    await lessonRepo.save(makePublishedLesson('lesson-1'));
    const useCase = new GetLessonForStudentUseCase(lessonRepo);

    const dto = await useCase.execute('lesson-1');

    expect(dto.id).toBe('lesson-1');
    expect(dto.title).toBe('Fractions');
    // 5. Returned value is a plain DTO, not the mutable domain entity —
    // it must not carry domain methods like updateContent/setLanguage.
    expect('updateContent' in dto).toBe(false);
    expect('setLanguage' in dto).toBe(false);
  });

  it('propagates NotFoundError as-is (not an offline-unavailable state) when the lesson truly does not exist', async () => {
    const lessonRepo = new FakeLessonRepository();
    const cache = new FakeLessonCache();
    const useCase = new GetLessonForStudentUseCase(lessonRepo, cache);

    await expect(useCase.execute('missing-lesson')).rejects.toThrow(NotFoundError);
  });

  it('2. a successful online retrieval populates the cache', async () => {
    const lessonRepo = new FakeLessonRepository();
    await lessonRepo.save(makePublishedLesson('lesson-1'));
    const cache = new FakeLessonCache();
    const useCase = new GetLessonForStudentUseCase(lessonRepo, cache);

    await useCase.execute('lesson-1');

    const cached = await cache.getCachedLesson('lesson-1');
    expect(cached).not.toBeNull();
    expect(cached?.title).toBe('Fractions');
  });

  it('a cache write failure does not break a successful live fetch', async () => {
    const lessonRepo = new FakeLessonRepository();
    await lessonRepo.save(makePublishedLesson('lesson-1'));
    const cache = new FakeLessonCache();
    cache.failWrites = true;
    const useCase = new GetLessonForStudentUseCase(lessonRepo, cache);

    const dto = await useCase.execute('lesson-1');
    expect(dto.id).toBe('lesson-1');
  });

  it('3. serves the cached lesson (as a DTO) when the live repository is unreachable', async () => {
    const cache = new FakeLessonCache();
    await cache.cacheLesson({
      id: 'lesson-1',
      title: 'Fractions (cached)',
      description: 'Intro to fractions',
      content: [{ type: 'text', data: { text: 'Cached content' } }],
      status: 'published',
      language: 'en',
    });
    const unreachableRepo = new UnreachableLessonRepository();
    const useCase = new GetLessonForStudentUseCase(unreachableRepo, cache);

    const dto = await useCase.execute('lesson-1');

    expect(dto.title).toBe('Fractions (cached)');
    expect(dto.content).toEqual([{ type: 'text', data: { text: 'Cached content' } }]);
  });

  it('4. throws a controlled LessonUnavailableOfflineError when unreachable AND not cached', async () => {
    const cache = new FakeLessonCache();
    const unreachableRepo = new UnreachableLessonRepository();
    const useCase = new GetLessonForStudentUseCase(unreachableRepo, cache);

    await expect(useCase.execute('never-cached-lesson')).rejects.toThrow(
      LessonUnavailableOfflineError
    );
  });

  it('throws the same controlled error (not a raw network error) when unreachable and no cache is configured at all', async () => {
    const unreachableRepo = new UnreachableLessonRepository();
    const useCase = new GetLessonForStudentUseCase(unreachableRepo); // no cache supplied

    await expect(useCase.execute('lesson-1')).rejects.toThrow(LessonUnavailableOfflineError);
  });
});