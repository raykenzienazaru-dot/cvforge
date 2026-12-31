import React, { useState } from 'react';
import { ArrowRight, Camera, Eye, Sparkles } from 'lucide-react';
import { A4DocumentRenderer } from '../components/cv/A4DocumentRenderer';
import { FullscreenPreviewModal } from '../components/cv/FullscreenPreviewModal';
import {
  DEFAULT_CV_SETTINGS,
  SAMPLE_CV_DATA,
  TEMPLATES_META,
} from '../data/presets';
import type { TemplateId, TemplateMetadata } from '../types/cv';

interface TemplatesPageProps {
  activeTemplateId: TemplateId;
  activeWithPhoto: boolean;
  onUseTemplate: (templateId: TemplateId, withPhoto: boolean) => void;
  onGoToAI: () => void;
}

const CATEGORIES = [
  'Semua',
  'Professional',
  'ATS',
  'Executive',
  'Academic',
  'Creative & Tech',
] as const;

export const TemplatesPage: React.FC<TemplatesPageProps> = ({
  activeTemplateId,
  activeWithPhoto,
  onUseTemplate,
  onGoToAI,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [withPhoto, setWithPhoto] = useState<boolean>(activeWithPhoto);
  const [previewTpl, setPreviewTpl] = useState<TemplateMetadata | null>(null);

  const filtered =
    selectedCategory === 'Semua'
      ? TEMPLATES_META
      : TEMPLATES_META.filter((t) => t.category === selectedCategory);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between border-b border-slate-200 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-800">
            Pilihan Desain CV
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Pilih Template CV Anda
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Setiap template mendukung variasi <strong>With Photo</strong> maupun{' '}
            <strong>Without Photo</strong> dan dapat diganti kapan saja tanpa
            kehilangan data Anda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Photo Toggle */}
          <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setWithPhoto(true)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                withPhoto
                  ? 'bg-indigo-900 text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Camera className="h-3.5 w-3.5" />
              With Photo
            </button>
            <button
              type="button"
              onClick={() => setWithPhoto(false)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                !withPhoto
                  ? 'bg-indigo-900 text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Without Photo
            </button>
          </div>

          <button
            type="button"
            onClick={onGoToAI}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-900 ring-1 ring-indigo-200 hover:bg-indigo-100"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Isi Otomatis dengan AI
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="mt-5 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                active
                  ? 'bg-indigo-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Template Grid */}
      <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((tpl) => {
          const isCurrent = tpl.id === activeTemplateId;
          return (
            <div
              key={tpl.id}
              className={`flex flex-col rounded-2xl border bg-white overflow-hidden transition-all hover:shadow-md ${
                isCurrent
                  ? 'border-indigo-700 ring-2 ring-indigo-200'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex justify-center bg-slate-100 p-5 border-b border-slate-200">
                <A4DocumentRenderer
                  data={SAMPLE_CV_DATA}
                  settings={{
                    ...DEFAULT_CV_SETTINGS,
                    templateId: tpl.id,
                    accentColor: tpl.defaultAccent,
                    fontFamily: tpl.defaultFont,
                    showPhoto: withPhoto,
                  }}
                  scale={0.34}
                  maxPagesToShow={1}
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <h2 className="text-base font-bold text-slate-900 truncate">
                        {tpl.name}
                      </h2>
                      {isCurrent && (
                        <span className="shrink-0 rounded-full bg-indigo-900 px-2 py-0.5 text-[10px] font-bold text-white">
                          Aktif
                        </span>
                      )}
                    </div>
                    <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      {tpl.category}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-indigo-800">{tpl.tagline}</p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {tpl.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {tpl.recommendedFor.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600 ring-1 ring-slate-200/80"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUseTemplate(tpl.id, withPhoto)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-800 transition-colors"
                  >
                    <span>Use This Template</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTpl(tpl)}
                    title="Preview ukuran penuh"
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Eye className="h-4 w-4" />
                    <span>Preview</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {previewTpl && (
        <FullscreenPreviewModal
          isOpen
          onClose={() => setPreviewTpl(null)}
          data={SAMPLE_CV_DATA}
          settings={{
            ...DEFAULT_CV_SETTINGS,
            templateId: previewTpl.id,
            accentColor: previewTpl.defaultAccent,
            fontFamily: previewTpl.defaultFont,
            showPhoto: withPhoto,
          }}
          title={`Preview Template: ${previewTpl.name} (${withPhoto ? 'With Photo' : 'Without Photo'})`}
          allowExport={false}
        />
      )}
    </div>
  );
};
