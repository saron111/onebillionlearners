import { IAIProvider } from '@onebillionlearners/domain';

export class PlaceholderAIProvider implements IAIProvider {
  async generateLessonContent(topic: string, level: string): Promise<string> {
    return `This is a placeholder lesson content for topic: ${topic} at level ${level}.`;
  }

  async generateQuizQuestions(topic: string, numQuestions: number): Promise<any[]> {
    const questions = [];
    for (let i = 0; i < numQuestions; i++) {
      questions.push({
        question: `Sample question ${i+1} about ${topic}`,
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correctAnswer: 0,
      });
    }
    return questions;
  }

  async explainConcept(concept: string): Promise<string> {
    return `Explanation for concept: ${concept}`;
  }

  /**
   * NOT real AI — returns deterministic placeholder JSON matching the
   * GeneratedLessonContent shape. Retained for local dev / offline work
   * and as a fast, network-free fixture for tests. Must never be the
   * provider registered for the real Gemini-backed generation endpoint
   * (see apps/web/app/api/ai/generate-lesson/route.ts, which wires
   * GeminiProvider instead).
   */
  async generateStructuredLesson(topic: string, level: string, language: string): Promise<unknown> {
    return {
      title: `Placeholder lesson: ${topic}`,
      content: `This is placeholder lesson content for topic: ${topic} at level ${level}.`,
      objectives: [`Understand the basics of ${topic}`],
      language,
      quiz: {
        questions: [
          {
            question: `Sample question about ${topic}`,
            options: ['Option A', 'Option B', 'Option C', 'Option D'],
            correctAnswer: 0,
          },
        ],
      },
    };
  }
}