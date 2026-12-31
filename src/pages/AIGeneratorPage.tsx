import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Camera,
  CheckCircle2,
  Eraser,
  FileCheck2,
  Info,
  Loader2,
  PenLine,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { A4DocumentRenderer } from '../components/cv/A4DocumentRenderer';
import {
  AI_EXAMPLE_PROMPTS,
  SECTION_LABELS,
  TEMPLATES_META,
} from '../data/presets';
import type {
  AIGenerateResponse,
  CVData,
  CVSettings,
  TemplateId,
} from '../types/cv';

interface AIGeneratorPageProps {
  promptDraft: string;
  onPromptDraftChange: (text: string) => void;
  settings: CVSettings;
  onSettingsChange: (next: CVSettings) => void;
  onApplyGeneratedCV: (cvData: CVData, nextSettings: CVSettings, goToBuilder: boolean) => void;
}

const PROMPT_CHECKLIST = [
  'Nama lengkap, domisili, dan kontak (email / telepon / LinkedIn / GitHub)',
  'Pendidikan (nama sekolah/kampus, jurusan, tahun, IPK jika ada)',
  'Pengalaman kerja atau magang (jika sudah ada)',
  'Pengalaman organisasi & peran kepemimpinan',
  'Proyek yang pernah dibuat (teknologi, peran, dan hasil)',
  'Keahlian teknis, tools, bahasa pemrograman, & kemampuan bahasa',
  'Prestasi lomba, penghargaan, atau sertifikasi',
];

export const AIGeneratorPage: React.FC<AIGeneratorPageProps> = ({
  promptDraft,
  onPromptDraftChange,
  settings,
  onSettingsChange,
  onApplyGeneratedCV,
}) => {
  const [consentChecked, setConsentChecked] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isKeyMissingError, setIsKeyMissingError] = useState(false);
  const [result, setResult] = useState<AIGenerateResponse | null>(null);
  const [selectedExampleId, setSelectedExampleId] = useState<string>(
    AI_EXAMPLE_PROMPTS[0].id
  );

  const runGeneration = async (useOfflineDemo = false) => {
    setErrorMsg(null);
    setIsKeyMissingError(false);

    if (promptDraft.trim().length < 20) {
      setErrorMsg(
        'Ceritakan informasi diri Anda minimal 20 karakter agar AI dapat menyusun CV dengan akurat.'
      );
      return;
    }

    if (!consentChecked) {
      setErrorMsg(
        'Silakan centang persetujuan terlebih dahulu agar sistem diizinkan memproses teks prompt Anda.'
      );
      return;
    }

    setLoading(true);
    setLoadingStage(
      useOfflineDemo
        ? 'Memproses teks dengan Smart Parser lokal...'
        : 'Mengirim prompt secara aman ke backend AI...'
    );

    const timer = setTimeout(() => {
      setLoadingStage('Mendeteksi bagian CV, menyusun ringkasan, dan memvalidasi skema...');
    }, 900);

    try {
      const res = await fetch('/api/generate-cv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptDraft,
          consentAccepted: true,
          targetLanguage: settings.language,
          useOfflineDemo,
        }),
      });

      const rawBody = await res.text();
      let payload: Record<string, unknown> = {};
      try {
        payload = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : {};
      } catch {
        throw new Error(
          `Server mengembalikan respons tidak valid (HTTP ${res.status}). Silakan coba lagi atau gunakan Smart Parser Lokal.`
        );
      }

      if (!res.ok) {
        if (payload.code === 'AI_KEY_MISSING') {
          setIsKeyMissingError(true);
        }
        throw new Error(
          typeof payload.error === 'string'
            ? payload.error
            : 'Gagal memproses data CV dengan AI.'
        );
      }

      setResult(payload as unknown as AIGenerateResponse);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat menghubungi layanan AI backend.'
      );
    } finally {
      clearTimeout(timer);
      setLoading(false);
      setLoadingStage('');
    }
  };

  const handleLoadExample = (id?: string) => {
    const targetId = id ?? selectedExampleId;
    const found =
      AI_EXAMPLE_PROMPTS.find((p) => p.id === targetId) ?? AI_EXAMPLE_PROMPTS[0];
    onPromptDraftChange(found.prompt);
    setSelectedExampleId(found.id);
    setErrorMsg(null);
    setIsKeyMissingError(false);
  };

  const handleTemplateSelect = (templateId: TemplateId) => {
    const meta = TEMPLATES_META.find((t) => t.id === templateId);
    onSettingsChange({
      ...settings,
      templateId,
      accentColor: meta?.defaultAccent ?? settings.accentColor,
      fontFamily: meta?.defaultFont ?? settings.fontFamily,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-indigo-200">
          <Sparkles className="h-3.5 w-3.5" />
          <span>AI Auto CV Generator</span>
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Ceritakan Diri Anda dalam Satu Prompt, Biarkan AI Menyusun CV-nya
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600">
          Masukkan latar belakang pendidikan, proyek, organisasi, keterampilan, dan prestasi
          Anda secara natural. AI akan mengelompokkan informasi secara cerdas tanpa
          mengarang pengalaman palsu.
        </p>
      </div>

      {/* Input + Prompt Assistant Grid */}
      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Textarea Area */}
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="ai-prompt-input"
                className="text-sm font-bold text-slate-900"
              >
                Ceritakan Profil, Pengalaman, Proyek &amp; Keahlian Anda
              </label>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleLoadExample()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-900 hover:bg-indigo-100"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Example Prompt
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onPromptDraftChange('');
                    setErrorMsg(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  Clear Input
                </button>
              </div>
            </div>

            <textarea
              id="ai-prompt-input"
              rows={11}
              value={promptDraft}
              onChange={(e) => onPromptDraftChange(e.target.value)}
              placeholder={`Contoh:\nSaya bernama Raykenzie Nazaru, siswa kelas XII jurusan Sistem Informatika Jaringan dan Aplikasi di SMKN 1 Jakarta...\n\nCeritakan pendidikan, proyek, organisasi, pengalaman kerja (jika ada), keahlian, dan prestasi Anda.`}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
              <span>{promptDraft.trim().length} karakter</span>
              <div className="flex items-center gap-2">
                <span>Bahasa output CV:</span>
                <select
                  value={settings.language}
                  onChange={(e) =>
                    onSettingsChange({
                      ...settings,
                      language: e.target.value as 'id' | 'en',
                    })
                  }
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800"
                >
                  <option value="id">Bahasa Indonesia</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>

            {/* Privacy Consent */}
            <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-800 focus:ring-indigo-600"
              />
              <span className="text-xs leading-relaxed text-slate-600">
                <strong className="text-slate-800">Persetujuan Privasi:</strong> Saya
                menyetujui teks di atas diproses melalui backend AI CVForge untuk menyusun
                struktur CV. API Key tersimpan aman di server, dan data formulir lokal Anda
                tidak dikirim tanpa persetujuan.
              </span>
            </label>

            {/* Error Alert + Offline Demo Fallback Option */}
            {errorMsg && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950 space-y-2.5">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-semibold">{errorMsg}</p>
                    {isKeyMissingError && (
                      <p className="text-amber-800 leading-relaxed">
                        Untuk memakai Groq, Gemini, atau OpenAI API sungguhan, salin{' '}
                        <code className="rounded bg-amber-100 px-1 py-0.5">.env.example</code>{' '}
                        menjadi <code className="rounded bg-amber-100 px-1 py-0.5">.env</code>{' '}
                        lalu isi <code className="rounded bg-amber-100 px-1 py-0.5">GROQ_API_KEY</code>,{' '}
                        <code className="rounded bg-amber-100 px-1 py-0.5">GEMINI_API_KEY</code>, atau{' '}
                        <code className="rounded bg-amber-100 px-1 py-0.5">OPENAI_API_KEY</code>{' '}
                        dan restart server.
                      </p>
                    )}
                  </div>
                </div>
                <div className="pt-1">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => runGeneration(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-800 disabled:opacity-60"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    <span>Proses dengan Smart Parser Lokal (Mode Demo)</span>
                  </button>
                </div>
              </div>
            )}

            {/* Submit Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={loading}
                onClick={() => runGeneration(false)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-900 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-800 disabled:opacity-60 transition-all"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Memproses CV...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Generate My CV</span>
                  </>
                )}
              </button>

              {loading && (
                <span className="text-xs font-medium text-indigo-800 animate-pulse">
                  {loadingStage}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Prompt Assistant Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 text-indigo-700" />
              <h2 className="text-sm font-bold text-slate-900">
                Panduan Prompt Assistant
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Agar hasil AI rapi dan lengkap, sertakan poin-poin berikut dalam cerita Anda:
            </p>
            <ul className="space-y-2">
              {PROMPT_CHECKLIST.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs text-slate-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="border-t border-slate-200 pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                Coba Contoh Prompt Siap Pakai
              </h3>
              <div className="space-y-2">
                {AI_EXAMPLE_PROMPTS.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => handleLoadExample(ex.id)}
                    className={`w-full rounded-xl border p-3 text-left transition-all ${
                      selectedExampleId === ex.id
                        ? 'border-indigo-300 bg-indigo-50/70'
                        : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-900">{ex.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{ex.persona}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Processing Result: Validation + Template Selector + Live Preview */}
      {result && (
        <section className="mt-10 rounded-2xl border border-indigo-200 bg-white p-5 sm:p-7 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                  <FileCheck2 className="h-3.5 w-3.5" />
                  CV Terstruktur Berhasil Disusun
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                  Engine: {result.providerUsed}
                </span>
              </div>
              <h2 className="mt-2 text-xl font-bold text-slate-900">
                Tinjau Validasi &amp; Preview Sebelum Mengedit atau Mengunduh
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onApplyGeneratedCV(result.cvData, settings, true)}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-800 transition-colors"
              >
                <PenLine className="h-4 w-4" />
                <span>Edit &amp; Lengkapi di CV Builder</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Validation & Section Detection Report */}
            <div className="lg:col-span-5 space-y-5">
              {/* Validation Status Badges */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-indigo-700" />
                  Hasil Pemeriksaan Kelengkapan AI
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Nama', ok: result.validation.hasName },
                    { label: 'Pendidikan', ok: result.validation.hasEducation },
                    { label: 'Kontak', ok: result.validation.hasContact },
                  ].map((check) => (
                    <div
                      key={check.label}
                      className={`rounded-lg border px-2.5 py-2 text-center text-xs font-semibold ${
                        check.ok
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-amber-200 bg-amber-50 text-amber-800'
                      }`}
                    >
                      {check.ok ? '✓ ' : '! '}
                      {check.label}
                    </div>
                  ))}
                </div>

                {result.validation.missingFields.length > 0 && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50/90 p-3 text-xs text-amber-950">
                    <div className="font-bold mb-1">
                      Informasi Penting yang Belum Tersedia (Tidak Dikarang):
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {result.validation.missingFields.map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.validation.conflicts.length > 0 && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
                    <div className="font-bold mb-1">Potensi Data Bertentangan:</div>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {result.validation.conflicts.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.validation.ambiguities.length > 0 && (
                  <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700">
                    <div className="font-bold text-slate-900 mb-1">
                      Perlu Klarifikasi (Opsional):
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {result.validation.ambiguities.map((a, idx) => (
                        <li key={idx}>{a}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.validation.suggestions.length > 0 && (
                  <div className="rounded-lg border border-indigo-100 bg-indigo-50/60 p-3 text-xs text-indigo-950">
                    <div className="font-bold mb-1">Saran Peningkatan CV:</div>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {result.validation.suggestions.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Detected Sections */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
                <h3 className="text-sm font-bold text-slate-900">
                  Bagian CV yang Terdeteksi Otomatis
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {result.detectedSections.map((sec) => (
                    <span
                      key={sec}
                      className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-indigo-200"
                    >
                      {SECTION_LABELS[sec].formTitle}
                    </span>
                  ))}
                </div>
                {result.cvData.workExperience.length === 0 && (
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Catatan: Pengalaman kerja tidak disebutkan dalam teks, sehingga tetap
                    dikosongkan &amp; disembunyikan tanpa membuat data palsu.
                  </p>
                )}
              </div>

              {/* Quick Template & Photo Switcher */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Pilih Template &amp; Variasi Foto
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {TEMPLATES_META.map((tpl) => {
                    const active = settings.templateId === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => handleTemplateSelect(tpl.id)}
                        className={`rounded-lg border px-2.5 py-2 text-left text-xs font-semibold transition-all ${
                          active
                            ? 'border-indigo-700 bg-indigo-50 text-indigo-950 ring-1 ring-indigo-300'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {tpl.name}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    <Camera className="h-3.5 w-3.5 text-indigo-700" />
                    Variasi Foto
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSettingsChange({ ...settings, showPhoto: true })}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                        settings.showPhoto
                          ? 'bg-indigo-900 text-white border-indigo-900'
                          : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      With Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => onSettingsChange({ ...settings, showPhoto: false })}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                        !settings.showPhoto
                          ? 'bg-indigo-900 text-white border-indigo-900'
                          : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      Without Photo
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Live A4 Preview of AI Generated CV */}
            <div className="lg:col-span-7 flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-100/90 p-5 overflow-x-auto">
              <div className="mb-3 flex w-full items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  Preview Langsung Hasil AI (Ukuran A4)
                </span>
                <button
                  type="button"
                  onClick={() => onApplyGeneratedCV(result.cvData, settings, false)}
                  className="text-xs font-semibold text-indigo-800 hover:underline"
                >
                  Simpan &amp; Lanjut ke Halaman Ekspor →
                </button>
              </div>
              <A4DocumentRenderer
                data={result.cvData}
                settings={settings}
                scale={0.62}
                showPageLabels
              />
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
