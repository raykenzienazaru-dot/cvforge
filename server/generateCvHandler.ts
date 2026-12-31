import { aiPromptRequestSchema } from '../src/schemas/cvSchema.js';
import { runLocalDeterministicParser } from './ai/localParser.js';
import { normalizeAndValidateAIResponse } from './ai/normalizeAndValidate.js';
import { resolveAIProvider } from './ai/providerFactory.js';
import { AIProviderConfigError } from './ai/types.js';

export interface HandlerResult {
  status: number;
  body: Record<string, unknown>;
}

export async function handleGenerateCVRequest(
  rawBody: unknown,
  env: Record<string, string | undefined>
): Promise<HandlerResult> {
  const bodyObj = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<
    string,
    unknown
  >;

  const useOfflineDemo = bodyObj.useOfflineDemo === true;
  const parsedReq = aiPromptRequestSchema.safeParse(bodyObj);

  if (!parsedReq.success) {
    return {
      status: 400,
      body: {
        error: parsedReq.error.issues[0]?.message || 'Input prompt tidak valid.',
        code: 'INVALID_REQUEST',
      },
    };
  }

  const { prompt, targetLanguage = 'id' } = parsedReq.data;

  if (useOfflineDemo) {
    try {
      const localRaw = runLocalDeterministicParser(prompt, targetLanguage);
      const normalized = normalizeAndValidateAIResponse(
        localRaw,
        'Local Smart Parser (Mode Demo Offline)',
        'offline-demo'
      );
      return {
        status: 200,
        body: normalized as unknown as Record<string, unknown>,
      };
    } catch (err) {
      return {
        status: 500,
        body: {
          error:
            err instanceof Error
              ? err.message
              : 'Gagal memproses teks pada mode demo offline.',
          code: 'OFFLINE_PARSER_ERROR',
        },
      };
    }
  }

  try {
    const provider = resolveAIProvider(env);
    const rawAIJson = await provider.generateStructuredCV(prompt, targetLanguage);
    const normalized = normalizeAndValidateAIResponse(
      rawAIJson,
      provider.displayName,
      'llm'
    );
    return {
      status: 200,
      body: normalized as unknown as Record<string, unknown>,
    };
  } catch (err) {
    if (err instanceof AIProviderConfigError) {
      return {
        status: 503,
        body: {
          error: err.message,
          code: err.code,
        },
      };
    }

    return {
      status: 500,
      body: {
        error:
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan saat memanggil layanan AI backend.',
        code: 'AI_PROCESSING_ERROR',
      },
    };
  }
}
