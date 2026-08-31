import { describe, it, expect } from 'vitest';
import { UnauthorizedError, ForbiddenError, NotFoundError } from '@onebillionlearners/shared';
import { CreateOrganizationUseCase } from '../src/use-cases/admin/CreateOrganizationUseCase';
import { BookmarkLessonUseCase } from '../src/use-cases/learning/BookmarkLessonUseCase';
import { FakeOrganizationRepository, FakeLessonRepository, FakeBookmarkRepository } from './fake-repositories';
import { Lesson } from '@onebillionlearners/domain';

describe('Authorization boundary (C-2)', () => {
  describe('role-gated use case (CreateOrganizationUseCase, Admin-only)', () => {
    it('throws UnauthorizedError for an unauthenticated caller', async () => {
      const useCase = new CreateOrganizationUseCase(new FakeOrganizationRepository());
      await expect(useCase.execute(null, 'Acme Schools')).rejects.toBeInstanceOf(UnauthorizedError);
    });

    it('throws ForbiddenError for an authenticated caller with an insufficient role', async () => {
      const useCase = new CreateOrganizationUseCase(new FakeOrganizationRepository());
      await expect(
        useCase.execute({ userId: 'u1', role: 'Teacher' }, 'Acme Schools')
      ).rejects.toBeInstanceOf(ForbiddenError);
    });

    it('succeeds for an authenticated caller with the required role', async () => {
      const repo = new FakeOrganizationRepository();
      const useCase = new CreateOrganizationUseCase(repo);
      const org = await useCase.execute({ userId: 'admin-1', role: 'Admin' }, 'Acme Schools');
      expect(org.name).toBe('Acme Schools');
      expect(await repo.findById(org.id)).not.toBeNull();
    });
  });

  describe('ownership-gated use case (BookmarkLessonUseCase)', () => {
    async function setupLesson(lessonRepo: FakeLessonRepository, lessonId: string) {
      await lessonRepo.save(new Lesson(lessonId, {
        title: 'Fractions',
        description: 'Intro to fractions',
        content: [],
        packId: 'pack-1',
        order: 0,
        status: 'published',
        createdBy: 'teacher-1',
      }));
    }

    it('throws ForbiddenError when the caller is not the owner', async () => {
      const lessonRepo = new FakeLessonRepository();
      await setupLesson(lessonRepo, 'lesson-1');
      const useCase = new BookmarkLessonUseCase(lessonRepo, new FakeBookmarkRepository());

      await expect(
        useCase.execute({ userId: 'student-A', role: 'Student' }, 'student-B', 'lesson-1')
      ).rejects.toBeInstanceOf(ForbiddenError);
    });

    it('succeeds when the caller matches the owner userId', async () => {
      const lessonRepo = new FakeLessonRepository();
      await setupLesson(lessonRepo, 'lesson-1');
      const bookmarkRepo = new FakeBookmarkRepository();
      const useCase = new BookmarkLessonUseCase(lessonRepo, bookmarkRepo);

      const bookmark = await useCase.execute({ userId: 'student-A', role: 'Student' }, 'student-A', 'lesson-1');
      expect(bookmark.userId).toBe('student-A');
      expect(bookmark.lessonId).toBe('lesson-1');
    });

    it('throws UnauthorizedError when there is no authenticated caller at all', async () => {
      const lessonRepo = new FakeLessonRepository();
      await setupLesson(lessonRepo, 'lesson-1');
      const useCase = new BookmarkLessonUseCase(lessonRepo, new FakeBookmarkRepository());

      await expect(useCase.execute(null, 'student-A', 'lesson-1')).rejects.toBeInstanceOf(UnauthorizedError);
    });
  });
});