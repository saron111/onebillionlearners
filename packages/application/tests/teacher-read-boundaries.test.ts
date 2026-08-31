import { describe, it, expect } from 'vitest';
import { UnauthorizedError, ForbiddenError } from '@onebillionlearners/shared';
import { Lesson, Review } from '@onebillionlearners/domain';
import { GetPendingReviewsUseCase } from '../src/use-cases/authoring/GetPendingReviewsUseCase';
import { GetLessonForEditUseCase } from '../src/use-cases/authoring/GetLessonForEditUseCase';
import { FakeReviewRepository, FakeLessonRepository } from './fake-repositories';

describe('Teacher-page read boundaries (direct-repository-access fix)', () => {
  describe('GetPendingReviewsUseCase', () => {
    const makeRepo = async () => {
      const repo = new FakeReviewRepository();
      await repo.save(new Review('r1', { lessonId: 'l1', reviewerId: 'reviewer1', status: 'pending' }));
      await repo.save(new Review('r2', { lessonId: 'l2', reviewerId: 'reviewer1', status: 'approved' }));
      return repo;
    };

    it('throws UnauthorizedError for an unauthenticated caller', async () => {
      const uc = new GetPendingReviewsUseCase(await makeRepo());
      await expect(uc.execute(null)).rejects.toThrow(UnauthorizedError);
    });

    it('throws ForbiddenError for a Student caller', async () => {
      const uc = new GetPendingReviewsUseCase(await makeRepo());
      await expect(uc.execute({ userId: 'u1', role: 'Student' })).rejects.toThrow(ForbiddenError);
    });

    it('returns only pending reviews for a Teacher caller', async () => {
      const uc = new GetPendingReviewsUseCase(await makeRepo());
      const result = await uc.execute({ userId: 'u1', role: 'Teacher' });
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('r1');
    });
  });

  describe('GetLessonForEditUseCase', () => {
    const makeRepo = async () => {
      const repo = new FakeLessonRepository();
      await repo.save(new Lesson('l1', {
        title: 'Fractions',
        description: 'Intro to fractions',
        content: [{ type: 'text', data: { text: 'hello' } }],
        packId: 'p1',
        order: 1,
        status: 'draft',
        createdBy: 'teacher1',
      }));
      return repo;
    };

    it('throws UnauthorizedError for an unauthenticated caller', async () => {
      const uc = new GetLessonForEditUseCase(await makeRepo());
      await expect(uc.execute(null, 'l1')).rejects.toThrow(UnauthorizedError);
    });

    it('throws ForbiddenError for a Student caller', async () => {
      const uc = new GetLessonForEditUseCase(await makeRepo());
      await expect(uc.execute({ userId: 'u1', role: 'Student' }, 'l1')).rejects.toThrow(ForbiddenError);
    });

    it('returns a DTO (not the domain entity) for a Teacher caller', async () => {
      const uc = new GetLessonForEditUseCase(await makeRepo());
      const result = await uc.execute({ userId: 'u1', role: 'Teacher' }, 'l1');
      expect(result.title).toBe('Fractions');
      expect(result).not.toBeInstanceOf(Lesson);
    });
  });
});