'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useRouter } from 'next/navigation';
import {
  Upload, FileText, Image, Type, X, Loader2, Sparkles,
  Languages, Info, Lightbulb, ChevronDown, ChevronUp, ArrowRight
} from 'lucide-react';
import { Disclaimer } from '@/components/ui/disclaimer';
import { AnalysisResult } from '@/components/app/analysis-result';
import { ActionSuggestions } from '@/components/app/action-suggestions';
import { clsx } from 'clsx';

type InputMode = 'upload' | 'paste';
type AnalysisData = {
  documentId: string;
  analysisId: string;
  detectedLanguage: string;
  documentType: string;
  documentTypeLabel: string;
  summary: string;
  explanation: string;
  suggestedActions: Array<{ id: string; label: string; description: string; templateSlug: string }>;
  keyInfo: Record<string, string>;
  translation?: string;
};

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ACCEPT = {
  'application/pdf': ['.pdf'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
};

const LANGUAGES = [
  { code: 'de', label: 'Deutsch' },
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'it', label: 'Italiano' },
  { code: 'es', label: 'Español' },
  { code: 'pt', label: 'Português' },
  { code: 'tr', label: 'Türkçe' },
  { code: 'ar', label: 'العربية' },
  { code: 'uk', label: 'Українська' },
];

export default function UploadPage() {
  const router = useRouter();
  const [mode, setMode] = useState<InputMode>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [targetLang, setTargetLang] = useState('de');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<AnalysisData | null>(null);
  const [showRaw, setShowRaw] = useState(false);

  const onDrop = useCallback((accepted: File[], rejected: any[]) => {
    setError('');
    if (rejected.length > 0) {
      setError('Ungültiges Dateiformat oder Datei zu groß (max. 10 MB).');
      return;
    }
    if (accepted[0]) setFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPT,
    maxSize: MAX_FILE_SIZE,
    maxFiles: 1,
  });

  async function handleAnalyze() {
    setError('');
    if (mode === 'upload' && !file) { setError('Bitte eine Datei hochladen.'); return; }
    if (mode === 'paste' && pastedText.trim().length < 20) {
      setError('Bitte mindestens 20 Zeichen eingeben.');
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('targetLang', targetLang);
      if (mode === 'upload' && file) {
        fd.append('file', file);
      } else {
        fd.append('text', pastedText);
      }

      const res = await fetch('/api/analyze', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analyse fehlgeschlagen');
      setResult(data);
    } catch (e: any) {
      setError(e.message || 'Ein Fehler ist aufgetreten.');
    } finally {
      setLoading(false);
    }
  }

  function handleGenerateLetter(templateSlug: string) {
    const params = new URLSearchParams({
      template: templateSlug,
      ...(result?.documentId ? { documentId: result.documentId } : {}),
      ...(result?.analysisId ? { analysisId: result.analysisId } : {}),
    });
    router.push(`/letters/new?${params.toString()}`);
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title">Dokument analysieren</h1>
        <p className="text-slate-500 mt-1">Laden Sie ein Dokument hoch oder fügen Sie Text ein.</p>
      </div>

      <Disclaimer compact />

      {/* Mode toggle */}
      <div className="flex rounded-xl bg-slate-100 p-1 w-fit">
        <button
          onClick={() => setMode('upload')}
          className={clsx('flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all', mode === 'upload' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700')}
        >
          <Upload className="w-4 h-4" /> Datei hochladen
        </button>
        <button
          onClick={() => setMode('paste')}
          className={clsx('flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all', mode === 'paste' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700')}
        >
          <Type className="w-4 h-4" /> Text einfügen
        </button>
      </div>

      {/* Input area */}
      <div className="card">
        {mode === 'upload' ? (
          <>
            <div
              {...getRootProps()}
              className={clsx(
                'border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all',
                isDragActive ? 'border-brand-500 bg-brand-50' : 'border-slate-200 hover:border-brand-300 hover:bg-slate-50',
                file && 'border-brand-500 bg-brand-50'
              )}
            >
              <input {...getInputProps()} />
              {file ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-brand-100 flex items-center justify-center">
                    {file.type === 'application/pdf' ? (
                      <FileText className="w-6 h-6 text-brand-600" />
                    ) : (
                      <Image className="w-6 h-6 text-brand-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{file.name}</p>
                    <p className="text-sm text-slate-500">{(file.size / 1024).toFixed(0)} KB</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setFile(null); }}
                    className="text-red-500 hover:text-red-700 text-sm flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" /> Entfernen
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
                    <Upload className="w-6 h-6 text-slate-400" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-700">
                      {isDragActive ? 'Datei hier ablegen…' : 'PDF oder Bild hochladen'}
                    </p>
                    <p className="text-sm text-slate-400 mt-1">PDF, JPG, PNG, WEBP — max. 10 MB</p>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div>
            <label className="label">Text aus Brief/Dokument einfügen</label>
            <textarea
              className="input min-h-[200px] resize-y"
              placeholder="Fügen Sie hier den Text Ihres Briefes, Ihrer E-Mail oder Ihres Dokuments ein…"
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
            />
            <p className="text-xs text-slate-400 mt-1">{pastedText.length} Zeichen</p>
          </div>
        )}

        {/* Language selector */}
        <div className="mt-4">
          <label className="label">Ausgabesprache (Zusammenfassung & Übersetzung)</label>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => setTargetLang(lang.code)}
                className={clsx(
                  'px-3 py-1.5 rounded-lg text-sm border transition-all',
                  targetLang === lang.code
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-brand-300'
                )}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Submit */}
        <div className="mt-5">
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="btn-primary w-full justify-center py-3 text-base"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analysiere…
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Dokument analysieren
              </>
            )}
          </button>
        </div>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="card space-y-4">
          <div className="skeleton h-5 w-1/3" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-5/6" />
          <div className="skeleton h-4 w-4/6" />
          <div className="skeleton h-20 w-full mt-2" />
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <div className="space-y-5 animate-slide-up">
          <AnalysisResult result={result} targetLang={targetLang} />
          <ActionSuggestions
            actions={result.suggestedActions}
            onSelect={handleGenerateLetter}
          />
        </div>
      )}
    </div>
  );
}
