import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileArchive,
  FileImage,
  FileText,
  Loader2,
  Maximize2,
  PenLine,
  Printer,
} from 'lucide-react';
import { A4DocumentRenderer } from '../components/cv/A4DocumentRenderer';
import { FullscreenPreviewModal } from '../components/cv/FullscreenPreviewModal';
import { TEMPLATES_META } from '../data/presets';
import type { AppRoute, CVData, CVSettings } from '../types/cv';
import { cleanText, getRecommendedFileName } from '../utils/cvHelpers';
import {
  downloadAllPagesPngSeparate,
  downloadAllPagesPngZip,
  downloadMultiPagePdf,
  downloadSinglePagePng,
  triggerBrowserVectorPrint,
} from '../utils/exportCv';

interface ExportPageProps {
  data: CVData;
  settings: CVSettings;
  onNavigate: (route: AppRoute) => void;
}

export const ExportPage: React.FC<ExportPageProps> = ({
  data,
  settings,
  onNavigate,
}) => {
  const [pixelRatio, setPixelRatio] = useState<number>(2.5);
  const [pageCount, setPageCount] = useState(1);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  const pageElementsRef = useRef<HTMLElement[]>([]);

  const templateMeta = TEMPLATES_META.find((t) => t.id === settings.templateId);
  const fileName = getRecommendedFileName(data.personalInfo.fullName);

  const hasName = cleanText(data.personalInfo.fullName).length > 0;
  const hasContact = Boolean(
    cleanText(data.personalInfo.email) ||
      cleanText(data.personalInfo.phone) ||
      cleanText(data.personalInfo.linkedin)
  );

  const handleDownloadPdf = async () => {
    if (pageElementsRef.current.length === 0) return;
    setBusyAction('pdf');
    setExportStatus(null);
    try {
      await downloadMultiPagePdf(pageElementsRef.current, { fileName, pixelRatio });
      setExportStatus(
        `Berhasil mengunduh ${fileName}.pdf (${pageCount} halaman A4).`
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownloadSinglePng = async (pageNumber: number) => {
    const el = pageElementsRef.current[pageNumber - 1];
    if (!el) return;
    setBusyAction(`png-${pageNumber}`);
    setExportStatus(null);
    try {
      await downloadSinglePagePng(el, {
        fileName,
        pixelRatio,
        pageNumber,
        totalPages: pageCount,
      });
      setExportStatus(
        `Berhasil mengunduh PNG halaman ${pageNumber}.`
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownloadAllPngZip = async () => {
    if (pageElementsRef.current.length === 0) return;
    setBusyAction('png-zip');
    setExportStatus(null);
    try {
      await downloadAllPagesPngZip(pageElementsRef.current, { fileName, pixelRatio });
      setExportStatus(
        `Berhasil mengunduh arsip ZIP berisi ${pageCount} gambar PNG resolusi tinggi.`
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownloadAllPngSeparate = async () => {
    if (pageElementsRef.current.length === 0) return;
    setBusyAction('png-sep');
    setExportStatus(null);
    try {
      await downloadAllPagesPngSeparate(pageElementsRef.current, {
        fileName,
        pixelRatio,
      });
      setExportStatus(`Berhasil mengunduh ${pageCount} file PNG.`);
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 no-print">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-800">
              Ekspor Dokumen Final
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Preview Akhir &amp; Download CV
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Hasil ekspor PDF dan PNG akan identik 1:1 dengan tampilan preview A4 di bawah ini.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('builder')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <PenLine className="h-4 w-4" />
              Kembali ke Editor
            </button>
            <button
              type="button"
              onClick={() => setFullscreenOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Maximize2 className="h-4 w-4" />
              Preview Fullscreen
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Export Controls */}
          <div className="lg:col-span-4 space-y-5">
            {/* Summary & Readiness */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Ringkasan Dokumen</h2>
              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Template Aktif</span>
                  <strong className="text-slate-900">{templateMeta?.name}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Variasi Foto</span>
                  <strong className="text-slate-900">
                    {settings.showPhoto ? 'With Photo' : 'Without Photo'}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Ukuran &amp; Halaman</span>
                  <strong className="text-slate-900">A4 · {pageCount} Halaman</strong>
                </div>
              </div>

              {(!hasName || !hasContact) && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                  <div>
                    {!hasName && <p>Nama lengkap belum diisi.</p>}
                    {!hasContact && (
                      <p>Kontak (email/telepon/LinkedIn) belum ditambahkan.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Quality selector */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Resolusi &amp; Kualitas</h2>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPixelRatio(2)}
                  className={`rounded-xl border py-2 px-3 text-xs font-semibold transition-colors ${
                    pixelRatio === 2
                      ? 'border-indigo-700 bg-indigo-50 text-indigo-900'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Standar Cepat (2x)
                </button>
                <button
                  type="button"
                  onClick={() => setPixelRatio(2.5)}
                  className={`rounded-xl border py-2 px-3 text-xs font-semibold transition-colors ${
                    pixelRatio >= 2.5
                      ? 'border-indigo-700 bg-indigo-50 text-indigo-900'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Cetak Tajam (HD)
                </button>
              </div>
            </div>

            {/* PDF Export Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-800">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Ekspor PDF (A4)</h2>
                  <p className="text-[11px] text-slate-500">
                    Mendukung 1 halaman maupun multi-halaman
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={busyAction !== null}
                onClick={handleDownloadPdf}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-900 px-4 py-3 text-sm font-semibold text-white shadow-xs hover:bg-indigo-800 disabled:opacity-60 transition-colors"
              >
                {busyAction === 'pdf' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                <span>Download PDF ({pageCount} Halaman A4)</span>
              </button>

              <button
                type="button"
                onClick={triggerBrowserVectorPrint}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Printer className="h-4 w-4" />
                <span>Cetak / Simpan PDF Vektor (Browser Print)</span>
              </button>
            </div>

            {/* PNG Export Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-800">
                  <FileImage className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Ekspor Gambar PNG</h2>
                  <p className="text-[11px] text-slate-500">
                    Resolusi tinggi untuk portofolio atau media sosial
                  </p>
                </div>
              </div>

              {pageCount === 1 ? (
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => handleDownloadSinglePng(1)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition-colors"
                >
                  {busyAction === 'png-1' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <FileImage className="h-4 w-4" />
                  )}
                  <span>Download PNG</span>
                </button>
              ) : (
                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={handleDownloadAllPngZip}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    {busyAction === 'png-zip' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <FileArchive className="h-4 w-4" />
                    )}
                    <span>Download Semua Halaman (ZIP)</span>
                  </button>

                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={handleDownloadAllPngSeparate}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Unduh Semua Terpisah ({pageCount} File)</span>
                  </button>

                  <div className="pt-2 border-t border-slate-100">
                    <p className="text-[11px] font-semibold text-slate-600 mb-2">
                      Atau unduh halaman tertentu:
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {Array.from({ length: pageCount }).map((_, idx) => {
                        const pageNum = idx + 1;
                        return (
                          <button
                            key={pageNum}
                            type="button"
                            disabled={busyAction !== null}
                            onClick={() => handleDownloadSinglePng(pageNum)}
                            className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-900 hover:border-indigo-200"
                          >
                            {busyAction === `png-${pageNum}` ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Download className="h-3 w-3" />
                            )}
                            <span>Halaman {pageNum}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {exportStatus && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{exportStatus}</span>
              </div>
            )}
          </div>

          {/* Right: Final A4 Multi-Page Preview */}
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-slate-200/70 p-4 sm:p-8 overflow-x-auto">
            <A4DocumentRenderer
              data={data}
              settings={settings}
              scale={0.78}
              showPageLabels
              onPagesReady={(elements, count) => {
                pageElementsRef.current = elements;
                setPageCount(count);
              }}
            />
          </div>
        </div>
      </div>

      {/* Dedicated Hidden Print-Only Full-Scale Container for Vector Print */}
      <div className="hidden print-only-container">
        <A4DocumentRenderer data={data} settings={settings} scale={1} />
      </div>

      <FullscreenPreviewModal
        isOpen={fullscreenOpen}
        onClose={() => setFullscreenOpen(false)}
        data={data}
        settings={settings}
      />
    </>
  );
};
