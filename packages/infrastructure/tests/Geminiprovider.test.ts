import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { GeminiProvider } from '../src/ai/GeminiProvider';

/**
 * These tests mock global fetch — they never make a real network call to
 * Gemini (this sandbox has no egress to generativelanguage.googleapis.com
 * anyway, and no real GEMINI_API_KEY is available here). They verify:
 *   - the key is read from the constructor arg / env, never hardcoded
 *   - a well-formed Gemini response is returned/parsed correctly
 *   - malformed responses (bad HTTP status, non-JSON text, missing text)
 *     raise clear errors instead of silently returning garbage
 * A live call against the real Gemini API still needs to be verified in a
 * real deployment with a real key — that was NOT done here.
 */
describe('GeminiProvider', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = vi.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  function mockGeminiText(text: string) {
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => ({ candidates: [{ content: { parts: [{ text }] } }] }),
      text: async () => '',
    });
  }

  it('throws if constructed without an API key', () => {
    expect(() => new GeminiProvider(undefined)).toThrow(/GEMINI_API_KEY/);
  });

  it('does not throw when an explicit API key is provided', () => {
    expect(() => new GeminiProvider('test-key')).not.toThrow();
  });

  it('generateLessonContent returns the plain text Gemini responded with', async () => {
    mockGeminiText('Fractions represent parts of a whole.');
    const provider = new GeminiProvider('test-key');
    const result = await provider.generateLessonContent('fractions', 'beginner');
    expect(result).toBe('Fractions represent parts of a whole.');
    expect(global.fetch).toHaveBeenCalledTimes(1);
    const [url] = (global.fetch as any).mock.calls[0];
    expect(url).toContain('key=test-key');
    expect(url).not.toContain('undefined');
  });

  it('generateStructuredLesson returns parsed JSON (untyped — caller must validate)', async () => {
    mockGeminiText(
      JSON.stringify({
        title: 'Fractions',
        content: 'Body text',
        objectives: ['obj1'],
        language: 'en',
      })
    );
    const provider = new GeminiProvider('test-key');
    const result = await provider.generateStructuredLesson('fractions', 'beginner', 'en');
    expect(result).toEqual({
      title: 'Fractions',
      content: 'Body text',
      objectives: ['obj1'],
      language: 'en',
    });
  });

  it('throws a clear error when Gemini returns non-JSON text for structured generation', async () => {
    mockGeminiText('Sorry, I cannot help with that.');
    const provider = new GeminiProvider('test-key');
    await expect(provider.generateStructuredLesson('fractions', 'beginner', 'en')).rejects.toThrow(
      /not valid JSON/
    );
  });

  it('throws when the Gemini HTTP response is not ok', async () => {
    (global.fetch as any).mockResolvedValue({
      ok: false,
      status: 429,
      text: async () => 'rate limited',
    });
    const provider = new GeminiProvider('test-key');
    await expect(provider.generateLessonContent('fractions', 'beginner')).rejects.toThrow(/429/);
  });

  it('throws when the Gemini response has no usable text content', async () => {
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => ({ candidates: [] }),
      text: async () => '',
    });
    const provider = new GeminiProvider('test-key');
    await expect(provider.generateLessonContent('fractions', 'beginner')).rejects.toThrow(
      /empty or malformed/
    );
  });

  it('generateQuizQuestions returns an empty array if Gemini omits the questions field', async () => {
    mockGeminiText(JSON.stringify({ notQuestions: [] }));
    const provider = new GeminiProvider('test-key');
    const result = await provider.generateQuizQuestions('fractions', 3);
    expect(result).toEqual([]);
  });
});