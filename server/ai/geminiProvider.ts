import type { CVHeadingLanguage } from '../../src/types/cv';
import { buildCVExtractionSystemPrompt } from './promptBuilder.js';
import { AIProviderRequestError, type CVAIProvider } from './types.js';

export class GeminiProvider implements CVAIProvider {
  readonly id = 'gemini';
  readonly displayName: string;
  private readonly apiKey: string;
  private readonly model: string;

  constructor(apiKey: string, model = 'gemini-2.5-flash') {
    this.apiKey = apiKey;
    this.model = model;
    this.displayName = `Google Gemini (${model})`;
  }

  async generateStructuredCV(
    prompt: string,
    targetLanguage: CVHeadingLanguage
  ): Promise<unknown> {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      this.model
    )}:generateContent?key=${encodeURIComponent(this.apiKey)}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: buildCVExtractionSystemPrompt(targetLanguage) }],
        },
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `Ekstrak dan susun CV terstruktur dari teks berikut:\n\n${prompt}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.15,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new AIProviderRequestError(
        `Gemini API error (${response.status}): ${errText.slice(0, 240)}`
      );
    }

    const payload = (await response.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string }>;
        };
      }>;
    };

    const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new AIProviderRequestError('Gemini API tidak mengembalikan konten JSON.');
    }

    const cleaned = rawText
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/```$/i, '')
      .trim();

    return JSON.parse(cleaned);
  }
}
