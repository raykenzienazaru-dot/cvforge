import type { CVHeadingLanguage } from '../../src/types/cv';
import { buildCVExtractionSystemPrompt } from './promptBuilder.js';
import { AIProviderRequestError, type CVAIProvider } from './types.js';

const DEFAULT_GROQ_MODELS = [
  'openai/gpt-oss-120b',
  'qwen/qwen3.8-27b',
  'openai/gpt-oss-20b',
];

export class GroqProvider implements CVAIProvider {
  readonly id = 'groq';
  displayName: string;
  private readonly apiKey: string;
  private readonly preferredModel: string;

  constructor(apiKey: string, model = DEFAULT_GROQ_MODELS[0]) {
    this.apiKey = apiKey;
    this.preferredModel = model;
    this.displayName = `Groq (${model})`;
  }

  private async callModel(
    model: string,
    prompt: string,
    targetLanguage: CVHeadingLanguage
  ): Promise<Response> {
    return fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model,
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
  }

  async generateStructuredCV(
    prompt: string,
    targetLanguage: CVHeadingLanguage
  ): Promise<unknown> {
    const candidates = Array.from(
      new Set([this.preferredModel, ...DEFAULT_GROQ_MODELS])
    );

    let lastError = '';
    for (const candidate of candidates) {
      const response = await this.callModel(candidate, prompt, targetLanguage);
      if (response.ok) {
        const payload = (await response.json()) as {
          choices?: Array<{
            message?: { content?: string };
          }>;
        };
        const rawText = payload.choices?.[0]?.message?.content;
        if (!rawText) {
          throw new AIProviderRequestError('Groq API tidak mengembalikan konten JSON.');
        }

        this.displayName = `Groq (${candidate})`;
        const cleaned = rawText
          .trim()
          .replace(/^```json\s*/i, '')
          .replace(/```$/i, '')
          .trim();

        return JSON.parse(cleaned);
      }

      const errText = await response.text().catch(() => '');
      lastError = `Groq API error (${response.status}): ${errText.slice(0, 240)}`;
      if (response.status !== 404 && !errText.includes('model_not_found')) {
        throw new AIProviderRequestError(lastError);
      }
    }

    throw new AIProviderRequestError(
      lastError || 'Tidak ada model Groq yang tersedia untuk kunci API ini.'
    );
  }
}
