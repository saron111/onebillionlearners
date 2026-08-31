export interface IAIProvider {
  generateLessonContent(topic: string, level: string): Promise<string>;
  generateQuizQuestions(topic: string, numQuestions: number): Promise<any[]>;
  explainConcept(concept: string): Promise<string>;
  /**
   * Generates a full structured lesson (title/content/objectives/language,
   * plus an optional quiz) as raw, UNVALIDATED data. Every current
   * implementation (GeminiProvider, PlaceholderAIProvider) already provides
   * this method; it was missing from this interface, which is why callers
   * had to depend on a concrete class instead of IAIProvider. Callers MUST
   * validate the result (see LessonValidator) before using it for anything.
   */
  generateStructuredLesson(topic: string, level: string, language: string): Promise<unknown>;
}