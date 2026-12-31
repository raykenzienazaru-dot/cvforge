import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  Layers,
  LayoutTemplate,
  PenLine,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { A4DocumentRenderer } from '../components/cv/A4DocumentRenderer';
import {
  DEFAULT_CV_SETTINGS,
  SAMPLE_CV_DATA,
  TEMPLATES_META,
} from '../data/presets';
import type { AppRoute, TemplateId } from '../types/cv';

interface LandingPageProps {
  onNavigate: (route: AppRoute) => void;
  onSelectTemplate: (templateId: TemplateId, withPhoto: boolean) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigate,
  onSelectTemplate,
}) => {
  const [heroWithPhoto, setHeroWithPhoto] = useState(true);
  const [showcaseWithPhoto, setShowcaseWithPhoto] = useState(true);

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-slate-50 via-white to-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3.5 py-1.5 text-xs font-semibold text-indigo-900">
                <Sparkles className="h-3.5 w-3.5 text-indigo-700" />
                <span>Otomatisasi CV Profesional & AI Auto CV Generator</span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]">
                Buat CV Profesional dalam Hitungan Menit,{' '}
                <span className="text-indigo-800">Tanpa Desain Manual</span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Cukup isi formulir terstruktur atau ceritakan latar belakang Anda dalam
                satu prompt AI. Dapatkan 8 template A4 modern termasuk format One-Page Compact,
                live preview instan, serta ekspor PDF &amp; PNG siap kirim.
              </p>

              {/* Two Primary Paths Required by Spec */}
              <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('ai-generator')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-900 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-900/15 hover:bg-indigo-800 transition-all"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Generate CV with AI</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('builder')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-xs hover:bg-slate-50 hover:border-slate-400 transition-all"
                >
                  <PenLine className="h-4 w-4 text-indigo-800" />
                  <span>Create CV Manually</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('templates')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-3.5 text-sm font-semibold text-indigo-900 hover:bg-indigo-50 transition-colors"
                >
                  <LayoutTemplate className="h-4 w-4" />
                  <span>Lihat Semua Template</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-3 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>8 Template A4 Siap Pakai</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>With / Without Photo</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Ekspor PDF &amp; PNG HD</span>
                </div>
              </div>
            </div>

            {/* Hero Live CV Preview Card */}
            <div className="lg:col-span-6 flex flex-col items-center">
              <div className="w-full max-w-[420px] rounded-2xl border border-slate-200 bg-slate-100/80 p-4 shadow-xl shadow-slate-900/5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Live Preview A4 — Modern Professional
                  </span>
                  <button
                    type="button"
                    onClick={() => setHeroWithPhoto((v) => !v)}
                    className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-900 ring-1 ring-slate-200 hover:bg-indigo-50"
                  >
                    {heroWithPhoto ? 'Mode: Dengan Foto' : 'Mode: Tanpa Foto'}
                  </button>
                </div>
                <div className="flex justify-center overflow-hidden rounded-lg">
                  <A4DocumentRenderer
                    data={SAMPLE_CV_DATA}
                    settings={{
                      ...DEFAULT_CV_SETTINGS,
                      templateId: 'modern-professional',
                      showPhoto: heroWithPhoto,
                    }}
                    scale={0.44}
                    maxPagesToShow={1}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 sm:py-20 border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-800">
              Cara Kerja CVForge
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Dua Cara Praktis Menyusun CV Berkualitas Tinggi
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Cocok untuk pelajar, mahasiswa, fresh graduate, maupun profesional berpengalaman.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                icon: <Wand2 className="h-5 w-5 text-indigo-800" />,
                title: 'Isi Form atau Prompt AI',
                desc: 'Pilih pengisian formulir bagian demi bagian secara manual atau ceritakan diri Anda dalam satu teks bebas untuk disusun otomatis oleh AI.',
              },
              {
                step: '02',
                icon: <LayoutTemplate className="h-5 w-5 text-indigo-800" />,
                title: 'Pilih Template & Variasi Foto',
                desc: 'Tersedia 8 desain berbeda termasuk One-Page Compact ATS hingga Balanced Grid & Creative Tech. Aktifkan atau nonaktifkan foto kapan saja.',
              },
              {
                step: '03',
                icon: <Layers className="h-5 w-5 text-indigo-800" />,
                title: 'Atur Tampilan di Live Preview',
                desc: 'Setiap perubahan langsung muncul di kertas A4 multi-halaman. Sesuaikan font, warna aksen, jarak, dan urutan bagian.',
              },
              {
                step: '04',
                icon: <Download className="h-5 w-5 text-indigo-800" />,
                title: 'Unduh PDF & PNG Resolusi Tinggi',
                desc: 'Ekspor CV ukuran A4 satu halaman maupun banyak halaman dalam PDF siap cetak atau gambar PNG berkualitas tinggi.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6 transition-all hover:border-indigo-200 hover:bg-white hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-100">
                    {item.icon}
                  </div>
                  <span className="text-xs font-bold text-slate-400">STEP {item.step}</span>
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="py-16 sm:py-20 border-b border-slate-200/80 bg-slate-50/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-800">
              Fitur Unggulan
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Dirancang untuk Akurasi Tata Letak &amp; Kemudahan Pengguna
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: <Sparkles className="h-5 w-5 text-indigo-800" />,
                title: 'AI Auto CV Generator Cerdas',
                desc: 'Memilah otomatis proyek, organisasi, prestasi, pendidikan, dan pengalaman kerja ke kategori yang tepat tanpa mengarang data palsu.',
              },
              {
                icon: <FileText className="h-5 w-5 text-indigo-800" />,
                title: 'Dukungan Multi-Halaman A4 Otomatis',
                desc: 'Engine paginasi mengukur tinggi tiap entri agar teks tidak pernah terpotong di batas halaman saat CV lebih dari satu halaman.',
              },
              {
                icon: <LayoutTemplate className="h-5 w-5 text-indigo-800" />,
                title: 'Bagian Kosong Otomatis Tersembunyi',
                desc: 'Seluruh 8 bagian bersifat opsional. Bagian yang tidak diisi tidak akan muncul agar CV selalu rapi dan relevan.',
              },
              {
                icon: <PenLine className="h-5 w-5 text-indigo-800" />,
                title: 'Kustomisasi Desain Menyeluruh',
                desc: 'Ubah warna aksen, jenis font, ukuran teks, jarak antarbagian, urutan seksi, hingga variasi dengan atau tanpa foto.',
              },
              {
                icon: <Download className="h-5 w-5 text-indigo-800" />,
                title: 'Ekspor 1:1 Sesuai Preview',
                desc: 'Unduh PDF ukuran A4 multi-halaman atau PNG resolusi tinggi per halaman maupun seluruh halaman sekaligus dalam ZIP.',
              },
              {
                icon: <ShieldCheck className="h-5 w-5 text-indigo-800" />,
                title: 'Privasi Terjaga & Tersimpan Otomatis',
                desc: 'Isian formulir tersimpan di LocalStorage browser Anda agar tidak hilang saat refresh dan tidak dikirim ke server tanpa persetujuan.',
              },
            ].map((feat) => (
              <div
                key={feat.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50">
                  {feat.icon}
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{feat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Template Showcase */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-800">
                Koleksi Template
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                8 Template Profesional dengan Variasi Foto &amp; Tanpa Foto
              </h2>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setShowcaseWithPhoto(true)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  showcaseWithPhoto
                    ? 'bg-indigo-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                With Photo
              </button>
              <button
                type="button"
                onClick={() => setShowcaseWithPhoto(false)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  !showcaseWithPhoto
                    ? 'bg-indigo-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Without Photo
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {TEMPLATES_META.map((tpl) => (
              <div
                key={tpl.id}
                className="group flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs transition-all hover:border-indigo-300 hover:shadow-md"
              >
                <div className="flex justify-center bg-slate-100/80 p-5 border-b border-slate-200/80">
                  <A4DocumentRenderer
                    data={SAMPLE_CV_DATA}
                    settings={{
                      ...DEFAULT_CV_SETTINGS,
                      templateId: tpl.id,
                      accentColor: tpl.defaultAccent,
                      fontFamily: tpl.defaultFont,
                      showPhoto: showcaseWithPhoto,
                    }}
                    scale={0.33}
                    maxPagesToShow={1}
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-slate-900">{tpl.name}</h3>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-900">
                        {tpl.category}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {tpl.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectTemplate(tpl.id, showcaseWithPhoto)}
                    className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-800 transition-colors"
                  >
                    <span>Use This Template</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-2xl bg-indigo-950 px-6 py-10 text-center text-white sm:px-12">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Siap Membuat CV Profesional Anda Sekarang?
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-indigo-200 sm:text-base">
              Mulai dari template siap pakai atau biarkan AI Auto CV Generator menyusun
              informasi Anda menjadi CV terstruktur secara otomatis.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('builder')}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-indigo-950 hover:bg-indigo-50 transition-colors"
              >
                <PenLine className="h-4 w-4" />
                <span>Create My CV</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('ai-generator')}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-800 px-6 py-3 text-sm font-bold text-white ring-1 ring-indigo-500 hover:bg-indigo-700 transition-colors"
              >
                <Sparkles className="h-4 w-4" />
                <span>Generate CV with AI</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
