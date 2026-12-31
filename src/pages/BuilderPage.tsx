import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Database,
  Download,
  Eye,
  FileImage,
  FileJson,
  Loader2,
  Maximize2,
  PenLine,
  RotateCcw,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CVFormPanel } from '../components/builder/CVFormPanel';
import { JsonIOModal } from '../components/builder/JsonIOModal';
import { A4DocumentRenderer } from '../components/cv/A4DocumentRenderer';
import { FullscreenPreviewModal } from '../components/cv/FullscreenPreviewModal';
import { TEMPLATES_META } from '../data/presets';
import type { AppRoute, CVData, CVSettings, TemplateId } from '../types/cv';
import { getRecommendedFileName } from '../utils/cvHelpers';
import {
  downloadAllPagesPngZip,
  downloadMultiPagePdf,
  downloadSinglePagePng,
} from '../utils/exportCv';

interface BuilderPageProps {
  data: CVData;
  dataRevision: number;
  settings: CVSettings;
  onDataChange: (next: CVData) => void;
  onSettingsChange: (next: CVSettings) => void;
  onImportBundle: (nextData: CVData, nextSettings?: Partial<CVSettings>) => void;
  onLoadSample: () => void;
  onResetAll: () => void;
  onNavigate: (route: AppRoute) => void;
}

export const BuilderPage: React.FC<BuilderPageProps> = ({
  data,
  dataRevision,
  settings,
  onDataChange,
  onSettingsChange,
  onImportBundle,
  onLoadSample,
  onResetAll,
  onNavigate,
}) => {
  const [mobileView, setMobileView] = useState<'form' | 'preview'>('form');
  const [previewScale, setPreviewScale] = useState(0.66);
  const [pageCount, setPageCount] = useState(1);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [jsonModalOpen, setJsonModalOpen] = useState(false);
  const [exportBusy, setExportBusy] = useState<'pdf' | 'png' | null>(null);
  const pageElementsRef = useRef<HTMLElement[]>([]);

  useEffect(() => {
    const updateDefaultScale = () => {
      const w = window.innerWidth;
      if (w < 640) setPreviewScale(0.42);
      else if (w < 1024) setPreviewScale(0.62);
      else if (w < 1380) setPreviewScale(0.58);
      else setPreviewScale(0.7);
    };
    updateDefaultScale();
  }, []);

  const fileName = getRecommendedFileName(data.personalInfo.fullName);

  const handleQuickTemplateChange = (templateId: TemplateId) => {
    const meta = TEMPLATES_META.find((t) => t.id === templateId);
    onSettingsChange({
      ...settings,
      templateId,
      accentColor: meta?.defaultAccent ?? settings.accentColor,
      fontFamily: meta?.defaultFont ?? settings.fontFamily,
    });
  };

  const handleDownloadPdf = async () => {
    if (pageElementsRef.current.length === 0) return;
    setExportBusy('pdf');
    try {
      await downloadMultiPagePdf(pageElementsRef.current, { fileName, pixelRatio: 2.5 });
    } finally {
      setExportBusy(null);
    }
  };

  const handleDownloadPng = async () => {
    if (pageElementsRef.current.length === 0) return;
    setExportBusy('png');
    try {
      if (pageElementsRef.current.length === 1) {
        await downloadSinglePagePng(pageElementsRef.current[0], {
          fileName,
          pixelRatio: 2.5,
        });
      } else {
        await downloadAllPagesPngZip(pageElementsRef.current, {
          fileName,
          pixelRatio: 2.5,
        });
      }
    } finally {
      setExportBusy(null);
    }
  };

  return (
    <div className="flex flex-col lg:h-[calc(100vh-4rem)] bg-slate-100">
      {/* Top Action Bar */}
      <div className="border-b border-slate-200 bg-white px-4 py-2.5 sm:px-6 flex flex-wrap items-center justify-between gap-2.5 no-print">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('ai-generator')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-900 ring-1 ring-indigo-200 hover:bg-indigo-100"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Isi via AI</span>
          </button>
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Database className="h-3.5 w-3.5 text-slate-500" />
            <span>Muat Contoh Data</span>
          </button>
          <button
            type="button"
            onClick={() => setJsonModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileJson className="h-3.5 w-3.5 text-indigo-700" />
            <span>Impor / Ekspor JSON</span>
          </button>
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Kosong</span>
          </button>
        </div>

        {/* Mobile/Tablet View Switcher */}
        <div className="flex lg:hidden rounded-lg border border-slate-200 bg-slate-50 p-0.5">
          <button
            type="button"
            onClick={() => setMobileView('form')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold ${
              mobileView === 'form'
                ? 'bg-indigo-900 text-white'
                : 'text-slate-600'
            }`}
          >
            <PenLine className="h-3.5 w-3.5" />
            Formulir
          </button>
          <button
            type="button"
            onClick={() => setMobileView('preview')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold ${
              mobileView === 'preview'
                ? 'bg-indigo-900 text-white'
                : 'text-slate-600'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Preview ({pageCount})
          </button>
        </div>

        {/* Export Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFullscreenOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>Preview Fullscreen</span>
          </button>

          <button
            type="button"
            disabled={exportBusy !== null}
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
          >
            {exportBusy === 'png' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileImage className="h-3.5 w-3.5 text-indigo-700" />
            )}
            <span>{pageCount > 1 ? 'Download PNG (ZIP)' : 'Download PNG'}</span>
          </button>

          <button
            type="button"
            disabled={exportBusy !== null}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-800 disabled:opacity-60"
          >
            {exportBusy === 'pdf' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>Download PDF</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('export')}
            className="hidden sm:inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200"
          >
            Halaman Ekspor →
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
        {/* Left: Form Editor */}
        <div
          className={`lg:col-span-5 xl:col-span-5 border-r border-slate-200 bg-white min-h-0 ${
            mobileView === 'form' ? 'block' : 'hidden lg:block'
          }`}
        >
          <CVFormPanel
            data={data}
            dataRevision={dataRevision}
            settings={settings}
            onDataChange={onDataChange}
            onSettingsChange={onSettingsChange}
          />
        </div>

        {/* Right: Live A4 Preview */}
        <div
          className={`lg:col-span-7 xl:col-span-7 flex flex-col min-h-0 bg-slate-200/70 ${
            mobileView === 'preview' ? 'block' : 'hidden lg:flex'
          }`}
        >
          {/* Preview Mini Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-white/80 backdrop-blur-xs px-4 py-2">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={settings.templateId}
                onChange={(e) => handleQuickTemplateChange(e.target.value as TemplateId)}
                aria-label="Pilih template cepat"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
              >
                {TEMPLATES_META.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() =>
                  onSettingsChange({ ...settings, showPhoto: !settings.showPhoto })
                }
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  settings.showPhoto
                    ? 'border-indigo-300 bg-indigo-50 text-indigo-900'
                    : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                <Camera className="h-3.5 w-3.5" />
                <span>{settings.showPhoto ? 'With Photo' : 'Without Photo'}</span>
              </button>

              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                {pageCount} Halaman A4
              </span>
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() =>
                  setPreviewScale((s) => Math.max(0.35, Number((s - 0.08).toFixed(2))))
                }
                className="rounded p-1 text-slate-600 hover:bg-slate-100"
                title="Perkecil"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="px-1.5 text-[11px] font-semibold text-slate-700">
                {Math.round(previewScale * 100)}%
              </span>
              <button
                type="button"
                onClick={() =>
                  setPreviewScale((s) => Math.min(1.1, Number((s + 0.08).toFixed(2))))
                }
                className="rounded p-1 text-slate-600 hover:bg-slate-100"
                title="Perbesar"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Scrollable Live A4 Sheet */}
          <div className="flex-1 overflow-auto p-4 sm:p-7">
            <A4DocumentRenderer
              data={data}
              settings={settings}
              scale={previewScale}
              showPageLabels
              onPagesReady={(elements, count) => {
                pageElementsRef.current = elements;
                setPageCount(count);
              }}
            />
          </div>
        </div>
      </div>

      <FullscreenPreviewModal
        isOpen={fullscreenOpen}
        onClose={() => setFullscreenOpen(false)}
        data={data}
        settings={settings}
      />

      <JsonIOModal
        isOpen={jsonModalOpen}
        onClose={() => setJsonModalOpen(false)}
        data={data}
        settings={settings}
        onImport={onImportBundle}
      />
    </div>
  );
};
