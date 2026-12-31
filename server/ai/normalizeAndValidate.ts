import { aiRawOutputSchema } from '../../src/schemas/cvSchema.js';
import type {
  AIGenerateResponse,
  AIValidationReport,
  CVData,
  CVSectionKey,
} from '../../src/types/cv';
import { createId, hasSectionContent } from '../../src/utils/cvHelpers.js';

function safeString(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}

function safeStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.map((item) => (typeof item === 'string' ? item.trim() : '')).filter(Boolean);
}

function sanitizeCVData(raw: Record<string, unknown>): CVData {
  const personal = (raw.personalInfo ?? {}) as Record<string, unknown>;
  const skills = (raw.skills ?? {}) as Record<string, unknown>;

  const rawEdu = Array.isArray(raw.education) ? raw.education : [];
  const rawWork = Array.isArray(raw.workExperience) ? raw.workExperience : [];
  const rawOrgs = Array.isArray(raw.organizations) ? raw.organizations : [];
  const rawProjs = Array.isArray(raw.projects) ? raw.projects : [];
  const rawAch = Array.isArray(raw.achievements) ? raw.achievements : [];
  const rawAdd = Array.isArray(raw.additionalExperience) ? raw.additionalExperience : [];

  return {
    personalInfo: {
      fullName: safeString(personal.fullName),
      jobTitle: safeString(personal.jobTitle),
      summary: safeString(personal.summary),
      email: safeString(personal.email),
      phone: safeString(personal.phone),
      location: safeString(personal.location),
      linkedin: safeString(personal.linkedin),
      github: safeString(personal.github),
      website: safeString(personal.website),
      photo: '',
    },
    education: rawEdu
      .map((item) => {
        const rec = (item ?? {}) as Record<string, unknown>;
        return {
          id: safeString(rec.id) || createId('edu'),
          institution: safeString(rec.institution),
          major: safeString(rec.major),
          startYear: safeString(rec.startYear),
          endYear: safeString(rec.endYear),
          location: safeString(rec.location),
          description: safeString(rec.description),
          gpa: safeString(rec.gpa),
        };
      })
      .filter((e) => e.institution || e.major || e.description),
    workExperience: rawWork
      .map((item) => {
        const rec = (item ?? {}) as Record<string, unknown>;
        return {
          id: safeString(rec.id) || createId('work'),
          company: safeString(rec.company),
          position: safeString(rec.position),
          period: safeString(rec.period),
          location: safeString(rec.location),
          description: safeString(rec.description),
          achievements: safeStringArray(rec.achievements),
        };
      })
      .filter((w) => w.company || w.position || w.description || w.achievements.length > 0),
    organizations: rawOrgs
      .map((item) => {
        const rec = (item ?? {}) as Record<string, unknown>;
        return {
          id: safeString(rec.id) || createId('org'),
          organization: safeString(rec.organization),
          role: safeString(rec.role),
          period: safeString(rec.period),
          description: safeString(rec.description),
        };
      })
      .filter((o) => o.organization || o.role || o.description),
    projects: rawProjs
      .map((item) => {
        const rec = (item ?? {}) as Record<string, unknown>;
        return {
          id: safeString(rec.id) || createId('proj'),
          name: safeString(rec.name),
          description: safeString(rec.description),
          technologies: safeStringArray(rec.technologies),
          role: safeString(rec.role),
          outcome: safeString(rec.outcome),
          link: safeString(rec.link),
        };
      })
      .filter((p) => p.name || p.description || p.technologies.length > 0),
    skills: {
      hardSkills: safeStringArray(skills.hardSkills),
      softSkills: safeStringArray(skills.softSkills),
      programmingLanguages: safeStringArray(skills.programmingLanguages),
      tools: safeStringArray(skills.tools),
      languages: safeStringArray(skills.languages),
    },
    achievements: rawAch
      .map((item) => {
        const rec = (item ?? {}) as Record<string, unknown>;
        return {
          id: safeString(rec.id) || createId('ach'),
          title: safeString(rec.title),
          issuer: safeString(rec.issuer),
          year: safeString(rec.year),
          description: safeString(rec.description),
          link: safeString(rec.link),
        };
      })
      .filter((a) => a.title || a.issuer || a.description),
    additionalExperience: rawAdd
      .map((item) => {
        const rec = (item ?? {}) as Record<string, unknown>;
        return {
          id: safeString(rec.id) || createId('add'),
          category: safeString(rec.category) || 'Aktivitas Profesional',
          title: safeString(rec.title),
          organizer: safeString(rec.organizer),
          period: safeString(rec.period),
          description: safeString(rec.description),
          link: safeString(rec.link),
        };
      })
      .filter((a) => a.title || a.organizer || a.description),
  };
}

function buildDeterministicValidation(
  cvData: CVData,
  aiValidation?: Partial<AIValidationReport>
): AIValidationReport {
  const p = cvData.personalInfo;
  const hasName = p.fullName.trim().length > 0;
  const hasEducation = cvData.education.length > 0;
  const hasContact = Boolean(
    p.email.trim() || p.phone.trim() || p.linkedin.trim() || p.github.trim() || p.website.trim()
  );

  const missingSet = new Set<string>(safeStringArray(aiValidation?.missingFields));
  const missingJoined = Array.from(missingSet).join(' ').toLowerCase();
  if (!hasName && !missingJoined.includes('nama')) {
    missingSet.add('Nama lengkap belum teridentifikasi.');
  }
  if (!hasEducation && !missingJoined.includes('pendidikan')) {
    missingSet.add('Informasi pendidikan belum ditemukan.');
  }
  if (!p.email.trim() && !missingJoined.includes('email')) {
    missingSet.add('Alamat email belum dicantumkan.');
  }
  if (!p.phone.trim() && !missingJoined.includes('telepon') && !missingJoined.includes('phone')) {
    missingSet.add('Nomor telepon belum dicantumkan.');
  }

  const conflicts = new Set<string>(safeStringArray(aiValidation?.conflicts));
  for (const edu of cvData.education) {
    const start = parseInt(edu.startYear, 10);
    const end = parseInt(edu.endYear, 10);
    if (!Number.isNaN(start) && !Number.isNaN(end) && end < start) {
      conflicts.add(
        `Tahun selesai pendidikan (${edu.endYear}) lebih awal dari tahun mulai (${edu.startYear}) pada ${edu.institution || 'entri pendidikan'}.`
      );
    }
  }

  const ambiguities = new Set<string>(safeStringArray(aiValidation?.ambiguities));
  for (const edu of cvData.education) {
    if (!edu.startYear && !edu.endYear) {
      ambiguities.add(
        `Periode tahun pendidikan pada "${edu.institution || edu.major}" belum spesifik.`
      );
    }
  }
  for (const org of cvData.organizations) {
    if (!org.period) {
      ambiguities.add(
        `Periode keaktifan organisasi "${org.organization || org.role}" belum disebutkan.`
      );
    }
  }

  const suggestions = new Set<string>(safeStringArray(aiValidation?.suggestions));
  if (!p.linkedin && !p.github && !p.website) {
    suggestions.add(
      'Tambahkan tautan LinkedIn, GitHub, atau portofolio agar rekruter dapat meninjau karya Anda.'
    );
  }
  if (cvData.projects.some((proj) => !proj.outcome)) {
    suggestions.add(
      'Pertimbangkan menambahkan hasil terukur atau dampak pada proyek yang telah dikerjakan.'
    );
  }

  return {
    hasName,
    hasEducation,
    hasContact,
    missingFields: Array.from(missingSet),
    ambiguities: Array.from(ambiguities),
    conflicts: Array.from(conflicts),
    suggestions: Array.from(suggestions),
  };
}

export function normalizeAndValidateAIResponse(
  rawPayload: unknown,
  providerUsed: string,
  mode: 'llm' | 'offline-demo'
): AIGenerateResponse {
  const obj = (rawPayload && typeof rawPayload === 'object'
    ? rawPayload
    : {}) as Record<string, unknown>;

  const rawCv = (obj.cvData && typeof obj.cvData === 'object'
    ? obj.cvData
    : obj) as Record<string, unknown>;
  const rawValidation = (obj.validation && typeof obj.validation === 'object'
    ? obj.validation
    : {}) as Partial<AIValidationReport>;

  const sanitizedData = sanitizeCVData(rawCv);
  const validation = buildDeterministicValidation(sanitizedData, rawValidation);

  const parsed = aiRawOutputSchema.safeParse({
    cvData: sanitizedData,
    validation,
  });

  if (!parsed.success) {
    const issueMsg = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Validasi skema Zod gagal: ${issueMsg}`);
  }

  const sectionKeys: CVSectionKey[] = [
    'summary',
    'workExperience',
    'education',
    'organizations',
    'projects',
    'skills',
    'achievements',
    'additionalExperience',
  ];

  const detectedSections = sectionKeys.filter((k) =>
    hasSectionContent(k, parsed.data.cvData)
  );

  return {
    cvData: parsed.data.cvData,
    validation: parsed.data.validation,
    detectedSections,
    providerUsed,
    mode,
  };
}
