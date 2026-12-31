import type {
  AchievementItem,
  AdditionalExperienceItem,
  CVHeadingLanguage,
  EducationItem,
  OrganizationItem,
  ProjectItem,
  WorkExperienceItem,
} from '../../src/types/cv';
import { createId } from '../../src/utils/cvHelpers.js';

const KNOWN_PROGRAMMING_LANGS = [
  'C++',
  'C#',
  'TypeScript',
  'JavaScript',
  'Python',
  'Go',
  'Java',
  'SQL',
  'PHP',
  'Rust',
  'Kotlin',
  'Swift',
  'Dart',
  'C',
];

const KNOWN_TOOLS = [
  'React',
  'Next.js',
  'Vue',
  'Node.js',
  'Express',
  'Tailwind CSS',
  'ESP32',
  'Arduino',
  'MQTT',
  'Supabase',
  'Firebase',
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'Prisma',
  'Docker',
  'Git',
  'GitHub',
  'Figma',
  'Looker Studio',
  'Notion',
  'Jira',
  'ROS',
  'OpenCV',
  'TensorFlow',
  'PyTorch',
];

const KNOWN_HARD_SKILLS = [
  'IoT Development',
  'IoT',
  'Artificial Intelligence',
  'AI Vision',
  'Computer Vision',
  'Embedded Systems',
  'Research & Development',
  'Product Strategy',
  'Agile Scrum',
  'Stakeholder Management',
  'Data Storytelling',
  'System Architecture',
  'UI/UX Design',
  'Web Development',
  'Backend Development',
  'Frontend Development',
  'Pengembangan Prototipe',
  'Prototype Development',
];

function splitListSmart(raw: string): string[] {
  return raw
    .replace(/\b(dan|and|serta)\b/gi, ',')
    .split(/[,;\n•]+/)
    .map((s) => s.trim().replace(/^[-\s]+|[.\s]+$/g, ''))
    .filter((s) => s.length > 1);
}

function uniqueCaseInsensitive(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const clean = item.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
    }
  }
  return out;
}

function capitalizeSentence(text: string): string {
  const t = text.trim();
  if (!t) return '';
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function runLocalDeterministicParser(
  prompt: string,
  targetLanguage: CVHeadingLanguage
): unknown {
  const text = prompt.trim();
  const sentences = text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  // 1. Personal Info
  let fullName = '';
  const namePatterns = [
    /(?:saya\s+bernama|nama\s+saya(?:\s+adalah)?|perkenalkan,?\s+saya|my\s+name\s+is|i\s+am)\s+([A-ZÀ-ÿ][a-zA-ZÀ-ÿ.'-]+(?:\s+[A-ZÀ-ÿ][a-zA-ZÀ-ÿ.'-]+){0,4})/i,
  ];
  for (const pat of namePatterns) {
    const m = text.match(pat);
    if (m?.[1]) {
      fullName = m[1]
        .replace(/[.,;].*$/, '')
        .trim();
      break;
    }
  }

  const email = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)?.[0] ?? '';
  const phone =
    text.match(/(?:\+62|62|08)\s?[\d\s-]{7,16}\d/)?.[0]?.trim() ?? '';
  const linkedin =
    text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i)?.[0] ?? '';
  const github =
    text.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i)?.[0] ?? '';
  const websiteMatch = text.match(
    /(?:website|portfolio|portofolio)\s*:?\s*((?:https?:\/\/)?[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(?:\/[^\s,)]*)?)/i
  );
  const website = websiteMatch?.[1] ?? '';

  let location = '';
  const locMatch = text.match(
    /(?:berdomisili\s+di|domisili(?:\s+di)?|tinggal\s+di|located\s+in)\s+([A-Z][a-zA-Z\s]+?)(?=[,.;\n]|$)/i
  );
  if (locMatch?.[1]) {
    location = locMatch[1].trim();
  }

  // 2. Education
  const education: EducationItem[] = [];
  for (const s of sentences) {
    const hasSchoolKeyword =
      /\b(SMKN?|SMA|MAN|Universitas|Institut|Politeknik|Sekolah\s+Tinggi|University|Institute)\b/i.test(
        s
      );
    if (!hasSchoolKeyword) continue;

    const instMatch = s.match(
      /\b((?:SMKN?|SMA|MAN|Universitas|Institut|Politeknik|Sekolah\s+Tinggi)\s+[A-Za-z0-9\s]+?)(?=(?:\s+(?:tahun|dengan|jurusan|program|\(|\d{4})|[,.;]|$))/i
    );
    const majorMatch = s.match(
      /(?:jurusan|program\s+studi|prodi|lulusan)\s+([A-Za-z0-9\s&]+?)(?=\s+(?:di|dari|tahun|dengan|\(|\d{4})|[,.;]|$)/i
    );
    const yearsMatch = s.match(/(\d{4})\s*[-–]\s*(\d{4}|Sekarang|Present)/i);
    const gpaMatch = s.match(/(?:IPK|GPA)\s*:?\s*([0-4][.,]\d{1,2})/i);
    const classLevelMatch = s.match(/\b(siswa\s+kelas\s+[A-Z0-9]+|mahasiswa)\b/i);

    const institution = instMatch?.[1]?.trim() ?? '';
    const major = majorMatch?.[1]?.trim() ?? '';
    if (institution || major) {
      education.push({
        id: createId('edu'),
        institution,
        major,
        startYear: yearsMatch?.[1] ?? '',
        endYear: yearsMatch?.[2] ?? '',
        location: location || '',
        description: classLevelMatch?.[1] ? capitalizeSentence(classLevelMatch[1]) : '',
        gpa: gpaMatch?.[1] ? gpaMatch[1].replace(',', '.') : '',
      });
    }
  }

  // 3. Work Experience (strictly only when employment/internship/work history exists!)
  const workExperience: WorkExperienceItem[] = [];
  const numberedWorkRegex =
    /(?:^|\n)\s*\d+\.\s*([^—–\n-]+?)\s*[—–-]\s*([^(:\n]+?)\s*\(([^)]+)\)\s*:?\s*([^\n]+)/g;
  for (const m of text.matchAll(numberedWorkRegex)) {
    workExperience.push({
      id: createId('work'),
      company: m[1].trim(),
      position: m[2].trim(),
      period: m[3].trim(),
      description: m[4].trim(),
      achievements: [],
    });
  }

  if (workExperience.length === 0) {
    for (const s of sentences) {
      const internOrWork = s.match(
        /(?:magang|bekerja|worked|intern(?:ed)?)\s+(?:selama\s+[^.]*?\s+)?(?:\(([^)]+)\)\s+)?sebagai\s+([^,.]+?)\s+di\s+([^,.;]+?)(?:,\s*(?:di\s+mana\s+)?(.+))?$/i
      );
      if (internOrWork) {
        workExperience.push({
          id: createId('work'),
          company: internOrWork[3].trim().replace(/[.]$/, ''),
          position: internOrWork[2].trim(),
          period: internOrWork[1]?.trim() ?? '',
          description: internOrWork[4] ? capitalizeSentence(internOrWork[4]) : '',
          achievements: [],
        });
      }
    }
  }

  // 4. Organizations
  const organizations: OrganizationItem[] = [];
  for (const s of sentences) {
    if (
      /\b(organisasi|himpunan|ukm|osis|bem|kir|klub|club|komunitas)\b/i.test(s) &&
      !/\b(kompetisi|lomba)\b/i.test(s.slice(0, 35))
    ) {
      const orgPattern1 = s.match(
        /(?:sebagai|menjabat\s+sebagai)\s+([A-Za-zÀ-ÿ\s]+?)\s+(?:di|pada)\s+([A-Za-z0-9À-ÿ\s()]+?)(?:\s+periode\s+([0-9\s–-]+))?(?:[,.]|$)/i
      );
      const orgPattern2 = s.match(
        /pengalaman\s+organisasi\s+sebagai\s+(Sekretaris|Ketua|Wakil\s+Ketua|Bendahara|Koordinator|Anggota|Kepala\s+Divisi)\s+([A-Za-z0-9\s]+?)(?:\s+dan\s+|[,.]|$)/i
      );

      if (orgPattern1) {
        organizations.push({
          id: createId('org'),
          organization: orgPattern1[2].trim(),
          role: orgPattern1[1].trim(),
          period: orgPattern1[3]?.trim() ?? '',
          description: capitalizeSentence(s),
        });
      } else if (orgPattern2) {
        organizations.push({
          id: createId('org'),
          organization: orgPattern2[2].trim(),
          role: orgPattern2[1].trim(),
          period: '',
          description:
            targetLanguage === 'en'
              ? `Served as ${orgPattern2[1].trim()} at ${orgPattern2[2].trim()}, handling organizational documentation and team coordination.`
              : `Menjabat sebagai ${orgPattern2[1].trim()} pada ${orgPattern2[2].trim()}, mengelola administrasi dan koordinasi program kerja organisasi.`,
        });
      }
    }
  }

  // 5. Projects
  const projects: ProjectItem[] = [];
  for (const s of sentences) {
    const isSkillsOnlySentence =
      /\b(keterampilan|keahlian)\b/i.test(s) && !/\b(proyek|project)\b/i.test(s);
    if (isSkillsOnlySentence) continue;

    if (
      /\b(proyek|project)\b/i.test(s) ||
      /\bmengembangkan\b.*\b(sistem|aplikasi|perangkat|robot|prototipe)\b/i.test(s)
    ) {
      const listMatch = s.match(
        /(?:seperti|antara\s+lain|adalah|yaitu)\s+(.+)$/i
      );
      if (listMatch?.[1] && /seperti/i.test(s)) {
        const items = splitListSmart(listMatch[1]);
        for (const item of items) {
          const techs = [...KNOWN_TOOLS, ...KNOWN_PROGRAMMING_LANGS, 'AI Vision', 'IoT'].filter(
            (t) => new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(item)
          );
          projects.push({
            id: createId('proj'),
            name: capitalizeSentence(item),
            description:
              targetLanguage === 'en'
                ? `Designed and built ${item} as part of technical portfolio development.`
                : `Merancang dan mengembangkan ${item} sebagai bagian dari pengembangan prototipe teknis.`,
            technologies: uniqueCaseInsensitive(techs),
            role: 'Developer',
            outcome: '',
            link: '',
          });
        }
      } else {
        const projDetail = s.match(
          /proyek(?:\s+unggulan)?\s+saya\s+adalah\s+(.+)/i
        );
        const body = projDetail?.[1] ?? s;
        const techs = [...KNOWN_TOOLS, ...KNOWN_PROGRAMMING_LANGS].filter((t) =>
          new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(body)
        );
        projects.push({
          id: createId('proj'),
          name: body.split(/\s+(?:berbasis|yang|dengan)\s+/i)[0]?.slice(0, 70) || 'Proyek Teknis',
          description: capitalizeSentence(body),
          technologies: uniqueCaseInsensitive(techs),
          role: 'Developer',
          outcome: '',
          link: '',
        });
      }
    }
  }

  // 6. Achievements & Certifications
  const achievements: AchievementItem[] = [];
  for (const s of sentences) {
    if (/\b(pencapaian|juara|finalis|sertifikasi|tersertifikasi|penghargaan|award|certified)\b/i.test(s)) {
      const achListMatch = s.match(/(?:adalah|meliputi|yaitu)\s+(.+)$/i);
      if (achListMatch?.[1]) {
        const entries = splitListSmart(achListMatch[1]);
        for (const entry of entries) {
          const year = entry.match(/\b(20\d{2})\b/)?.[1] ?? '';
          achievements.push({
            id: createId('ach'),
            title: capitalizeSentence(entry.replace(/\b(tahun\s+)?20\d{2}\b/gi, '').trim()),
            issuer: '',
            year,
            description: '',
          });
        }
      } else {
        const certMatch = s.match(
          /(?:tersertifikasi|sertifikat)\s+([A-Za-z0-9\s-]+?)(?:\s+tahun\s+(20\d{2}))?(?:\s+dan\s+|[.,]|$)/i
        );
        if (certMatch?.[1]) {
          achievements.push({
            id: createId('ach'),
            title: certMatch[1].trim(),
            issuer: '',
            year: certMatch[2] ?? '',
            description: '',
          });
        }
      }
    }
  }

  // 7. Additional Experience
  const additionalExperience: AdditionalExperienceItem[] = [];
  for (const s of sentences) {
    const volMatch = s.match(
      /(?:menjadi\s+)?(relawan|volunteer|pelatihan|seminar|kursus)\s+([^,.]+?)(?:\s+(?:pada\s+)?tahun\s+(20\d{2}))?(?:[.,]|$)/i
    );
    if (volMatch) {
      const cat = /relawan|volunteer/i.test(volMatch[1])
        ? 'Volunteer'
        : capitalizeSentence(volMatch[1]);
      additionalExperience.push({
        id: createId('add'),
        category: cat,
        title: capitalizeSentence(volMatch[2].trim()),
        organizer: '',
        period: volMatch[3] ?? '',
        description: '',
      });
    }
  }

  // 8. Skills Classification
  const programmingLanguages: string[] = [];
  const tools: string[] = [];
  const hardSkills: string[] = [];
  const softSkills: string[] = [];
  const languages: string[] = [];

  for (const lang of KNOWN_PROGRAMMING_LANGS) {
    const esc = lang.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex =
      lang === 'C++' || lang === 'C#'
        ? new RegExp(`(?:^|[\\s,(/])${esc}(?=$|[\\s,)./])`, 'i')
        : lang === 'C'
        ? /(?:^|[\s,(/])C(?=$|[\s,)./])/
        : new RegExp(`\\b${esc}\\b`, 'i');
    if (regex.test(text)) programmingLanguages.push(lang);
  }
  for (const tool of KNOWN_TOOLS) {
    const esc = tool.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`\\b${esc}\\b`, 'i').test(text)) tools.push(tool);
  }
  for (const hs of KNOWN_HARD_SKILLS) {
    const esc = hs.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`\\b${esc}\\b`, 'i').test(text)) hardSkills.push(hs);
  }
  // Remove shorter redundant hard-skill token when a more specific one already matched (e.g. "IoT" vs "IoT Development")
  const dedupedHardSkills = hardSkills.filter((item) => {
    const lower = item.toLowerCase();
    return !hardSkills.some(
      (other) =>
        other.toLowerCase() !== lower &&
        other.length > item.length &&
        new RegExp(`\\b${lower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(other)
    );
  });
  hardSkills.length = 0;
  hardSkills.push(...dedupedHardSkills);

  const skillSentenceMatch = text.match(
    /(?:keterampilan(?:\s+dalam)?|keahlian(?:\s+saya\s+meliputi|\s+utama)?)\s*:?\s*([^.\n]+)/i
  );
  if (skillSentenceMatch?.[1]) {
    const tokens = splitListSmart(skillSentenceMatch[1]);
    for (const tok of tokens) {
      if (/bahasa\s+indonesia/i.test(tok)) {
        languages.push('Bahasa Indonesia');
      } else if (/bahasa\s+inggris|english/i.test(tok)) {
        languages.push('Bahasa Inggris');
      } else if (
        !programmingLanguages.some((p) => p.toLowerCase() === tok.toLowerCase()) &&
        !tools.some((t) => t.toLowerCase() === tok.toLowerCase()) &&
        !hardSkills.some((h) => h.toLowerCase() === tok.toLowerCase())
      ) {
        hardSkills.push(capitalizeSentence(tok));
      }
    }
  }
  if (/bahasa\s+indonesia/i.test(text) && !languages.includes('Bahasa Indonesia')) {
    languages.push('Bahasa Indonesia');
  }
  if (/bahasa\s+inggris/i.test(text) && !languages.includes('Bahasa Inggris')) {
    languages.push('Bahasa Inggris');
  }

  // 9. Job Title & Summary
  let jobTitle = '';
  const explicitRole = text.match(
    /saya\s+adalah\s+(?:seorang\s+)?([A-Za-zÀ-ÿ\s&/]+?)(?=\s+dengan\s+pengalaman|[,.]|$)/i
  );
  if (explicitRole?.[1]) {
    jobTitle = explicitRole[1].trim();
  } else if (workExperience[0]?.position) {
    jobTitle = workExperience[0].position;
  } else if (hardSkills.length > 0) {
    jobTitle = `${hardSkills.slice(0, 2).join(' & ')} Enthusiast`;
  } else if (education[0]?.major) {
    jobTitle = education[0].major;
  }

  const interestMatch = text.match(
    /(?:ketertarikan|fokus|minat)\s+di\s+bidang\s+([^.\n]+)/i
  );
  let summary = '';
  if (fullName || education[0] || hardSkills.length > 0) {
    const eduPart = education[0]
      ? `${education[0].description ? `${education[0].description} ` : ''}${
          education[0].major ? `jurusan ${education[0].major} ` : ''
        }${education[0].institution ? `di ${education[0].institution}` : ''}`.trim()
      : '';
    const interestPart = interestMatch?.[1]
      ? `memiliki fokus dan ketertarikan kuat pada ${interestMatch[1].trim()}`
      : hardSkills.length > 0
      ? `memiliki kompetensi di bidang ${hardSkills.slice(0, 3).join(', ')}`
      : '';
    const projPart =
      projects.length > 0
        ? `Berpengalaman mengembangkan ${projects.length} proyek praktis${
            achievements.length > 0
              ? ` serta meraih ${achievements.length} pencapaian kompetisi dan sertifikasi`
              : ''
          }.`
        : workExperience.length > 0
        ? `Berpengalaman profesional sebagai ${workExperience[0].position}.`
        : '';

    summary = [
      eduPart && interestPart
        ? `${capitalizeSentence(eduPart)} yang ${interestPart}.`
        : eduPart
        ? `${capitalizeSentence(eduPart)}.`
        : interestPart
        ? `${capitalizeSentence(interestPart)}.`
        : '',
      projPart,
    ]
      .filter(Boolean)
      .join(' ');
  }

  return {
    cvData: {
      personalInfo: {
        fullName,
        jobTitle,
        summary,
        email,
        phone,
        location,
        linkedin,
        github,
        website,
        photo: '',
      },
      education,
      workExperience,
      organizations,
      projects,
      skills: {
        hardSkills: uniqueCaseInsensitive(hardSkills),
        softSkills: uniqueCaseInsensitive(softSkills),
        programmingLanguages: uniqueCaseInsensitive(programmingLanguages),
        tools: uniqueCaseInsensitive(tools),
        languages: uniqueCaseInsensitive(languages),
      },
      achievements,
      additionalExperience,
    },
    validation: {
      hasName: Boolean(fullName),
      hasEducation: education.length > 0,
      hasContact: Boolean(email || phone || linkedin || github || website),
      missingFields: [],
      ambiguities: [],
      conflicts: [],
      suggestions: [],
    },
  };
}
