import { IProgressRepository } from '@onebillionlearners/domain';
import { ILessonRepository } from '@onebillionlearners/domain';
import { IBookmarkRepository } from '@onebillionlearners/domain';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireOwnerOrRole } from '../../authorization/AuthContext';

interface DashboardStats {
  totalLessons: number;
  completedLessons: number;
  averageScore: number;
  bookmarksCount: number;
  recentProgress: {
    lessonId: string;
    title: string;
    score: number;
    completedAt: Date;
  }[];
}

export class GetStudentDashboardUseCase {
  private logger = createLogger('GetStudentDashboardUseCase');

  constructor(
    private progressRepo: IProgressRepository,
    private lessonRepo: ILessonRepository,
    private bookmarkRepo: IBookmarkRepository
  ) {}

  async execute(caller: Caller, userId: string): Promise<DashboardStats> {
    requireOwnerOrRole(caller, userId);

    const [progressList, bookmarks] = await Promise.all([
      this.progressRepo.findByUser(userId),
      this.bookmarkRepo.findByUser(userId),
    ]);

    const completed = progressList.filter(p => p.completed);
    const avgScore = completed.length > 0
      ? completed.reduce((sum, p) => sum + p.score, 0) / completed.length
      : 0;

    // Recent progress (last 5 completed)
    const recentEntries = completed
      .sort((a, b) => (b.completedAt?.getTime() || 0) - (a.completedAt?.getTime() || 0))
      .slice(0, 5);

    // M-6: fetch only the up-to-5 lessons actually needed for titles,
    // instead of the entire lessons collection.
    const recentLessons = await Promise.all(
      recentEntries.map(p => this.lessonRepo.findById(p.lessonId))
    );

    const recent = recentEntries.map((p, index) => {
      const lesson = recentLessons[index];
      return {
        lessonId: p.lessonId,
        title: lesson ? lesson.title : 'Unknown lesson',
        score: p.score,
        completedAt: p.completedAt || new Date(),
      };
    });

    // M-6: totalLessons is a platform-wide count. It now uses the
    // repository's count() aggregation (Firestore getCountFromServer)
    // instead of findAll(), so this metric no longer reads every lesson
    // document just to measure the collection. Combined with the bounded
    // findById() calls above for recent-lesson titles, this use case no
    // longer performs any full-collection scan.
    const totalLessons = await this.lessonRepo.count();

    return {
      totalLessons,
      completedLessons: completed.length,
      averageScore: Math.round(avgScore),
      bookmarksCount: bookmarks.length,
      recentProgress: recent,
    };
  }
}