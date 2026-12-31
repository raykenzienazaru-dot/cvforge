import { GeminiProvider } from './geminiProvider';
import { OpenAIProvider } from './openaiProvider';
import { AIProviderConfigError, type CVAIProvider } from './types';

export function resolveAIProvider(env: Record<string, string | undefined>): CVAIProvider {
  const preferred = (env.AI_PROVIDER ?? '').trim().toLowerCase();
  const geminiKey = (env.GEMINI_API_KEY ?? '').trim();
  const openaiKey = (env.OPENAI_API_KEY ?? '').trim();

  if (preferred === 'openai') {
    if (!openaiKey) {
      throw new AIProviderConfigError(
        'AI_PROVIDER diatur ke "openai", tetapi OPENAI_API_KEY belum diisi di environment server (.env).'
      );
    }
    return new OpenAIProvider(openaiKey, env.OPENAI_MODEL || 'gpt-4o-mini');
  }

  if (preferred === 'gemini') {
    if (!geminiKey) {
      throw new AIProviderConfigError(
        'AI_PROVIDER diatur ke "gemini", tetapi GEMINI_API_KEY belum diisi di environment server (.env).'
      );
    }
    return new GeminiProvider(geminiKey, env.GEMINI_MODEL || 'gemini-2.5-flash');
  }

  if (geminiKey) {
    return new GeminiProvider(geminiKey, env.GEMINI_MODEL || 'gemini-2.5-flash');
  }

  if (openaiKey) {
    return new OpenAIProvider(openaiKey, env.OPENAI_MODEL || 'gpt-4o-mini');
  }

  throw new AIProviderConfigError(
    'API Key AI belum dikonfigurasi di server. Tambahkan GEMINI_API_KEY atau OPENAI_API_KEY di file .env (server-side) untuk menggunakan LLM API.'
  );
}
