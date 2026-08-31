import { IQuizRepository } from '@onebillionlearners/domain';
import { Quiz } from '@onebillionlearners/domain';
import { NotFoundError } from '@onebillionlearners/shared';
import { createLogger } from '@onebillionlearners/shared';

export class GetQuizForLessonUseCase {
  private logger = createLogger('GetQuizForLessonUseCase');

  constructor(private quizRepo: IQuizRepository) {}

  async execute(lessonId: string): Promise<Quiz | null> {
    const quizzes = await this.quizRepo.findByLesson(lessonId);
    if (quizzes.length === 0) return null;
    // Return the first quiz (or we could pick the latest)
    return quizzes[0];
  }
}
