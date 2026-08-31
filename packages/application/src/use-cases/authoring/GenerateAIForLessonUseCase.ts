import { Quiz } from '@onebillionlearners/domain';
import { ILessonRepository } from '@onebillionlearners/domain';
import { IAIProvider } from '@onebillionlearners/domain';
import { IQuizRepository } from '@onebillionlearners/domain';
import { NotFoundError } from '@onebillionlearners/shared';
import { createLogger } from '@onebillionlearners/shared';
import { Caller, requireRole } from '../../authorization/AuthContext';
import { LessonValidator, ValidatedGeneratedLesson } from '../../validation/LessonValidator';

export class GenerateAIForLessonUseCase {
  private logger = createLogger('GenerateAIForLessonUseCase');

  constructor(
    private lessonRepo: ILessonRepository,
    private aiProvider: IAIProvider,
    private quizRepo?: IQuizRepository
  ) {}

  async execute(
    caller: Caller,
    lessonId: string,
    topic: string,
    level: string,
    language: string = 'en'
  ): Promise<ValidatedGeneratedLesson> {
    requireRole(caller, ['Teacher', 'Admin']);
    const lesson = await this.lessonRepo.findById(lessonId);
    if (!lesson) {
      throw new NotFoundError('Lesson', lessonId);
    }

    // Raw, unvalidated AI output — must not touch the lesson or a quiz
    // until it has been fully validated below.
    const raw = await this.aiProvider.generateStructuredLesson(topic, level, language);
    const validated = LessonValidator.validate(raw);

    // Only mutate the lesson (and, if configured, persist a quiz) once the
    // ENTIRE AI result has passed validation — no partial writes.
    lesson.title = validated.title;
    lesson.updateContent([{ type: 'text', data: { text: validated.content } }]);
    lesson.setLanguage(validated.language);
    await this.lessonRepo.update(lesson);

    if (validated.quiz && this.quizRepo) {
      const existingQuizzes = await this.quizRepo.findByLesson(lessonId);
      if (existingQuizzes.length > 0) {
        const quiz = existingQuizzes[0];
        quiz.updateQuestions(validated.quiz.questions);
        await this.quizRepo.update(quiz);
      } else {
        const quiz = new Quiz(crypto.randomUUID(), {
          title: `${validated.title} — Quiz`,
          lessonId,
          questions: validated.quiz.questions,
        });
        await this.quizRepo.save(quiz);
      }
    }

    this.logger.info(`AI content generated for lesson: ${lessonId}`);
    return validated;
  }
}