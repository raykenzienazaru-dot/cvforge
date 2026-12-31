import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Download, FileJson, Upload, X } from 'lucide-react';
import { cvDataSchema } from '../../schemas/cvSchema';
import type { CVData, CVSettings } from '../../types/cv';
import { getRecommendedFileName } from '../../utils/cvHelpers';

interface JsonIOModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: CVData;
  settings: CVSettings;
  onImport: (nextData: CVData, nextSettings?: Partial<CVSettings>) => void;
}

export const JsonIOModal: React.FC<JsonIOModalProps> = ({
  isOpen,
  onClose,
  data,
  settings,
  onImport,
}) => {
  const [rawJson, setRawJson] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExportJson = () => {
    const bundle = { cvData: data, settings };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${getRecommendedFileName(data.personalInfo.fullName)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    setSuccessMsg('File JSON CV berhasil diunduh.');
  };

  const applyParsedPayload = (text: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const parsed = JSON.parse(text) as Record<string, unknown>;
      const rawCv = parsed.cvData && typeof parsed.cvData === 'object' ? parsed.cvData : parsed;
      const validated = cvDataSchema.safeParse(rawCv);
      if (!validated.success) {
        throw new Error(
          validated.error.issues
            .slice(0, 3)
            .map((i) => `${i.path.join('.')}: ${i.message}`)
            .join('; ')
        );
      }
      const nextSettings =
        parsed.settings && typeof parsed.settings === 'object'
          ? (parsed.settings as Partial<CVSettings>)
          : undefined;

      onImport(validated.data, nextSettings);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Format JSON CV tidak valid.'
      );
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      setRawJson(content);
      applyParsedPayload(content);
    } catch {
      setErrorMsg('Gagal membaca file JSON.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <FileJson className="h-5 w-5 text-indigo-800" />
            <h2 className="text-base font-bold text-slate-900">
              Impor / Ekspor JSON CV
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Tutup modal JSON"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-indigo-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800">
              <Upload className="h-3.5 w-3.5" />
              <span>Pilih File .JSON</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5 text-indigo-700" />
              <span>Unduh Cadangan .JSON</span>
            </button>
          </div>

          <div>
            <label
              htmlFor="cv-json-paste"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Atau tempel (paste) JSON CV di bawah ini:
            </label>
            <textarea
              id="cv-json-paste"
              rows={7}
              value={rawJson}
              onChange={(e) => setRawJson(e.target.value)}
              placeholder='{"personalInfo": {...}, "education": [...], "projects": [...], "achievements": [...]}'
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={!rawJson.trim()}
              onClick={() => applyParsedPayload(rawJson)}
              className="rounded-xl bg-indigo-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
            >
              Terapkan JSON ke CV
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
