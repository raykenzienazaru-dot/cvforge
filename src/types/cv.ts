export type TemplateId =
  | 'modern-professional'
  | 'ats-friendly'
  | 'one-page-compact'
  | 'executive-professional'
  | 'modern-two-column'
  | 'balanced-two-column'
  | 'academic-research'
  | 'creative-technology';

export type CVSectionKey =
  | 'summary'
  | 'workExperience'
  | 'education'
  | 'organizations'
  | 'projects'
  | 'skills'
  | 'achievements'
  | 'additionalExperience';

export type FontFamilyId =
  | 'inter'
  | 'plus-jakarta'
  | 'dm-sans'
  | 'merriweather'
  | 'playfair-source'
  | 'jetbrains-ibm';

export type FontSizeScale = 'compact' | 'standard' | 'large';
export type SectionSpacing = 'tight' | 'normal' | 'relaxed';
export type CVHeadingLanguage = 'id' | 'en';

export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  summary: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
  photo: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  major: string;
  startYear: string;
  endYear: string;
  location: string;
  description: string;
  gpa: string;
}

export interface WorkExperienceItem {
  id: string;
  company: string;
  position: string;
  period: string;
  location?: string;
  description: string;
  achievements: string[];
}

export interface OrganizationItem {
  id: string;
  organization: string;
  role: string;
  period: string;
  description: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  role: string;
  outcome: string;
  link: string;
}

export interface SkillsData {
  hardSkills: string[];
  softSkills: string[];
  programmingLanguages: string[];
  tools: string[];
  languages: string[];
}

export interface AchievementItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  description: string;
  link?: string;
}

export interface AdditionalExperienceItem {
  id: string;
  category: string;
  title: string;
  organizer: string;
  period: string;
  description: string;
  link?: string;
}

export interface CVData {
  personalInfo: PersonalInfo;
  education: EducationItem[];
  workExperience: WorkExperienceItem[];
  organizations: OrganizationItem[];
  projects: ProjectItem[];
  skills: SkillsData;
  achievements: AchievementItem[];
  additionalExperience: AdditionalExperienceItem[];
}

export interface CVSettings {
  templateId: TemplateId;
  showPhoto: boolean;
  accentColor: string;
  fontFamily: FontFamilyId;
  fontSize: FontSizeScale;
  sectionSpacing: SectionSpacing;
  sectionOrder: CVSectionKey[];
  disabledSections: CVSectionKey[];
  language: CVHeadingLanguage;
}

export interface TemplateMetadata {
  id: TemplateId;
  name: string;
  category: 'Professional' | 'ATS' | 'Executive' | 'Academic' | 'Creative & Tech';
  tagline: string;
  description: string;
  recommendedFor: string[];
  defaultAccent: string;
  defaultFont: FontFamilyId;
  supportsSidebar: boolean;
}

export interface AIValidationReport {
  hasName: boolean;
  hasEducation: boolean;
  hasContact: boolean;
  missingFields: string[];
  ambiguities: string[];
  conflicts: string[];
  suggestions: string[];
}

export interface AIGenerateResponse {
  cvData: CVData;
  validation: AIValidationReport;
  detectedSections: CVSectionKey[];
  providerUsed: string;
  mode: 'llm' | 'offline-demo';
}

export type AppRoute = 'landing' | 'templates' | 'ai-generator' | 'builder' | 'export';
