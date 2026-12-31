import type { CVHeadingLanguage } from '../../src/types/cv';
import { buildCVExtractionSystemPrompt } from './promptBuilder.js';
import { AIProviderRequestError, type CVAIProvider } from './types.js';

export class OpenAIProvider implements CVAIProvider {
  readonly id = 'openai';
  readonly displayName: string;
  private readonly apiKey: string;
  private readonly model: string;

  constructor(apiKey: string, model = 'gpt-4o-mini') {
    this.apiKey = apiKey;
    this.model = model;
    this.displayName = `OpenAI (${model})`;
  }

  async generateStructuredCV(
    prompt: string,
    targetLanguage: CVHeadingLanguage
  ): Promise<unknown> {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        temperature: 0.15,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: buildCVExtractionSystemPrompt(targetLanguage),
          },
          {
            role: 'user',
            content: `Ekstrak dan susun CV terstruktur dari teks berikut:\n\n${prompt}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new AIProviderRequestError(
        `OpenAI API error (${response.status}): ${errText.slice(0, 240)}`
      );
    }

    const payload = (await response.json()) as {
      choices?: Array<{
        message?: { content?: string };
      }>;
    };

    const rawText = payload.choices?.[0]?.message?.content;
    if (!rawText) {
      throw new AIProviderRequestError('OpenAI API tidak mengembalikan konten JSON.');
    }

    return JSON.parse(rawText);
  }
}
