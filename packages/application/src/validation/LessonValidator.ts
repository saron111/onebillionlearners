import { ValidationError } from '@onebillionlearners/shared';

export interface ValidatedGeneratedQuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface ValidatedGeneratedQuiz {
  questions: ValidatedGeneratedQuizQuestion[];
}

export interface ValidatedGeneratedLesson {
  title: string;
  content: string;
  objectives: string[];
  language: string;
  quiz?: ValidatedGeneratedQuiz;
}

/**
 * Validates the raw, `unknown` output of IAIProvider.generateStructuredLesson
 * before it is allowed to touch persistence (see GenerateAIForLessonUseCase).
 *
 * This is intentionally the smallest validator that satisfies the shape
 * GeminiProvider's generateStructuredLesson prompt/schema asks for: a
 * required title/content/objectives/language, and an optional quiz whose
 * questions each need at least two options and a correctAnswer index that
 * actually points at one of them. Nothing here is speculative — every
 * field checked is a field the AI is asked to produce and a caller
 * (GenerateAIForLessonUseCase, its tests) already reads back out.
 */
export class LessonValidator {
  static validate(raw: unknown): ValidatedGeneratedLesson {
    if (typeof raw !== 'object' || raw === null) {
      throw new ValidationError('AI response must be a JSON object');
    }
    const obj = raw as Record<string, unknown>;

    if (typeof obj.title !== 'string' || obj.title.trim().length === 0) {
      throw new ValidationError('AI response is missing a valid "title"');
    }
    if (typeof obj.content !== 'string' || obj.content.trim().length === 0) {
      throw new ValidationError('AI response is missing valid "content"');
    }
    if (
      !Array.isArray(obj.objectives) ||
      obj.objectives.some((o) => typeof o !== 'string')
    ) {
      throw new ValidationError('AI response is missing valid "objectives"');
    }
    if (typeof obj.language !== 'string' || obj.language.trim().length === 0) {
      throw new ValidationError('AI response is missing a valid "language"');
    }

    const validated: ValidatedGeneratedLesson = {
      title: obj.title,
      content: obj.content,
      objectives: obj.objectives as string[],
      language: obj.language,
    };

    if (obj.quiz !== undefined) {
      validated.quiz = LessonValidator.validateQuiz(obj.quiz);
    }

    return validated;
  }

  private static validateQuiz(rawQuiz: unknown): ValidatedGeneratedQuiz {
    if (typeof rawQuiz !== 'object' || rawQuiz === null) {
      throw new ValidationError('AI response "quiz" must be an object');
    }
    const quizObj = rawQuiz as Record<string, unknown>;

    if (!Array.isArray(quizObj.questions) || quizObj.questions.length === 0) {
      throw new ValidationError('AI response "quiz.questions" must be a non-empty array');
    }

    const questions: ValidatedGeneratedQuizQuestion[] = quizObj.questions.map((rawQuestion, index) => {
      if (typeof rawQuestion !== 'object' || rawQuestion === null) {
        throw new ValidationError(`Quiz question ${index} must be an object`);
      }
      const q = rawQuestion as Record<string, unknown>;

      if (typeof q.question !== 'string' || q.question.trim().length === 0) {
        throw new ValidationError(`Quiz question ${index} is missing "question" text`);
      }
      if (
        !Array.isArray(q.options) ||
        q.options.length < 2 ||
        q.options.some((o) => typeof o !== 'string')
      ) {
        throw new ValidationError(`Quiz question ${index} must have at least 2 string "options"`);
      }
      if (
        typeof q.correctAnswer !== 'number' ||
        !Number.isInteger(q.correctAnswer) ||
        q.correctAnswer < 0 ||
        q.correctAnswer >= q.options.length
      ) {
        throw new ValidationError(`Quiz question ${index} has an invalid "correctAnswer" index`);
      }

      return {
        question: q.question,
        options: q.options as string[],
        correctAnswer: q.correctAnswer,
      };
    });

    return { questions };
  }
}