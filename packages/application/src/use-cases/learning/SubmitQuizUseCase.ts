import { IQuizRepository } from '@onebillionlearners/domain';
import { IProgressRepository } from '@onebillionlearners/domain';
import { Progress } from '@onebillionlearners/domain';
import { NotFoundError, ValidationError } from '@onebillionlearners/shared';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireOwnerOrRole } from '../../authorization/AuthContext';

export class SubmitQuizUseCase {
  private logger = createLogger('SubmitQuizUseCase');

  constructor(
    private quizRepo: IQuizRepository,
    private progressRepo: IProgressRepository
  ) {}

  async execute(caller: Caller, quizId: string, userId: string, answers: number[]): Promise<{ score: number; correct: number; total: number }> {
    requireOwnerOrRole(caller, userId);
    const quiz = await this.quizRepo.findById(quizId);
    if (!quiz) {
      throw new NotFoundError('Quiz', quizId);
    }

    // H-2: a quiz with zero questions would divide by zero and persist NaN.
    if (quiz.questions.length === 0) {
      throw new ValidationError(`Quiz ${quizId} has no questions and cannot be submitted`);
    }

    let correct = 0;
    quiz.questions.forEach((q, index) => {
      if (answers[index] === q.correctAnswer) correct++;
    });
    const total = quiz.questions.length;
    const score = Math.round((correct / total) * 100);

    // Update progress
    let progress = await this.progressRepo.findByUserAndLesson(userId, quiz.lessonId);
    if (!progress) {
      progress = new Progress(crypto.randomUUID(), {
        userId,
        lessonId: quiz.lessonId,
        completed: false,
        score: 0,
        completedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
    progress.markComplete(score);
    await this.progressRepo.save(progress);

    this.logger.info(`User ${userId} scored ${score}% on quiz ${quizId}`);
    return { score, correct, total };
  }
}