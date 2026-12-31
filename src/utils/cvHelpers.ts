import type {
  AchievementItem,
  AdditionalExperienceItem,
  CVData,
  CVSectionKey,
  CVSettings,
  EducationItem,
  OrganizationItem,
  ProjectItem,
  SkillsData,
  WorkExperienceItem,
} from '../types/cv';

export function createId(prefix = 'item'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function cleanText(value?: string | null): string {
  return (value ?? '').trim();
}

export function cleanStringList(items?: string[] | null): string[] {
  if (!Array.isArray(items)) return [];
  return items.map((s) => s.trim()).filter(Boolean);
}

export function getActiveEducation(list: EducationItem[]): EducationItem[] {
  return list.filter(
    (item) =>
      cleanText(item.institution) ||
      cleanText(item.major) ||
      cleanText(item.description) ||
      cleanText(item.startYear) ||
      cleanText(item.endYear)
  );
}

export function getActiveWork(list: WorkExperienceItem[]): WorkExperienceItem[] {
  return list.filter(
    (item) =>
      cleanText(item.company) ||
      cleanText(item.position) ||
      cleanText(item.description) ||
      cleanStringList(item.achievements).length > 0
  );
}

export function getActiveOrganizations(list: OrganizationItem[]): OrganizationItem[] {
  return list.filter(
    (item) =>
      cleanText(item.organization) ||
      cleanText(item.role) ||
      cleanText(item.description)
  );
}

export function getActiveProjects(list: ProjectItem[]): ProjectItem[] {
  return list.filter(
    (item) =>
      cleanText(item.name) ||
      cleanText(item.description) ||
      cleanText(item.outcome) ||
      cleanStringList(item.technologies).length > 0
  );
}

export function getActiveSkills(skills: SkillsData): SkillsData {
  return {
    hardSkills: cleanStringList(skills.hardSkills),
    softSkills: cleanStringList(skills.softSkills),
    programmingLanguages: cleanStringList(skills.programmingLanguages),
    tools: cleanStringList(skills.tools),
    languages: cleanStringList(skills.languages),
  };
}

export function hasAnySkills(skills: SkillsData): boolean {
  const cleaned = getActiveSkills(skills);
  return (
    cleaned.hardSkills.length > 0 ||
    cleaned.softSkills.length > 0 ||
    cleaned.programmingLanguages.length > 0 ||
    cleaned.tools.length > 0 ||
    cleaned.languages.length > 0
  );
}

export function getActiveAchievements(list: AchievementItem[]): AchievementItem[] {
  return list.filter(
    (item) =>
      cleanText(item.title) ||
      cleanText(item.issuer) ||
      cleanText(item.description)
  );
}

export function getActiveAdditional(list: AdditionalExperienceItem[]): AdditionalExperienceItem[] {
  return list.filter(
    (item) =>
      cleanText(item.title) ||
      cleanText(item.organizer) ||
      cleanText(item.description)
  );
}

export function hasSectionContent(section: CVSectionKey, data: CVData): boolean {
  switch (section) {
    case 'summary':
      return cleanText(data.personalInfo.summary).length > 0;
    case 'workExperience':
      return getActiveWork(data.workExperience).length > 0;
    case 'education':
      return getActiveEducation(data.education).length > 0;
    case 'organizations':
      return getActiveOrganizations(data.organizations).length > 0;
    case 'projects':
      return getActiveProjects(data.projects).length > 0;
    case 'skills':
      return hasAnySkills(data.skills);
    case 'achievements':
      return getActiveAchievements(data.achievements).length > 0;
    case 'additionalExperience':
      return getActiveAdditional(data.additionalExperience).length > 0;
    default:
      return false;
  }
}

export function getVisibleSections(data: CVData, settings: CVSettings): CVSectionKey[] {
  return settings.sectionOrder.filter(
    (key) => !settings.disabledSections.includes(key) && hasSectionContent(key, data)
  );
}

export function moveArrayItem<T>(arr: T[], fromIndex: number, toIndex: number): T[] {
  if (fromIndex < 0 || toIndex < 0 || fromIndex >= arr.length || toIndex >= arr.length) {
    return arr;
  }
  const next = [...arr];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function formatUrlDisplay(url: string): string {
  return url.trim().replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '');
}

export function ensureHref(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '#';
  if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getRecommendedFileName(fullName: string): string {
  const base = fullName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-');
  return base ? `cv-${base}` : 'cvforge-resume';
}
