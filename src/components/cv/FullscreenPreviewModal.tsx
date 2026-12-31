import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  FileImage,
  Loader2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { CVData, CVSettings } from '../../types/cv';
import { getRecommendedFileName } from '../../utils/cvHelpers';
import {
  downloadAllPagesPngZip,
  downloadMultiPagePdf,
  downloadSinglePagePng,
} from '../../utils/exportCv';
import { A4DocumentRenderer } from './A4DocumentRenderer';

interface FullscreenPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: CVData;
  settings: CVSettings;
  title?: string;
  allowExport?: boolean;
}

export const FullscreenPreviewModal: React.FC<FullscreenPreviewModalProps> = ({
  isOpen,
  onClose,
  data,
  settings,
  title = 'Preview CV — Ukuran A4',
  allowExport = true,
}) => {
  const [scale, setScale] = useState(() => {
    if (typeof window === 'undefined') return 0.85;
    const vw = window.innerWidth;
    if (vw < 640) return 0.42;
    if (vw < 1024) return 0.68;
    return 0.85;
  });
  const [pageCount, setPageCount] = useState(1);
  const [busyMode, setBusyMode] = useState<'pdf' | 'png' | null>(null);
  const pageElementsRef = useRef<HTMLElement[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const fileName = getRecommendedFileName(data.personalInfo.fullName);

  const handleDownloadPdf = async () => {
    if (pageElementsRef.current.length === 0) return;
    setBusyMode('pdf');
    try {
      await downloadMultiPagePdf(pageElementsRef.current, { fileName, pixelRatio: 2.5 });
    } finally {
      setBusyMode(null);
    }
  };

  const handleDownloadPng = async () => {
    if (pageElementsRef.current.length === 0) return;
    setBusyMode('png');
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
      setBusyMode(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-slate-900/80 backdrop-blur-sm no-print"
      role="dialog"
      aria-modal="true"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 bg-slate-950/90 px-4 py-3 text-white sm:px-6">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold sm:text-base">{title}</h2>
          <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs text-slate-300">
            {pageCount} Halaman A4
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Zoom Controls */}
          <div className="flex items-center rounded-lg bg-slate-800 p-0.5">
            <button
              type="button"
              onClick={() => setScale((s) => Math.max(0.35, Number((s - 0.1).toFixed(2))))}
              className="rounded-md p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
              title="Perkecil"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="px-2 text-xs font-medium text-slate-200">
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setScale((s) => Math.min(1.3, Number((s + 0.1).toFixed(2))))}
              className="rounded-md p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
              title="Perbesar"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>

          {allowExport && (
            <>
              <button
                type="button"
                disabled={busyMode !== null}
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 sm:text-sm"
              >
                {busyMode === 'pdf' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                <span>Download PDF</span>
              </button>
              <button
                type="button"
                disabled={busyMode !== null}
                onClick={handleDownloadPng}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-100 ring-1 ring-slate-700 hover:bg-slate-700 disabled:opacity-60 sm:text-sm"
              >
                {busyMode === 'png' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileImage className="h-4 w-4" />
                )}
                <span>{pageCount > 1 ? 'Download PNG (ZIP)' : 'Download PNG'}</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
            aria-label="Tutup preview"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Scrollable A4 Viewport */}
      <div className="flex-1 overflow-auto p-4 sm:p-8">
        <A4DocumentRenderer
          data={data}
          settings={settings}
          scale={scale}
          showPageLabels
          onPagesReady={(elements, count) => {
            pageElementsRef.current = elements;
            setPageCount(count);
          }}
        />
      </div>
    </div>
  );
};
