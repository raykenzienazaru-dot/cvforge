import { GeminiProvider } from './geminiProvider.js';
import { GroqProvider } from './groqProvider.js';
import { OpenAIProvider } from './openaiProvider.js';
import { AIProviderConfigError, type CVAIProvider } from './types.js';

export function resolveAIProvider(env: Record<string, string | undefined>): CVAIProvider {
  const preferred = (env.AI_PROVIDER ?? '').trim().toLowerCase();
  const groqKey = (env.GROQ_API_KEY ?? '').trim();
  const geminiKey = (env.GEMINI_API_KEY ?? '').trim();
  const openaiKey = (env.OPENAI_API_KEY ?? '').trim();

  if (preferred === 'groq') {
    if (!groqKey) {
      throw new AIProviderConfigError(
        'AI_PROVIDER diatur ke "groq", tetapi GROQ_API_KEY belum diisi di environment server (.env).'
      );
    }
    return new GroqProvider(groqKey, env.GROQ_MODEL || 'openai/gpt-oss-120b');
  }

  if (preferred === 'openai') {
    if (!openaiKey) {
      throw new AIProviderConfigError(
        'AI_PROVIDER diatur ke "openai", tetapi OPENAI_API_KEY belum diisi di environment server (.env).'
      );
    }
    if (openaiKey.startsWith('gsk_')) {
      return new GroqProvider(openaiKey, env.GROQ_MODEL || 'openai/gpt-oss-120b');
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

  if (groqKey) {
    return new GroqProvider(groqKey, env.GROQ_MODEL || 'openai/gpt-oss-120b');
  }

  if (geminiKey) {
    return new GeminiProvider(geminiKey, env.GEMINI_MODEL || 'gemini-2.5-flash');
  }

  if (openaiKey) {
    if (openaiKey.startsWith('gsk_')) {
      return new GroqProvider(openaiKey, env.GROQ_MODEL || 'openai/gpt-oss-120b');
    }
    return new OpenAIProvider(openaiKey, env.OPENAI_MODEL || 'gpt-4o-mini');
  }

  throw new AIProviderConfigError(
    'API Key AI belum dikonfigurasi di server. Tambahkan GROQ_API_KEY, GEMINI_API_KEY, atau OPENAI_API_KEY di environment server untuk menggunakan LLM API.'
  );
}
