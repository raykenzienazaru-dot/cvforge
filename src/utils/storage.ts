import { DEFAULT_CV_SETTINGS, DEFAULT_SECTION_ORDER, EMPTY_CV_DATA } from '../data/presets';
import type { CVData, CVSectionKey, CVSettings } from '../types/cv';

const STORAGE_KEYS = {
  CV_DATA: 'cvforge_cv_data_v1',
  CV_SETTINGS: 'cvforge_cv_settings_v1',
  AI_PROMPT: 'cvforge_ai_prompt_v1',
} as const;

export function loadCVData(): CVData {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CV_DATA);
    if (!raw) return structuredClone(EMPTY_CV_DATA);
    const parsed = JSON.parse(raw) as Partial<CVData>;
    return {
      personalInfo: {
        ...EMPTY_CV_DATA.personalInfo,
        ...(parsed.personalInfo ?? {}),
      },
      education: Array.isArray(parsed.education) ? parsed.education : [],
      workExperience: Array.isArray(parsed.workExperience) ? parsed.workExperience : [],
      organizations: Array.isArray(parsed.organizations) ? parsed.organizations : [],
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      skills: {
        ...EMPTY_CV_DATA.skills,
        ...(parsed.skills ?? {}),
      },
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      additionalExperience: Array.isArray(parsed.additionalExperience)
        ? parsed.additionalExperience
        : [],
    };
  } catch {
    return structuredClone(EMPTY_CV_DATA);
  }
}

export function saveCVData(data: CVData): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CV_DATA, JSON.stringify(data));
  } catch {
    // Handle storage quota limits gracefully (e.g., very large photo)
  }
}

export function loadCVSettings(): CVSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CV_SETTINGS);
    if (!raw) return structuredClone(DEFAULT_CV_SETTINGS);
    const parsed = JSON.parse(raw) as Partial<CVSettings>;
    const validOrder = Array.isArray(parsed.sectionOrder)
      ? ([
          ...parsed.sectionOrder.filter((k): k is CVSectionKey =>
            DEFAULT_SECTION_ORDER.includes(k as CVSectionKey)
          ),
          ...DEFAULT_SECTION_ORDER.filter(
            (k) => !(parsed.sectionOrder ?? []).includes(k)
          ),
        ] as CVSectionKey[])
      : DEFAULT_SECTION_ORDER;

    return {
      ...DEFAULT_CV_SETTINGS,
      ...parsed,
      sectionOrder: validOrder,
      disabledSections: Array.isArray(parsed.disabledSections)
        ? parsed.disabledSections.filter((k): k is CVSectionKey =>
            DEFAULT_SECTION_ORDER.includes(k as CVSectionKey)
          )
        : [],
    };
  } catch {
    return structuredClone(DEFAULT_CV_SETTINGS);
  }
}

export function saveCVSettings(settings: CVSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CV_SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export function loadAIPrompt(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.AI_PROMPT) ?? '';
  } catch {
    return '';
  }
}

export function saveAIPrompt(prompt: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.AI_PROMPT, prompt);
  } catch {
    // Ignore
  }
}

export function clearAllCVStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.CV_DATA);
    localStorage.removeItem(STORAGE_KEYS.CV_SETTINGS);
  } catch {
    // Ignore
  }
}
