import type {
  CVData,
  CVHeadingLanguage,
  CVSectionKey,
  CVSettings,
  FontFamilyId,
  TemplateMetadata,
} from '../types/cv';

export const DEFAULT_SECTION_ORDER: CVSectionKey[] = [
  'summary',
  'workExperience',
  'education',
  'projects',
  'organizations',
  'skills',
  'achievements',
  'additionalExperience',
];

export const DEFAULT_CV_SETTINGS: CVSettings = {
  templateId: 'modern-professional',
  showPhoto: false,
  accentColor: '#1e3a8a',
  fontFamily: 'inter',
  fontSize: 'standard',
  sectionSpacing: 'normal',
  sectionOrder: DEFAULT_SECTION_ORDER,
  disabledSections: [],
  language: 'id',
};

export const EMPTY_CV_DATA: CVData = {
  personalInfo: {
    fullName: '',
    jobTitle: '',
    summary: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    github: '',
    website: '',
    photo: '',
  },
  education: [],
  workExperience: [],
  organizations: [],
  projects: [],
  skills: {
    hardSkills: [],
    softSkills: [],
    programmingLanguages: [],
    tools: [],
    languages: [],
  },
  achievements: [],
  additionalExperience: [],
};

export const TEMPLATES_META: TemplateMetadata[] = [
  {
    id: 'modern-professional',
    name: 'Modern Professional',
    category: 'Professional',
    tagline: 'Bersih, rapi, dan serbaguna',
    description:
      'Desain modern minimalis dengan tipografi tegas, garis aksen halus, serta struktur terorganisir untuk berbagai industri.',
    recommendedFor: ['Fresh Graduate', 'Profesional', 'Semua Industri'],
    defaultAccent: '#1e3a8a',
    defaultFont: 'inter',
    supportsSidebar: false,
  },
  {
    id: 'ats-friendly',
    name: 'ATS Friendly',
    category: 'ATS',
    tagline: 'Maksimal lolos seleksi sistem rekrutmen',
    description:
      'Layout satu kolom linear tanpa elemen dekoratif rumit agar terbaca sempurna oleh Applicant Tracking System.',
    recommendedFor: ['Korporat', 'Multinasional', 'Job Portal'],
    defaultAccent: '#0f172a',
    defaultFont: 'inter',
    supportsSidebar: false,
  },
  {
    id: 'one-page-compact',
    name: 'One-Page Compact ATS',
    category: 'ATS',
    tagline: 'Padat & terstruktur untuk 1 halaman A4 penuh',
    description:
      'Tata letak presisi tinggi dengan header terpusat, garis pemisah tegas, skill sebaris, dan tautan biru ringkas agar seluruh proyek serta prestasi muat dalam 1 halaman.',
    recommendedFor: ['Tech & Robotics', 'Fresh Graduate', 'Pelajar & Mahasiswa'],
    defaultAccent: '#000000',
    defaultFont: 'inter',
    supportsSidebar: false,
  },
  {
    id: 'executive-professional',
    name: 'Executive Professional',
    category: 'Executive',
    tagline: 'Elegan untuk peran strategis & manajerial',
    description:
      'Tipografi editorial berwibawa dengan header terstruktur, ringkasan eksekutif menonjol, dan hierarki formal.',
    recommendedFor: ['Manajer', 'Lead', 'Senior Specialist'],
    defaultAccent: '#1e293b',
    defaultFont: 'playfair-source',
    supportsSidebar: false,
  },
  {
    id: 'modern-two-column',
    name: 'Modern Two Column',
    category: 'Professional',
    tagline: 'Efisien dengan panel samping terstruktur',
    description:
      'Tata letak dua kolom modern yang menempatkan kontak, keahlian, dan pendidikan di sidebar kiri untuk pemindaian cepat.',
    recommendedFor: ['Kreatif', 'Bisnis', 'Generalist'],
    defaultAccent: '#3730a3',
    defaultFont: 'plus-jakarta',
    supportsSidebar: true,
  },
  {
    id: 'balanced-two-column',
    name: 'Balanced Executive Grid',
    category: 'Executive',
    tagline: 'Header penuh + grid 2 kolom seimbang & modern',
    description:
      'Terinspirasi CV eksekutif modern dengan header penuh, bar kontak horizontal, serta dua kolom putih seimbang untuk pengalaman & keahlian.',
    recommendedFor: ['Analis', 'Konsultan', 'Manajemen & Tech'],
    defaultAccent: '#334155',
    defaultFont: 'plus-jakarta',
    supportsSidebar: true,
  },
  {
    id: 'academic-research',
    name: 'Academic & Research',
    category: 'Academic',
    tagline: 'Fokus pada riset, proyek, & kompetisi',
    description:
      'Struktur akademis rapi yang menonjolkan pendidikan, IPK, proyek riset, organisasi ilmiah, serta pencapaian kompetisi.',
    recommendedFor: ['Mahasiswa', 'Pelajar', 'Peneliti'],
    defaultAccent: '#1e3a8a',
    defaultFont: 'merriweather',
    supportsSidebar: false,
  },
  {
    id: 'creative-technology',
    name: 'Creative & Technology',
    category: 'Creative & Tech',
    tagline: 'Dirancang untuk engineer & kreator digital',
    description:
      'Tampilan kontemporer dengan header kontras tinggi, badge tech-stack, serta kartu proyek yang menonjolkan hasil nyata.',
    recommendedFor: ['Software Engineer', 'UI/UX', 'IoT & Robotics'],
    defaultAccent: '#4338ca',
    defaultFont: 'jetbrains-ibm',
    supportsSidebar: false,
  },
];

export const ACCENT_COLOR_PRESETS = [
  { name: 'Monochrome Black', hex: '#000000' },
  { name: 'Navy Classic', hex: '#1e3a8a' },
  { name: 'Indigo SaaS', hex: '#4338ca' },
  { name: 'Slate Graphite', hex: '#1e293b' },
  { name: 'Royal Cobalt', hex: '#1d4ed8' },
  { name: 'Deep Teal', hex: '#0f766e' },
  { name: 'Emerald', hex: '#047857' },
  { name: 'Burgundy', hex: '#881337' },
];

export const FONT_OPTIONS: Record<
  FontFamilyId,
  { label: string; category: string; headingFont: string; bodyFont: string; monoFont: string }
> = {
  inter: {
    label: 'Inter (Modern Sans)',
    category: 'Sans-Serif',
    headingFont: "'Inter', system-ui, sans-serif",
    bodyFont: "'Inter', system-ui, sans-serif",
    monoFont: "'JetBrains Mono', monospace",
  },
  'plus-jakarta': {
    label: 'Plus Jakarta Sans',
    category: 'Geometric Sans',
    headingFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    monoFont: "'JetBrains Mono', monospace",
  },
  'dm-sans': {
    label: 'DM Sans (Minimalist)',
    category: 'Minimal Sans',
    headingFont: "'DM Sans', system-ui, sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    monoFont: "'JetBrains Mono', monospace",
  },
  merriweather: {
    label: 'Merriweather + Source Sans',
    category: 'Editorial Serif',
    headingFont: "'Merriweather', Georgia, serif",
    bodyFont: "'Source Sans 3', system-ui, sans-serif",
    monoFont: "'JetBrains Mono', monospace",
  },
  'playfair-source': {
    label: 'Playfair Display + Source Sans',
    category: 'Executive Serif',
    headingFont: "'Playfair Display', Georgia, serif",
    bodyFont: "'Source Sans 3', system-ui, sans-serif",
    monoFont: "'JetBrains Mono', monospace",
  },
  'jetbrains-ibm': {
    label: 'IBM Plex Sans + JetBrains Mono',
    category: 'Technical',
    headingFont: "'IBM Plex Sans', system-ui, sans-serif",
    bodyFont: "'IBM Plex Sans', system-ui, sans-serif",
    monoFont: "'JetBrains Mono', monospace",
  },
};

export const SECTION_LABELS: Record<
  CVSectionKey,
  { id: string; en: string; formTitle: string; description: string }
> = {
  summary: {
    id: 'Ringkasan Profesional',
    en: 'Professional Summary',
    formTitle: 'Ringkasan Profesional',
    description: 'Deskripsi singkat profil, fokus keahlian, dan nilai utama Anda.',
  },
  workExperience: {
    id: 'Pengalaman Kerja',
    en: 'Work Experience',
    formTitle: 'Pengalaman Kerja',
    description: 'Riwayat pekerjaan penuh waktu, paruh waktu, atau magang.',
  },
  education: {
    id: 'Pendidikan',
    en: 'Education',
    formTitle: 'Pendidikan',
    description: 'Riwayat sekolah, perguruan tinggi, jurusan, dan IPK/nilai.',
  },
  organizations: {
    id: 'Pengalaman Organisasi & Kepemimpinan',
    en: 'Organizational & Leadership Experience',
    formTitle: 'Organisasi & Kepemimpinan',
    description: 'Peran aktif di organisasi kampus, komunitas, atau kepanitiaan.',
  },
  projects: {
    id: 'Proyek & Portofolio',
    en: 'Projects & Portfolio',
    formTitle: 'Proyek & Portofolio',
    description: 'Proyek teknis, riset, desain, atau produk yang pernah dibangun.',
  },
  skills: {
    id: 'Keahlian',
    en: 'Skills',
    formTitle: 'Keahlian (Skills)',
    description: 'Hard skills, soft skills, bahasa pemrograman, tools, dan bahasa.',
  },
  achievements: {
    id: 'Prestasi & Sertifikasi',
    en: 'Achievements & Certifications',
    formTitle: 'Prestasi & Sertifikasi',
    description: 'Penghargaan lomba, beasiswa, dan sertifikat kompetensi resmi.',
  },
  additionalExperience: {
    id: 'Pengalaman Tambahan',
    en: 'Additional Experience',
    formTitle: 'Pengalaman Tambahan',
    description: 'Volunteer, pelatihan, seminar, kursus, dan aktivitas profesional.',
  },
};

export function getSectionHeading(key: CVSectionKey, lang: CVHeadingLanguage): string {
  return SECTION_LABELS[key][lang];
}

export const SAMPLE_AVATAR_DATA_URL = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#e0e7ff"/>
      <stop offset="100%" stop-color="#c7d2fe"/>
    </linearGradient>
  </defs>
  <rect width="240" height="240" fill="url(#bg)"/>
  <circle cx="120" cy="90" r="44" fill="#1e3a8a" opacity="0.88"/>
  <path d="M40 228 C40 166 76 146 120 146 C164 146 200 166 200 228 Z" fill="#1e3a8a" opacity="0.88"/>
</svg>
`)}`;

export const SAMPLE_CV_DATA: CVData = {
  personalInfo: {
    fullName: 'Nadia Pramesti Putri',
    jobTitle: 'Full-Stack Software Engineer',
    summary:
      'Software Engineer dengan pengalaman 3+ tahun merancang aplikasi web modern berbasis React, TypeScript, dan Node.js. Terbiasa membangun antarmuka yang cepat, aksesibel, dan terintegrasi API berskala produksi.',
    email: 'nadia.pramesti@example.com',
    phone: '+62 812-3456-7890',
    location: 'Jakarta Selatan, Indonesia',
    linkedin: 'linkedin.com/in/nadiapramesti',
    github: 'github.com/nadiapramesti',
    website: 'nadiapramesti.dev',
    photo: SAMPLE_AVATAR_DATA_URL,
  },
  education: [
    {
      id: 'edu-sample-1',
      institution: 'Institut Teknologi Bandung',
      major: 'S1 Teknik Informatika',
      startYear: '2019',
      endYear: '2023',
      location: 'Bandung, Indonesia',
      description:
        'Fokus pada Rekayasa Perangkat Lunak dan Sistem Terdistribusi. Asisten Laboratorium Pemrograman Web.',
      gpa: '3.86 / 4.00',
    },
  ],
  workExperience: [
    {
      id: 'work-sample-1',
      company: 'PT Awan Digital Nusantara',
      position: 'Software Engineer',
      period: 'Jul 2023 – Sekarang',
      location: 'Jakarta Selatan',
      description:
        'Mengembangkan dashboard SaaS analitik dan sistem desain komponen internal menggunakan React, TypeScript, dan PostgreSQL.',
      achievements: [
        'Mempercepat waktu muat halaman utama hingga **42%** melalui code splitting dan optimasi query.',
        'Merancang pustaka **35+ komponen UI reusable** yang digunakan oleh 4 tim produk.',
      ],
    },
    {
      id: 'work-sample-2',
      company: 'Karsa Teknologi Studio',
      position: 'Frontend Developer Intern',
      period: 'Jan 2023 – Jun 2023',
      location: 'Bandung',
      description:
        'Berkolaborasi dengan tim desain UI/UX mengimplementasikan antarmuka portal pembelajaran interaktif.',
      achievements: [
        'Meningkatkan skor Lighthouse Accessibility dari **78 menjadi 97**.',
      ],
    },
  ],
  organizations: [
    {
      id: 'org-sample-1',
      organization: 'Himpunan Mahasiswa Informatika (HMIF)',
      role: 'Kepala Divisi Pengembangan Teknologi',
      period: '2021 – 2022',
      description:
        'Memimpin tim beranggotakan 8 mahasiswa untuk membangun portal informasi akademik serta menyelenggarakan workshop web engineering.',
    },
  ],
  projects: [
    {
      id: 'proj-sample-1',
      name: 'PulseMetrics SaaS Analytics',
      description:
        'Platform pemantauan performa API real-time dengan visualisasi metrik dan notifikasi anomali otomatis.',
      technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js'],
      role: 'Lead Developer',
      outcome: 'Digunakan oleh 120+ pengembang beta dengan uptime 99.9%.',
      link: 'github.com/nadiapramesti/pulsemetrics',
    },
  ],
  skills: {
    hardSkills: ['System Architecture', 'REST & GraphQL API', 'UI/UX Implementation', 'Automated Testing'],
    softSkills: ['Problem Solving', 'Komunikasi Lintas Tim', 'Mentoring', 'Manajemen Waktu'],
    programmingLanguages: ['TypeScript', 'JavaScript', 'Python', 'SQL'],
    tools: ['React', 'Next.js', 'Tailwind CSS', 'PostgreSQL', 'Docker', 'Git'],
    languages: ['Bahasa Indonesia (Native)', 'English (Professional Working)'],
  },
  achievements: [
    {
      id: 'ach-sample-1',
      title: 'Juara 1 National Hackathon FinTech',
      issuer: 'Kementerian Komunikasi & Digital',
      year: '2023',
      description: 'Merancang solusi dashboard inklusi keuangan untuk UMKM dalam 48 jam.',
    },
    {
      id: 'ach-sample-2',
      title: 'AWS Certified Cloud Practitioner',
      issuer: 'Amazon Web Services',
      year: '2024',
      description: 'Sertifikasi fondasi arsitektur cloud dan keamanan AWS.',
    },
  ],
  additionalExperience: [
    {
      id: 'add-sample-1',
      category: 'Volunteer',
      title: 'Mentor Pemrograman Web Pemula',
      organizer: 'Komunitas Kode Nusantara',
      period: '2024',
      description: 'Membimbing 25 siswa SMA mempelajari HTML, CSS, dan JavaScript dasar secara daring.',
    },
  ],
};

export interface AIExamplePrompt {
  id: string;
  label: string;
  persona: string;
  prompt: string;
}

export const AI_EXAMPLE_PROMPTS: AIExamplePrompt[] = [
  {
    id: 'raykenzie',
    label: 'Siswa IoT & AI (Contoh Utama)',
    persona: 'Pelajar SMK / Tech & Robotics',
    prompt: `Saya bernama Raykenzie Nazaru, siswa kelas XII jurusan Sistem Informatika Jaringan dan Aplikasi di SMKN 1 Jakarta. Saya memiliki ketertarikan di bidang IoT Development, Artificial Intelligence, Embedded Systems, dan Research & Development.

Saya pernah mengembangkan beberapa proyek IoT seperti sistem monitoring lingkungan berbasis ESP32, sistem pemantauan kualitas air, dan perangkat berbasis AI Vision.

Saya memiliki pengalaman organisasi sebagai Sekretaris KIR EROBO dan pernah mengikuti berbagai kompetisi teknologi. Beberapa pencapaian saya adalah Juara 1 iTechnoCup, Juara 3 KIP Jakarta Pusat, Juara 1 ITB Widya Gama, dan finalis Automation Week.

Saya memiliki keterampilan dalam C++, JavaScript, React, ESP32, IoT, MQTT, Supabase, dan pengembangan prototipe.`,
  },
  {
    id: 'freshgrad',
    label: 'Fresh Graduate Software Engineer',
    persona: 'Lulusan Baru IT',
    prompt: `Halo, nama saya Dimas Pratama (dimas.pratama@email.com, +62 813-9988-7766, domisili Bandung, LinkedIn linkedin.com/in/dimaspratama, GitHub github.com/dimaspratama). Saya lulusan S1 Ilmu Komputer Universitas Padjadjaran tahun 2021-2025 dengan IPK 3.78.

Saya pernah magang selama 6 bulan (Februari - Juli 2024) sebagai Backend Developer Intern di PT Solusi Data Mandiri, di mana saya membantu membangun REST API dengan Go dan PostgreSQL serta mengurangi latensi endpoint laporan sebesar 30%.

Di kampus saya menjabat sebagai Koordinator Divisi Riset di UKM Computer Science Club periode 2022-2023. Proyek unggulan saya adalah aplikasi manajemen antrean klinik berbasis Next.js, TypeScript, dan Prisma yang berhasil diuji coba di 2 klinik lokal.

Keahlian saya meliputi Go, TypeScript, Python, React, PostgreSQL, Docker, Git, serta bahasa Indonesia dan bahasa Inggris aktif. Saya juga tersertifikasi Google Associate Cloud Engineer tahun 2024 dan pernah menjadi relawan pengajar literasi digital desa pada tahun 2023.`,
  },
  {
    id: 'professional',
    label: 'Product & Operations Lead',
    persona: 'Profesional Berpengalaman',
    prompt: `Nama saya Clarissa Wijaya, berdomisili di Jakarta Pusat, email clarissa.wijaya@mail.com, telepon 0811-2233-4455, linkedin.com/in/clarissawijaya. Saya adalah Product Operations Lead dengan pengalaman 5 tahun di industri e-commerce dan SaaS.

Pendidikan terakhir saya adalah S1 Manajemen Bisnis dari Universitas Indonesia (2015-2019).

Riwayat kerja:
1. PT Niaga Cepat Indonesia — Product Operations Lead (2022 - Sekarang): Memimpin tim operasional produk beranggotakan 6 orang, merancang SOP rilis fitur lintas departemen, dan berhasil meningkatkan adopsi fitur merchant baru sebesar 38% dalam 2 kuartal.
2. PT Karya Digital — Business Analyst (2019 - 2022): Melakukan analisis funnel konversi, menyusun PRD, serta mengotomatisasi laporan KPI mingguan menggunakan SQL dan Looker Studio sehingga menghemat 8 jam kerja tim per minggu.

Keahlian utama: Product Strategy, Agile Scrum, SQL, Looker Studio, Notion, Jira, Stakeholder Management, Data Storytelling, Bahasa Indonesia & Inggris.`,
  },
];
