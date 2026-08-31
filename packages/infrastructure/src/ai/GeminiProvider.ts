import { IAIProvider } from '@onebillionlearners/domain';
import { createLogger } from '@onebillionlearners/shared';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const GEMINI_MODEL = 'gemini-3.6-flash'; // Updated to gemini-3.6-flash

/**
 * Real Gemini-backed implementation of IAIProvider.
 *
 * SECURITY: this class reads its API key from an environment variable at
 * construction time and must only ever be instantiated in server-side code
 * (a Next.js Route Handler, never a 'use client' component or anything
 * bundled for the browser).
 */
export class GeminiProvider implements IAIProvider {
  private logger = createLogger('GeminiProvider');
  private apiKey: string;

  constructor(apiKey: string | undefined = process.env.GEMINI_API_KEY) {
    if (!apiKey) {
      throw new Error(
        'GeminiProvider requires GEMINI_API_KEY to be set in the server environment. ' +
        'It must never be read from a NEXT_PUBLIC_* variable or shipped to the browser.'
      );
    }
    this.apiKey = apiKey;
  }

  private async callGemini(prompt: string, responseSchema?: object): Promise<string> {
    const generationConfig: Record<string, unknown> = {};
    if (responseSchema) {
      generationConfig.responseMimeType = 'application/json';
      generationConfig.responseSchema = responseSchema;
    }

    // FIX: Added "/models/" to the URL path
    const response = await fetch(
      `${GEMINI_API_BASE}/models/${GEMINI_MODEL}:generateContent?key=${this.apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          ...(Object.keys(generationConfig).length > 0 ? { generationConfig } : {}),
        }),
      }
    );

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '');
      this.logger.error(`Gemini API request failed: ${response.status}`, { errorBody });
      throw new Error(`Gemini API request failed with status ${response.status}`);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof text !== 'string' || text.length === 0) {
      this.logger.error('Gemini API returned no usable text content', { data });
      throw new Error('Gemini API returned an empty or malformed response');
    }
    return text;
  }

  async generateLessonContent(topic: string, level: string): Promise<string> {
    const prompt =
      `Write a short, clear educational lesson explaining "${topic}" for a ${level}-level student. ` +
      `Plain text only, no markdown headers, 2-4 short paragraphs.`;
    return this.callGemini(prompt);
  }

  async generateQuizQuestions(topic: string, numQuestions: number): Promise<any[]> {
    const schema = {
      type: 'OBJECT',
      properties: {
        questions: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              question: { type: 'STRING' },
              options: { type: 'ARRAY', items: { type: 'STRING' } },
              correctAnswer: { type: 'INTEGER' },
            },
            required: ['question', 'options', 'correctAnswer'],
          },
        },
      },
      required: ['questions'],
    };
    const prompt =
      `Generate ${numQuestions} multiple-choice quiz questions about "${topic}". ` +
      `Each question must have exactly 4 options and a zero-based correctAnswer index.`;
    const raw = await this.callGemini(prompt, schema);
    const parsed = this.parseJson(raw) as { questions?: unknown } | null;
    return Array.isArray(parsed?.questions) ? parsed.questions : [];
  }

  async explainConcept(concept: string): Promise<string> {
    const prompt = `Explain the concept of "${concept}" simply, in 2-3 sentences, for a student new to the topic.`;
    return this.callGemini(prompt);
  }

  async generateStructuredLesson(topic: string, level: string, language: string): Promise<unknown> {
    const schema = {
      type: 'OBJECT',
      properties: {
        title: { type: 'STRING' },
        content: { type: 'STRING' },
        objectives: { type: 'ARRAY', items: { type: 'STRING' } },
        language: { type: 'STRING' },
        quiz: {
          type: 'OBJECT',
          properties: {
            questions: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  question: { type: 'STRING' },
                  options: { type: 'ARRAY', items: { type: 'STRING' } },
                  correctAnswer: { type: 'INTEGER' },
                },
                required: ['question', 'options', 'correctAnswer'],
              },
            },
          },
          required: ['questions'],
        },
      },
      required: ['title', 'content', 'objectives', 'language'],
    };

    const prompt =
      `Create an educational lesson about "${topic}" for a ${level}-level student, ` +
      `written in language code "${language}" (the "content", "title", and "objectives" ` +
      `text should be written in that language; if you cannot write fluently in that ` +
      `language, respond in English and set "language" to "en" instead). ` +
      `Include 2-4 learning objectives and a short 3-question multiple-choice quiz ` +
      `(4 options each, zero-based correctAnswer index). ` +
      `Respond with JSON matching the given schema only.`;

    const raw = await this.callGemini(prompt, schema);
    return this.parseJson(raw);
  }

  private parseJson(raw: string): unknown {
    try {
      return JSON.parse(raw);
    } catch (err) {
      this.logger.error('Failed to parse Gemini response as JSON', { raw });
      throw new Error('Gemini returned a response that was not valid JSON');
    }
  }
}