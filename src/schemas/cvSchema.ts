import { z } from 'zod';

const optionalEmailSchema = z
  .string()
  .trim()
  .refine((val) => val === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
    message: 'Format email tidak valid (contoh: nama@domain.com)',
  });

export const personalInfoSchema = z.object({
  fullName: z.string(),
  jobTitle: z.string(),
  summary: z.string(),
  email: optionalEmailSchema,
  phone: z.string(),
  location: z.string(),
  linkedin: z.string(),
  github: z.string(),
  website: z.string(),
  photo: z.string(),
});

export const educationItemSchema = z.object({
  id: z.string(),
  institution: z.string(),
  major: z.string(),
  startYear: z.string(),
  endYear: z.string(),
  location: z.string(),
  description: z.string(),
  gpa: z.string(),
});

export const workExperienceItemSchema = z.object({
  id: z.string(),
  company: z.string(),
  position: z.string(),
  period: z.string(),
  location: z.string().optional(),
  description: z.string(),
  achievements: z.array(z.string()),
});

export const organizationItemSchema = z.object({
  id: z.string(),
  organization: z.string(),
  role: z.string(),
  period: z.string(),
  description: z.string(),
});

export const projectItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  technologies: z.array(z.string()),
  role: z.string(),
  outcome: z.string(),
  link: z.string(),
});

export const skillsSchema = z.object({
  hardSkills: z.array(z.string()),
  softSkills: z.array(z.string()),
  programmingLanguages: z.array(z.string()),
  tools: z.array(z.string()),
  languages: z.array(z.string()),
});

export const achievementItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  issuer: z.string(),
  year: z.string(),
  description: z.string(),
  link: z.string().optional(),
});

export const additionalExperienceItemSchema = z.object({
  id: z.string(),
  category: z.string(),
  title: z.string(),
  organizer: z.string(),
  period: z.string(),
  description: z.string(),
  link: z.string().optional(),
});

export const cvDataSchema = z.object({
  personalInfo: personalInfoSchema,
  education: z.array(educationItemSchema),
  workExperience: z.array(workExperienceItemSchema),
  organizations: z.array(organizationItemSchema),
  projects: z.array(projectItemSchema),
  skills: skillsSchema,
  achievements: z.array(achievementItemSchema),
  additionalExperience: z.array(additionalExperienceItemSchema),
});

export const aiValidationReportSchema = z.object({
  hasName: z.boolean(),
  hasEducation: z.boolean(),
  hasContact: z.boolean(),
  missingFields: z.array(z.string()),
  ambiguities: z.array(z.string()),
  conflicts: z.array(z.string()),
  suggestions: z.array(z.string()),
});

export const aiRawOutputSchema = z.object({
  cvData: cvDataSchema,
  validation: aiValidationReportSchema,
});

export const aiPromptRequestSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(20, 'Masukkan informasi diri minimal 20 karakter agar AI dapat menyusun CV Anda.'),
  consentAccepted: z.literal(true, {
    message: 'Persetujuan pengiriman teks ke server AI diperlukan sebelum memproses.',
  }),
  targetLanguage: z.enum(['id', 'en']).optional(),
});
