import React, { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Briefcase,
  Camera,
  Code2,
  FolderGit2,
  GraduationCap,
  Palette,
  Plus,
  Sparkles,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  Controller,
  useFieldArray,
  useForm,
  type Control,
  type UseFormRegister,
} from 'react-hook-form';
import { cvDataSchema } from '../../schemas/cvSchema';
import type { CVData, CVSettings } from '../../types/cv';
import { createId } from '../../utils/cvHelpers';
import { DesignSettingsPanel } from './DesignSettingsPanel';
import { TagInput } from './TagInput';

type EditorTabId =
  | 'personal'
  | 'education'
  | 'work'
  | 'organizations'
  | 'projects'
  | 'skills'
  | 'achievements'
  | 'additional'
  | 'design';

interface CVFormPanelProps {
  data: CVData;
  dataRevision: number;
  settings: CVSettings;
  onDataChange: (next: CVData) => void;
  onSettingsChange: (next: CVSettings) => void;
}

const EDITOR_TABS: Array<{ id: EditorTabId; label: string; icon: React.ReactNode }> = [
  { id: 'personal', label: 'Pribadi', icon: <User className="h-3.5 w-3.5" /> },
  { id: 'education', label: 'Pendidikan', icon: <GraduationCap className="h-3.5 w-3.5" /> },
  { id: 'work', label: 'Kerja', icon: <Briefcase className="h-3.5 w-3.5" /> },
  { id: 'organizations', label: 'Organisasi', icon: <Users className="h-3.5 w-3.5" /> },
  { id: 'projects', label: 'Proyek', icon: <FolderGit2 className="h-3.5 w-3.5" /> },
  { id: 'skills', label: 'Skills', icon: <Code2 className="h-3.5 w-3.5" /> },
  { id: 'achievements', label: 'Prestasi', icon: <Award className="h-3.5 w-3.5" /> },
  { id: 'additional', label: 'Tambahan', icon: <Sparkles className="h-3.5 w-3.5" /> },
  { id: 'design', label: 'Desain', icon: <Palette className="h-3.5 w-3.5" /> },
];

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all';
const labelClass = 'block text-xs font-semibold text-slate-700 mb-1.5';

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak valid.'));
      img.onload = () => {
        const maxSide = 360;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function ItemCardControls({
  title,
  index,
  total,
  onMoveUp,
  onMoveDown,
  onRemove,
}: {
  title: string;
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5 mb-3">
      <span className="text-xs font-bold uppercase tracking-wide text-indigo-900 truncate">
        {title}
      </span>
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          disabled={index === 0}
          onClick={onMoveUp}
          title="Geser ke atas"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30"
        >
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          disabled={index === total - 1}
          onClick={onMoveDown}
          title="Geser ke bawah"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30"
        >
          <ArrowDown className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onRemove}
          title="Hapus entri"
          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 hover:text-rose-700"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

function WorkAchievementsEditor({
  control,
  workIndex,
}: {
  control: Control<CVData>;
  workIndex: number;
}) {
  return (
    <Controller
      control={control}
      name={`workExperience.${workIndex}.achievements`}
      render={({ field }) => {
        const list = field.value ?? [];
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Pencapaian Selama Bekerja (Poin Bullet)
              </label>
              <button
                type="button"
                onClick={() => field.onChange([...list, ''])}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Poin
              </button>
            </div>
            {list.length === 0 && (
              <p className="text-[11px] text-slate-400 italic">
                Belum ada poin pencapaian. Klik "Tambah Poin" jika ingin menambahkan hasil terukur.
              </p>
            )}
            {list.map((val, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={val}
                  onChange={(e) => {
                    const next = [...list];
                    next[idx] = e.target.value;
                    field.onChange(next);
                  }}
                  placeholder="Contoh: Meningkatkan efisiensi sistem hingga 35%..."
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => field.onChange(list.filter((_, i) => i !== idx))}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Hapus poin"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        );
      }}
    />
  );
}

export const CVFormPanel: React.FC<CVFormPanelProps> = ({
  data,
  dataRevision,
  settings,
  onDataChange,
  onSettingsChange,
}) => {
  const [activeTab, setActiveTab] = useState<EditorTabId>('personal');
  const [photoError, setPhotoError] = useState<string | null>(null);

  const {
    register,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CVData>({
    resolver: zodResolver(cvDataSchema),
    defaultValues: data,
    mode: 'onChange',
  });

  // Sync external data replacements (e.g. AI generated CV, Sample Load, Reset)
  useEffect(() => {
    reset(data);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataRevision]);

  // Live reactive preview synchronization
  useEffect(() => {
    const subscription = watch((value) => {
      onDataChange(value as CVData);
    });
    return () => subscription.unsubscribe();
  }, [watch, onDataChange]);

  const eduArray = useFieldArray({ control, name: 'education' });
  const workArray = useFieldArray({ control, name: 'workExperience' });
  const orgArray = useFieldArray({ control, name: 'organizations' });
  const projArray = useFieldArray({ control, name: 'projects' });
  const achArray = useFieldArray({ control, name: 'achievements' });
  const addArray = useFieldArray({ control, name: 'additionalExperience' });

  const currentPhoto = watch('personalInfo.photo');

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    if (!file.type.startsWith('image/')) {
      setPhotoError('Silakan pilih file gambar (JPG, PNG, atau WebP).');
      return;
    }
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setValue('personalInfo.photo', dataUrl, { shouldDirty: true, shouldTouch: true });
      if (!settings.showPhoto) {
        onSettingsChange({ ...settings, showPhoto: true });
      }
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Gagal memproses foto.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Section Tabs */}
      <div className="border-b border-slate-200 bg-white px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {EDITOR_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-indigo-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 bg-slate-50/70">
        {activeTab === 'personal' && (
          <PersonalInfoTab
            register={register}
            errors={errors}
            currentPhoto={currentPhoto}
            showPhoto={settings.showPhoto}
            photoError={photoError}
            onPhotoUpload={handlePhotoUpload}
            onRemovePhoto={() => setValue('personalInfo.photo', '')}
            onToggleShowPhoto={(val) => onSettingsChange({ ...settings, showPhoto: val })}
          />
        )}

        {activeTab === 'education' && (
          <div className="space-y-4">
            <SectionBanner
              title="Riwayat Pendidikan"
              subtitle="Tambahkan jenjang pendidikan yang relevan. Kosongkan atau hapus jika tidak diperlukan."
              onAdd={() =>
                eduArray.append({
                  id: createId('edu'),
                  institution: '',
                  major: '',
                  startYear: '',
                  endYear: '',
                  location: '',
                  description: '',
                  gpa: '',
                })
              }
              addLabel="Tambah Pendidikan"
            />
            {eduArray.fields.length === 0 ? (
              <EmptySectionState
                label="Belum ada data pendidikan"
                buttonLabel="Tambah Pendidikan"
                onAdd={() =>
                  eduArray.append({
                    id: createId('edu'),
                    institution: '',
                    major: '',
                    startYear: '',
                    endYear: '',
                    location: '',
                    description: '',
                    gpa: '',
                  })
                }
              />
            ) : (
              eduArray.fields.map((field, index) => (
                <div
                  key={field.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3"
                >
                  <ItemCardControls
                    title={`Pendidikan #${index + 1}`}
                    index={index}
                    total={eduArray.fields.length}
                    onMoveUp={() => eduArray.move(index, index - 1)}
                    onMoveDown={() => eduArray.move(index, index + 1)}
                    onRemove={() => eduArray.remove(index)}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Nama Institusi</label>
                      <input
                        {...register(`education.${index}.institution`)}
                        placeholder="Contoh: Universitas Indonesia / SMKN 1 Jakarta"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Jurusan / Program Studi</label>
                      <input
                        {...register(`education.${index}.major`)}
                        placeholder="Contoh: S1 Teknik Informatika"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Tahun Mulai</label>
                      <input
                        {...register(`education.${index}.startYear`)}
                        placeholder="Contoh: 2021"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Tahun Selesai</label>
                      <input
                        {...register(`education.${index}.endYear`)}
                        placeholder="Contoh: 2025 atau Sekarang"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Lokasi</label>
                      <input
                        {...register(`education.${index}.location`)}
                        placeholder="Contoh: Jakarta, Indonesia"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>IPK / Nilai (Opsional)</label>
                      <input
                        {...register(`education.${index}.gpa`)}
                        placeholder="Contoh: 3.85 / 4.00"
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Deskripsi Pendidikan</label>
                    <textarea
                      rows={2}
                      {...register(`education.${index}.description`)}
                      placeholder="Fokus studi, mata kuliah relevan, atau aktivitas akademik..."
                      className={inputClass}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'work' && (
          <div className="space-y-4">
            <SectionBanner
              title="Pengalaman Kerja"
              subtitle="Cantumkan riwayat kerja penuh waktu, paruh waktu, magang, atau freelance. Jika belum punya, bagian ini otomatis disembunyikan."
              onAdd={() =>
                workArray.append({
                  id: createId('work'),
                  company: '',
                  position: '',
                  period: '',
                  location: '',
                  description: '',
                  achievements: [],
                })
              }
              addLabel="Tambah Pengalaman"
            />
            {workArray.fields.length === 0 ? (
              <EmptySectionState
                label="Belum ada pengalaman kerja"
                buttonLabel="Tambah Pengalaman Kerja"
                onAdd={() =>
                  workArray.append({
                    id: createId('work'),
                    company: '',
                    position: '',
                    period: '',
                    location: '',
                    description: '',
                    achievements: [],
                  })
                }
              />
            ) : (
              workArray.fields.map((field, index) => (
                <div
                  key={field.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3"
                >
                  <ItemCardControls
                    title={`Pengalaman #${index + 1}`}
                    index={index}
                    total={workArray.fields.length}
                    onMoveUp={() => workArray.move(index, index - 1)}
                    onMoveDown={() => workArray.move(index, index + 1)}
                    onRemove={() => workArray.remove(index)}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Nama Perusahaan / Organisasi</label>
                      <input
                        {...register(`workExperience.${index}.company`)}
                        placeholder="Contoh: PT Teknologi Nusantara"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Posisi / Jabatan</label>
                      <input
                        {...register(`workExperience.${index}.position`)}
                        placeholder="Contoh: Frontend Developer Intern"
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Periode Bekerja</label>
                      <input
                        {...register(`workExperience.${index}.period`)}
                        placeholder="Contoh: Jan 2024 – Jun 2024"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Lokasi Kerja (Opsional)</label>
                      <input
                        {...register(`workExperience.${index}.location`)}
                        placeholder="Contoh: Jakarta Selatan"
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Deskripsi Tanggung Jawab</label>
                    <textarea
                      rows={3}
                      {...register(`workExperience.${index}.description`)}
                      placeholder="Jelaskan tanggung jawab utama (gunakan **teks** untuk menebalkan angka atau kata kunci)..."
                      className={inputClass}
                    />
                  </div>
                  <WorkAchievementsEditor control={control} workIndex={index} />
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'organizations' && (
          <div className="space-y-4">
            <SectionBanner
              title="Organisasi & Kepemimpinan"
              subtitle="OSIS, KIR, Himpunan Mahasiswa, UKM, komunitas, atau kepanitiaan."
              onAdd={() =>
                orgArray.append({
                  id: createId('org'),
                  organization: '',
                  role: '',
                  period: '',
                  description: '',
                })
              }
              addLabel="Tambah Organisasi"
            />
            {orgArray.fields.length === 0 ? (
              <EmptySectionState
                label="Belum ada pengalaman organisasi"
                buttonLabel="Tambah Organisasi"
                onAdd={() =>
                  orgArray.append({
                    id: createId('org'),
                    organization: '',
                    role: '',
                    period: '',
                    description: '',
                  })
                }
              />
            ) : (
              orgArray.fields.map((field, index) => (
                <div
                  key={field.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3"
                >
                  <ItemCardControls
                    title={`Organisasi #${index + 1}`}
                    index={index}
                    total={orgArray.fields.length}
                    onMoveUp={() => orgArray.move(index, index - 1)}
                    onMoveDown={() => orgArray.move(index, index + 1)}
                    onRemove={() => orgArray.remove(index)}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Nama Organisasi</label>
                      <input
                        {...register(`organizations.${index}.organization`)}
                        placeholder="Contoh: KIR EROBO / HMIF"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Jabatan</label>
                      <input
                        {...register(`organizations.${index}.role`)}
                        placeholder="Contoh: Sekretaris / Ketua Divisi"
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Periode</label>
                    <input
                      {...register(`organizations.${index}.period`)}
                      placeholder="Contoh: 2024 – 2025"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Deskripsi Kontribusi & Tanggung Jawab</label>
                    <textarea
                      rows={2}
                      {...register(`organizations.${index}.description`)}
                      placeholder="Jelaskan kontribusi nyata Anda selama menjabat..."
                      className={inputClass}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="space-y-4">
            <SectionBanner
              title="Proyek & Portofolio"
              subtitle="Proyek aplikasi, sistem IoT/robotik, riset, desain UI/UX, atau produk personal."
              onAdd={() =>
                projArray.append({
                  id: createId('proj'),
                  name: '',
                  description: '',
                  technologies: [],
                  role: '',
                  outcome: '',
                  link: '',
                })
              }
              addLabel="Tambah Proyek"
            />
            {projArray.fields.length === 0 ? (
              <EmptySectionState
                label="Belum ada proyek"
                buttonLabel="Tambah Proyek"
                onAdd={() =>
                  projArray.append({
                    id: createId('proj'),
                    name: '',
                    description: '',
                    technologies: [],
                    role: '',
                    outcome: '',
                    link: '',
                  })
                }
              />
            ) : (
              projArray.fields.map((field, index) => (
                <div
                  key={field.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3"
                >
                  <ItemCardControls
                    title={`Proyek #${index + 1}`}
                    index={index}
                    total={projArray.fields.length}
                    onMoveUp={() => projArray.move(index, index - 1)}
                    onMoveDown={() => projArray.move(index, index + 1)}
                    onRemove={() => projArray.remove(index)}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Nama Proyek</label>
                      <input
                        {...register(`projects.${index}.name`)}
                        placeholder="Contoh: Sistem Monitoring Kualitas Air IoT"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Peran dalam Proyek</label>
                      <input
                        {...register(`projects.${index}.role`)}
                        placeholder="Contoh: Lead Hardware & Software Engineer"
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Deskripsi Proyek</label>
                    <textarea
                      rows={2}
                      {...register(`projects.${index}.description`)}
                      placeholder="Ringkasan masalah yang diselesaikan dan cara kerja proyek..."
                      className={inputClass}
                    />
                  </div>
                  <Controller
                    control={control}
                    name={`projects.${index}.technologies`}
                    render={({ field: techField }) => (
                      <TagInput
                        label="Teknologi yang Digunakan"
                        values={techField.value ?? []}
                        onChange={techField.onChange}
                        placeholder="Ketik teknologi (misal: ESP32, React, MQTT) lalu Enter"
                      />
                    )}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Hasil atau Pencapaian</label>
                      <input
                        {...register(`projects.${index}.outcome`)}
                        placeholder="Contoh: Memenangkan Juara 1 kompetisi nasional"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Link Proyek (Opsional)</label>
                      <input
                        {...register(`projects.${index}.link`)}
                        placeholder="Contoh: github.com/username/project"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'skills' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Keahlian & Kompetensi (Skills)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Ketik skill lalu tekan Enter atau tanda koma (,). Sub-kategori yang kosong tidak akan ditampilkan di CV.
              </p>
            </div>

            <Controller
              control={control}
              name="skills.hardSkills"
              render={({ field }) => (
                <TagInput
                  label="Hard Skills"
                  values={field.value ?? []}
                  onChange={field.onChange}
                  placeholder="Misal: IoT Development, Embedded Systems, UI/UX Design"
                />
              )}
            />
            <Controller
              control={control}
              name="skills.softSkills"
              render={({ field }) => (
                <TagInput
                  label="Soft Skills"
                  values={field.value ?? []}
                  onChange={field.onChange}
                  placeholder="Misal: Kepemimpinan, Komunikasi, Problem Solving"
                />
              )}
            />
            <Controller
              control={control}
              name="skills.programmingLanguages"
              render={({ field }) => (
                <TagInput
                  label="Programming Languages"
                  values={field.value ?? []}
                  onChange={field.onChange}
                  placeholder="Misal: C++, TypeScript, JavaScript, Python"
                />
              )}
            />
            <Controller
              control={control}
              name="skills.tools"
              render={({ field }) => (
                <TagInput
                  label="Tools & Technologies"
                  values={field.value ?? []}
                  onChange={field.onChange}
                  placeholder="Misal: React, ESP32, MQTT, Supabase, Docker, Git"
                />
              )}
            />
            <Controller
              control={control}
              name="skills.languages"
              render={({ field }) => (
                <TagInput
                  label="Languages / Kemampuan Bahasa"
                  values={field.value ?? []}
                  onChange={field.onChange}
                  placeholder="Misal: Bahasa Indonesia (Native), English (Fluent)"
                />
              )}
            />
          </div>
        )}

        {activeTab === 'achievements' && (
          <div className="space-y-4">
            <SectionBanner
              title="Prestasi & Sertifikasi"
              subtitle="Juara lomba, finalis kompetisi, beasiswa, atau sertifikasi profesional."
              onAdd={() =>
                achArray.append({
                  id: createId('ach'),
                  title: '',
                  issuer: '',
                  year: '',
                  description: '',
                  link: '',
                })
              }
              addLabel="Tambah Prestasi"
            />
            {achArray.fields.length === 0 ? (
              <EmptySectionState
                label="Belum ada prestasi atau sertifikasi"
                buttonLabel="Tambah Prestasi / Sertifikat"
                onAdd={() =>
                  achArray.append({
                    id: createId('ach'),
                    title: '',
                    issuer: '',
                    year: '',
                    description: '',
                    link: '',
                  })
                }
              />
            ) : (
              achArray.fields.map((field, index) => (
                <div
                  key={field.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3"
                >
                  <ItemCardControls
                    title={`Prestasi / Sertifikat #${index + 1}`}
                    index={index}
                    total={achArray.fields.length}
                    onMoveUp={() => achArray.move(index, index - 1)}
                    onMoveDown={() => achArray.move(index, index + 1)}
                    onRemove={() => achArray.remove(index)}
                  />
                  <div>
                    <label className={labelClass}>Nama Penghargaan atau Sertifikat</label>
                    <input
                      {...register(`achievements.${index}.title`)}
                      placeholder="Contoh: Juara 1 iTechnoCup / AWS Certified Cloud Practitioner"
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Penyelenggara</label>
                      <input
                        {...register(`achievements.${index}.issuer`)}
                        placeholder="Contoh: Politeknik Negeri Jakarta"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Tahun</label>
                      <input
                        {...register(`achievements.${index}.year`)}
                        placeholder="Contoh: 2025"
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Deskripsi Singkat (Opsional)</label>
                    <textarea
                      rows={2}
                      {...register(`achievements.${index}.description`)}
                      placeholder="Detail singkat pencapaian atau cakupan sertifikasi..."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Link Bukti / Sertifikat (Opsional)</label>
                    <input
                      {...register(`achievements.${index}.link`)}
                      placeholder="Contoh: https://drive.google.com/file/d/..."
                      className={inputClass}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'additional' && (
          <div className="space-y-4">
            <SectionBanner
              title="Pengalaman Tambahan"
              subtitle="Volunteer, pelatihan, seminar, kursus, atau aktivitas profesional lainnya."
              onAdd={() =>
                addArray.append({
                  id: createId('add'),
                  category: 'Volunteer',
                  title: '',
                  organizer: '',
                  period: '',
                  description: '',
                })
              }
              addLabel="Tambah Aktivitas"
            />
            {addArray.fields.length === 0 ? (
              <EmptySectionState
                label="Belum ada pengalaman tambahan"
                buttonLabel="Tambah Pengalaman Tambahan"
                onAdd={() =>
                  addArray.append({
                    id: createId('add'),
                    category: 'Volunteer',
                    title: '',
                    organizer: '',
                    period: '',
                    description: '',
                  })
                }
              />
            ) : (
              addArray.fields.map((field, index) => (
                <div
                  key={field.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3"
                >
                  <ItemCardControls
                    title={`Aktivitas #${index + 1}`}
                    index={index}
                    total={addArray.fields.length}
                    onMoveUp={() => addArray.move(index, index - 1)}
                    onMoveDown={() => addArray.move(index, index + 1)}
                    onRemove={() => addArray.remove(index)}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Kategori</label>
                      <select
                        {...register(`additionalExperience.${index}.category`)}
                        className={inputClass}
                      >
                        <option value="Volunteer">Volunteer</option>
                        <option value="Pelatihan">Pelatihan</option>
                        <option value="Seminar">Seminar</option>
                        <option value="Kursus">Kursus</option>
                        <option value="Aktivitas Profesional">Aktivitas Profesional</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>Periode / Tahun</label>
                      <input
                        {...register(`additionalExperience.${index}.period`)}
                        placeholder="Contoh: 2024"
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Nama Kegiatan / Program</label>
                      <input
                        {...register(`additionalExperience.${index}.title`)}
                        placeholder="Contoh: Bootcamp Full-Stack Web Development"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Penyelenggara</label>
                      <input
                        {...register(`additionalExperience.${index}.organizer`)}
                        placeholder="Contoh: Dicoding / Komunitas Lokal"
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Tautan Referensi (Opsional)</label>
                    <input
                      {...register(`additionalExperience.${index}.link`)}
                      placeholder="https://..."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Deskripsi Singkat</label>
                    <textarea
                      rows={2}
                      {...register(`additionalExperience.${index}.description`)}
                      placeholder="Peran atau materi utama yang dipelajari..."
                      className={inputClass}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'design' && (
          <DesignSettingsPanel settings={settings} onChange={onSettingsChange} />
        )}
      </div>
    </div>
  );
};

function PersonalInfoTab({
  register,
  errors,
  currentPhoto,
  showPhoto,
  photoError,
  onPhotoUpload,
  onRemovePhoto,
  onToggleShowPhoto,
}: {
  register: UseFormRegister<CVData>;
  errors: ReturnType<typeof useForm<CVData>>['formState']['errors'];
  currentPhoto: string;
  showPhoto: boolean;
  photoError: string | null;
  onPhotoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemovePhoto: () => void;
  onToggleShowPhoto: (val: boolean) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Informasi Pribadi</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Isi informasi kontak yang ingin ditampilkan pada header CV Anda. Foto bersifat opsional.
          </p>
        </div>

        {/* Optional Photo Control */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {currentPhoto ? (
                <img
                  src={currentPhoto}
                  alt="Preview foto profil"
                  className="h-14 w-14 rounded-xl object-cover ring-2 ring-indigo-200"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-slate-400">
                  <Camera className="h-5 w-5" />
                </div>
              )}
              <div>
                <div className="text-xs font-bold text-slate-800">
                  Foto Profil (Opsional)
                </div>
                <div className="text-[11px] text-slate-500">
                  Gunakan foto formal beresolusi baik atau biarkan tanpa foto.
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-100">
                <Camera className="h-3.5 w-3.5 text-indigo-700" />
                <span>{currentPhoto ? 'Ganti Foto' : 'Unggah Foto'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={onPhotoUpload}
                  className="hidden"
                />
              </label>

              {currentPhoto && (
                <button
                  type="button"
                  onClick={onRemovePhoto}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </button>
              )}
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-200/80 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700">
              Tampilkan slot foto pada template CV
            </span>
            <button
              type="button"
              onClick={() => onToggleShowPhoto(!showPhoto)}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors ${
                showPhoto ? 'bg-indigo-700' : 'bg-slate-300'
              }`}
              role="switch"
              aria-checked={showPhoto}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                  showPhoto ? 'translate-x-4.5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
          {photoError && (
            <p className="mt-2 text-xs font-medium text-rose-600">{photoError}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="personal-fullName" className={labelClass}>
              Nama Lengkap
            </label>
            <input
              id="personal-fullName"
              {...register('personalInfo.fullName')}
              placeholder="Contoh: Raykenzie Nazaru"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="personal-jobTitle" className={labelClass}>
              Jabatan atau Profesi
            </label>
            <input
              id="personal-jobTitle"
              {...register('personalInfo.jobTitle')}
              placeholder="Contoh: IoT & Embedded Systems Engineer"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="personal-summary" className={labelClass}>
            Deskripsi Singkat / Professional Summary
          </label>
          <textarea
            id="personal-summary"
            rows={4}
            {...register('personalInfo.summary')}
            placeholder="Ringkas latar belakang, bidang keahlian utama, dan tujuan profesional Anda dalam 2–4 kalimat..."
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="personal-email" className={labelClass}>
              Email
            </label>
            <input
              id="personal-email"
              type="email"
              {...register('personalInfo.email')}
              placeholder="nama@email.com"
              className={inputClass}
            />
            {errors.personalInfo?.email && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.personalInfo.email.message}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="personal-phone" className={labelClass}>
              Nomor Telepon
            </label>
            <input
              id="personal-phone"
              {...register('personalInfo.phone')}
              placeholder="+62 812-3456-7890"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="personal-location" className={labelClass}>
              Lokasi atau Domisili
            </label>
            <input
              id="personal-location"
              {...register('personalInfo.location')}
              placeholder="Jakarta, Indonesia"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="personal-linkedin" className={labelClass}>
              LinkedIn
            </label>
            <input
              id="personal-linkedin"
              {...register('personalInfo.linkedin')}
              placeholder="linkedin.com/in/username"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="personal-github" className={labelClass}>
              GitHub
            </label>
            <input
              id="personal-github"
              {...register('personalInfo.github')}
              placeholder="github.com/username"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="personal-website" className={labelClass}>
              Portfolio / Personal Website
            </label>
            <input
              id="personal-website"
              {...register('personalInfo.website')}
              placeholder="portfolio.dev"
              className={inputClass}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionBanner({
  title,
  subtitle,
  onAdd,
  addLabel,
}: {
  title: string;
  subtitle: string;
  onAdd: () => void;
  addLabel: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
      </div>
      <button
        type="button"
        onClick={onAdd}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-900 px-3 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-800 transition-colors"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>{addLabel}</span>
      </button>
    </div>
  );
}

function EmptySectionState({
  label,
  buttonLabel,
  onAdd,
}: {
  label: string;
  buttonLabel: string;
  onAdd: () => void;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <p className="mt-1 text-xs text-slate-400">
        Bagian kosong tidak akan dimunculkan pada hasil CV Anda.
      </p>
      <button
        type="button"
        onClick={onAdd}
        className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-900 ring-1 ring-indigo-200 hover:bg-indigo-100"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>{buttonLabel}</span>
      </button>
    </div>
  );
}
