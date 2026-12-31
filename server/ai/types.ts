import type { CVHeadingLanguage } from '../../src/types/cv';

export interface CVAIProvider {
  readonly id: string;
  readonly displayName: string;
  generateStructuredCV(prompt: string, targetLanguage: CVHeadingLanguage): Promise<unknown>;
}

export class AIProviderConfigError extends Error {
  readonly code = 'AI_KEY_MISSING';
  constructor(message: string) {
    super(message);
    this.name = 'AIProviderConfigError';
  }
}

export class AIProviderRequestError extends Error {
  readonly code = 'AI_REQUEST_FAILED';
  constructor(message: string) {
    super(message);
    this.name = 'AIProviderRequestError';
  }
}
