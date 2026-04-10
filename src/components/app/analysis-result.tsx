'use client';

import { useState } from 'react';
import {
  FileText, Languages, Info, Key, ChevronDown, ChevronUp, Globe
} from 'lucide-react';
import { clsx } from 'clsx';

type AnalysisResult = {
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

const LANG_NAMES: Record<string, string> = {
  de: 'Deutsch', en: 'English', fr: 'Français', it: 'Italiano',
  es: 'Español', pt: 'Português', tr: 'Türkçe', ar: 'Arabisch',
  uk: 'Ukrainisch', ru: 'Russisch',
};

const DOC_TYPE_COLORS: Record<string, string> = {
  contract:            'badge-blue',
  invoice:             'badge-amber',
  cancellation_policy: 'badge-red',
  subscription:        'badge-blue',
  reminder:            'badge-amber',
  legal_notice:        'badge-red',
  support_message:     'badge-slate',
  insurance_letter:    'badge-blue',
  bank_letter:         'badge-blue',
  other:               'badge-slate',
};

export function AnalysisResult({
  result,
  targetLang,
}: {
  result: AnalysisResult;
  targetLang: string;
}) {
  const [showTranslation, setShowTranslation] = useState(false);
  const [showKeyInfo, setShowKeyInfo] = useState(true);

  const hasTranslation = result.translation && result.detectedLanguage !== targetLang;
  const docTypeColor = DOC_TYPE_COLORS[result.documentType] ?? 'badge-slate';

  return (
    <div className="space-y-4">
      {/* Classification header */}
      <div className="card">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className={clsx(docTypeColor, 'text-sm')}>
                {result.documentTypeLabel}
              </span>
              <span className="badge-slate text-xs flex items-center gap-1">
                <Globe className="w-3 h-3" />
                Erkannt: {LANG_NAMES[result.detectedLanguage] ?? result.detectedLanguage}
              </span>
            </div>
            <h2 className="font-semibold text-slate-900">Zusammenfassung</h2>
          </div>
          <FileText className="w-5 h-5 text-slate-400 shrink-0" />
        </div>
        <p className="text-slate-700 leading-relaxed text-sm">{result.summary}</p>
      </div>

      {/* Explanation */}
      <div className="card">
        <div className="flex items-center gap-2 mb-3">
          <Info className="w-4 h-4 text-brand-600" />
          <h3 className="font-semibold text-slate-900 text-sm">Was bedeutet das?</h3>
        </div>
        <p className="text-slate-700 leading-relaxed text-sm">{result.explanation}</p>
      </div>

      {/* Key info */}
      {result.keyInfo && Object.keys(result.keyInfo).length > 0 && (
        <div className="card">
          <button
            onClick={() => setShowKeyInfo(!showKeyInfo)}
            className="flex items-center justify-between w-full"
          >
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-slate-600" />
              <h3 className="font-semibold text-slate-900 text-sm">Wichtige Informationen</h3>
            </div>
            {showKeyInfo ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </button>
          {showKeyInfo && (
            <dl className="mt-3 grid sm:grid-cols-2 gap-3">
              {Object.entries(result.keyInfo).map(([k, v]) => (
                <div key={k} className="bg-slate-50 rounded-xl px-3 py-2">
                  <dt className="text-xs text-slate-400 mb-0.5">{k}</dt>
                  <dd className="text-sm font-medium text-slate-800">{v}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}

      {/* Translation toggle */}
      {hasTranslation && (
        <div className="card">
          <button
            onClick={() => setShowTranslation(!showTranslation)}
            className="flex items-center justify-between w-full"
          >
            <div className="flex items-center gap-2">
              <Languages className="w-4 h-4 text-violet-600" />
              <h3 className="font-semibold text-slate-900 text-sm">
                Übersetzung ({LANG_NAMES[targetLang] ?? targetLang})
              </h3>
            </div>
            {showTranslation ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </button>
          {showTranslation && (
            <p className="mt-3 text-slate-700 leading-relaxed text-sm">{result.translation}</p>
          )}
        </div>
      )}
    </div>
  );
}
