import { IProgressRepository, ILessonRepository, IUserRepository } from '@onebillionlearners/domain';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireRole } from '../../authorization/AuthContext';

interface Analytics {
  totalUsers: number;
  totalLessons: number;
  totalCompletions: number;
  averageScore: number;
  completionRate: number;
  lessonCompletionBreakdown: { lessonId: string; completions: number }[];
}

export class GetAnalyticsUseCase {
  private logger = createLogger('GetAnalyticsUseCase');

  constructor(
    private progressRepo: IProgressRepository,
    private lessonRepo: ILessonRepository,
    private userRepo: IUserRepository,
  ) {}

  async execute(caller: Caller): Promise<Analytics> {
    requireRole(caller, ['Admin']);
    const [users, lessons, progressList] = await Promise.all([
      this.userRepo.findAll(),
      this.lessonRepo.findAll(),
      this.progressRepo.findAll(),
    ]);

    const completedProgress = progressList.filter(p => p.completed);
    const totalCompletions = completedProgress.length;
    const averageScore = completedProgress.reduce((sum, p) => sum + p.score, 0) / (completedProgress.length || 1);

    const completionRate = lessons.length > 0 ? totalCompletions / (users.length * lessons.length) : 0;

    // Breakdown by lesson
    const lessonBreakdown: { [lessonId: string]: number } = {};
    completedProgress.forEach(p => {
      lessonBreakdown[p.lessonId] = (lessonBreakdown[p.lessonId] || 0) + 1;
    });
    const lessonCompletionBreakdown = Object.entries(lessonBreakdown).map(([lessonId, completions]) => ({
      lessonId,
      completions,
    }));

    return {
      totalUsers: users.length,
      totalLessons: lessons.length,
      totalCompletions,
      averageScore: Math.round(averageScore),
      completionRate: Math.round(completionRate * 100),
      lessonCompletionBreakdown,
    };
  }
}