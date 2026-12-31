import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  Camera,
  Eye,
  EyeOff,
  Languages,
  Palette,
  RotateCcw,
  Type,
} from 'lucide-react';
import {
  ACCENT_COLOR_PRESETS,
  DEFAULT_CV_SETTINGS,
  FONT_OPTIONS,
  SECTION_LABELS,
  TEMPLATES_META,
} from '../../data/presets';
import type {
  CVSectionKey,
  CVSettings,
  FontFamilyId,
  FontSizeScale,
  SectionSpacing,
} from '../../types/cv';
import { moveArrayItem } from '../../utils/cvHelpers';

interface DesignSettingsPanelProps {
  settings: CVSettings;
  onChange: (next: CVSettings) => void;
}

export const DesignSettingsPanel: React.FC<DesignSettingsPanelProps> = ({
  settings,
  onChange,
}) => {
  const update = <K extends keyof CVSettings>(key: K, value: CVSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  const toggleSectionVisibility = (section: CVSectionKey) => {
    const isDisabled = settings.disabledSections.includes(section);
    const nextDisabled = isDisabled
      ? settings.disabledSections.filter((s) => s !== section)
      : [...settings.disabledSections, section];
    update('disabledSections', nextDisabled);
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const nextOrder = moveArrayItem(settings.sectionOrder, index, index + direction);
    update('sectionOrder', nextOrder);
  };

  return (
    <div className="space-y-6">
      {/* 1. Template Switcher */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-900">Pilih Template CV</h3>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...DEFAULT_CV_SETTINGS,
                showPhoto: settings.showPhoto,
              })
            }
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Desain
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {TEMPLATES_META.map((tpl) => {
            const active = settings.templateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...settings,
                    templateId: tpl.id,
                    accentColor: tpl.defaultAccent,
                    fontFamily: tpl.defaultFont,
                  })
                }
                className={`rounded-xl border p-3 text-left transition-all ${
                  active
                    ? 'border-indigo-700 bg-indigo-50/70 ring-2 ring-indigo-200'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">{tpl.name}</span>
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                    {tpl.category}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500 line-clamp-2">
                  {tpl.tagline}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Photo Toggle & Language */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 mb-2.5">
            <Camera className="h-4 w-4 text-indigo-700" />
            <span>Variasi Foto Profil</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => update('showPhoto', true)}
              className={`rounded-lg py-2 px-3 text-xs font-semibold border transition-all ${
                settings.showPhoto
                  ? 'bg-indigo-900 text-white border-indigo-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              With Photo
            </button>
            <button
              type="button"
              onClick={() => update('showPhoto', false)}
              className={`rounded-lg py-2 px-3 text-xs font-semibold border transition-all ${
                !settings.showPhoto
                  ? 'bg-indigo-900 text-white border-indigo-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Without Photo
            </button>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Foto opsional. Mengubah opsi ini menyesuaikan layout tanpa merusak struktur.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 mb-2.5">
            <Languages className="h-4 w-4 text-indigo-700" />
            <span>Bahasa Judul Bagian CV</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => update('language', 'id')}
              className={`rounded-lg py-2 px-3 text-xs font-semibold border transition-all ${
                settings.language === 'id'
                  ? 'bg-indigo-900 text-white border-indigo-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Indonesia
            </button>
            <button
              type="button"
              onClick={() => update('language', 'en')}
              className={`rounded-lg py-2 px-3 text-xs font-semibold border transition-all ${
                settings.language === 'en'
                  ? 'bg-indigo-900 text-white border-indigo-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              English
            </button>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Mengubah label header bagian pada template CV Anda.
          </p>
        </div>
      </div>

      {/* 3. Accent Color */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3">
          <Palette className="h-4 w-4 text-indigo-700" />
          <span>Warna Aksen</span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {ACCENT_COLOR_PRESETS.map((preset) => {
            const active =
              settings.accentColor.toLowerCase() === preset.hex.toLowerCase();
            return (
              <button
                key={preset.hex}
                type="button"
                onClick={() => update('accentColor', preset.hex)}
                title={preset.name}
                className={`group flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <span
                  className="h-3.5 w-3.5 rounded-full border border-white/40"
                  style={{ backgroundColor: preset.hex }}
                />
                <span>{preset.name}</span>
              </button>
            );
          })}

          <label className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 cursor-pointer hover:border-slate-300">
            <input
              type="color"
              value={settings.accentColor}
              onChange={(e) => update('accentColor', e.target.value)}
              className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0"
            />
            <span>Kustom ({settings.accentColor})</span>
          </label>
        </div>
      </div>

      {/* 4. Typography & Spacing */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Type className="h-4 w-4 text-indigo-700" />
          <span>Tipografi & Jarak Antarbagian</span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Jenis Font
          </label>
          <select
            value={settings.fontFamily}
            onChange={(e) => update('fontFamily', e.target.value as FontFamilyId)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            {Object.entries(FONT_OPTIONS).map(([id, opt]) => (
              <option key={id} value={id}>
                {opt.label} — {opt.category}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Ukuran Font
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'compact', label: 'Kecil' },
                  { id: 'standard', label: 'Standar' },
                  { id: 'large', label: 'Besar' },
                ] as Array<{ id: FontSizeScale; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => update('fontSize', opt.id)}
                  className={`rounded-lg py-1.5 text-xs font-semibold border transition-colors ${
                    settings.fontSize === opt.id
                      ? 'bg-indigo-900 text-white border-indigo-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Jarak Antarbagian
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'tight', label: 'Rapat' },
                  { id: 'normal', label: 'Normal' },
                  { id: 'relaxed', label: 'Lega' },
                ] as Array<{ id: SectionSpacing; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => update('sectionSpacing', opt.id)}
                  className={`rounded-lg py-1.5 text-xs font-semibold border transition-colors ${
                    settings.sectionSpacing === opt.id
                      ? 'bg-indigo-900 text-white border-indigo-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 5. Section Reorder & Visibility */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="mb-3">
          <h3 className="text-sm font-bold text-slate-900">
            Urutan & Tampilan Bagian CV
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Atur urutan bagian CV atau sembunyikan bagian tertentu sementara tanpa menghapus data. Bagian yang kosong otomatis disembunyikan.
          </p>
        </div>

        <div className="space-y-2">
          {settings.sectionOrder.map((secKey, idx) => {
            const disabled = settings.disabledSections.includes(secKey);
            const meta = SECTION_LABELS[secKey];
            return (
              <div
                key={secKey}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-colors ${
                  disabled
                    ? 'border-slate-200 bg-slate-50/70 opacity-65'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-800">
                    {meta.formTitle}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    title="Geser ke atas"
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === settings.sectionOrder.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    title="Geser ke bawah"
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSectionVisibility(secKey)}
                    title={disabled ? 'Tampilkan bagian ini' : 'Sembunyikan bagian ini'}
                    className={`rounded-lg p-1.5 transition-colors ${
                      disabled
                        ? 'text-slate-400 hover:bg-slate-200 hover:text-slate-700'
                        : 'text-indigo-700 hover:bg-indigo-50'
                    }`}
                  >
                    {disabled ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
