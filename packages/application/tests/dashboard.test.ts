import { describe, it, expect } from 'vitest';
import { GetStudentDashboardUseCase } from '../src/use-cases/learning/GetStudentDashboardUseCase';
import { FakeProgressRepository, FakeLessonRepository, FakeBookmarkRepository } from './fake-repositories';
import { Lesson, Progress } from '@onebillionlearners/domain';

const STUDENT = { userId: 'student-1', role: 'Student' as const };

describe('GetStudentDashboardUseCase (M-6)', () => {
  it('resolves recent-progress titles via bounded findById calls, not a full-collection scan', async () => {
    const lessonRepo = new FakeLessonRepository();
    // A large lessons collection the student has no progress in most of.
    for (let i = 0; i < 50; i++) {
      await lessonRepo.save(new Lesson(`lesson-${i}`, {
        title: `Lesson ${i}`,
        description: '',
        content: [],
        packId: 'pack-1',
        order: i,
        status: 'published',
        createdBy: 'teacher-1',
      }));
    }

    const progressRepo = new FakeProgressRepository();
    // Only 3 completed progress entries for this student.
    for (let i = 0; i < 3; i++) {
      const p = new Progress(`progress-${i}`, {
        userId: 'student-1',
        lessonId: `lesson-${i}`,
        completed: false,
        score: 0,
      });
      p.markComplete(80 + i);
      await progressRepo.save(p);
    }

    const bookmarkRepo = new FakeBookmarkRepository();
    const useCase = new GetStudentDashboardUseCase(progressRepo, lessonRepo, bookmarkRepo);

    const stats = await useCase.execute(STUDENT, 'student-1');

    expect(stats.recentProgress).toHaveLength(3);
    // Title resolution must be bounded to the 3 recent entries, not scale
    // with the 50-lesson collection.
    expect(lessonRepo.findByIdCallCount).toBe(3);
    // totalLessons must use the count() aggregation, not a full-collection
    // read: findAll() must never be called by this use case at all.
    expect(lessonRepo.countCallCount).toBe(1);
    expect(lessonRepo.findAllCallCount).toBe(0);
    expect(stats.totalLessons).toBe(50);
  });
});