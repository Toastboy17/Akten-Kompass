import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, FileText, Image, Type, Clock, Globe,
  Key, Lightbulb, Languages, Trash2
} from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Disclaimer } from '@/components/ui/disclaimer';
import { DeleteDocumentButton } from '@/components/app/delete-document-button';

const LANG_NAMES: Record<string, string> = {
  de: 'Deutsch', en: 'English', fr: 'Français', it: 'Italiano',
  es: 'Español', pt: 'Português', tr: 'Türkçe', ar: 'Arabisch', uk: 'Ukrainisch',
};

const ACTION_LABELS: Record<string, { label: string; icon: string }> = {
  contract_cancellation:    { label: 'Vertrag kündigen',         icon: '📄' },
  subscription_cancellation:{ label: 'Abo kündigen',             icon: '🔔' },
  complaint:                { label: 'Beschwerde',               icon: '⚠️' },
  refund_request:           { label: 'Rückerstattung',           icon: '💶' },
  support_inquiry:          { label: 'Anfrage',                  icon: '❓' },
  data_deletion:            { label: 'Datenlöschung',            icon: '🔒' },
  dispute_charge:           { label: 'Abbuchung bestreiten',     icon: '🚫' },
  reply_general:            { label: 'Allgemeine Antwort',       icon: '✉️' },
};

export default async function DocumentDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: doc, error } = await supabase
    .from('documents')
    .select('*, document_analyses(*)')
    .eq('id', params.id)
    .eq('user_id', user!.id)
    .single();

  if (error || !doc) notFound();

  const analysis = doc.document_analyses?.[0];
  const SourceIcon = doc.source_type === 'pdf' ? FileText : doc.source_type === 'image' ? Image : Type;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Back */}
      <Link href="/history" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 text-sm transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Zurück zum Verlauf
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-100 flex items-center justify-center">
            <SourceIcon className="w-5 h-5 text-brand-600" />
          </div>
          <div>
            <h1 className="section-title text-xl">
              {analysis?.document_type_label ?? 'Dokument'}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {format(new Date(doc.created_at), 'dd. MMMM yyyy, HH:mm', { locale: de })}
              </span>
              {analysis?.detected_language && (
                <span className="badge-slate text-xs flex items-center gap-1">
                  <Globe className="w-3 h-3" />
                  {LANG_NAMES[analysis.detected_language] ?? analysis.detected_language}
                </span>
              )}
            </div>
          </div>
        </div>
        <DeleteDocumentButton documentId={doc.id} />
      </div>

      <Disclaimer compact />

      {analysis ? (
        <div className="space-y-4">
          {/* Summary */}
          <div className="card">
            <h2 className="font-semibold text-slate-900 mb-3">Zusammenfassung</h2>
            <p className="text-slate-700 leading-relaxed text-sm">{analysis.summary}</p>
          </div>

          {/* Explanation */}
          {analysis.explanation && (
            <div className="card">
              <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                Was bedeutet das für mich?
              </h2>
              <p className="text-slate-700 leading-relaxed text-sm">{analysis.explanation}</p>
            </div>
          )}

          {/* Key info */}
          {analysis.key_info && Object.keys(analysis.key_info).length > 0 && (
            <div className="card">
              <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <Key className="w-4 h-4 text-slate-600" />
                Wichtige Informationen
              </h2>
              <dl className="grid sm:grid-cols-2 gap-3">
                {Object.entries(analysis.key_info as Record<string, string>).map(([k, v]) => (
                  <div key={k} className="bg-slate-50 rounded-xl px-3 py-2">
                    <dt className="text-xs text-slate-400 mb-0.5">{k}</dt>
                    <dd className="text-sm font-medium text-slate-800">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Translation */}
          {analysis.translation && (
            <div className="card">
              <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <Languages className="w-4 h-4 text-violet-600" />
                Übersetzung ({LANG_NAMES[analysis.translation_lang ?? ''] ?? analysis.translation_lang})
              </h2>
              <p className="text-slate-700 leading-relaxed text-sm whitespace-pre-line">{analysis.translation}</p>
            </div>
          )}

          {/* Suggested actions */}
          {Array.isArray(analysis.suggested_actions) && analysis.suggested_actions.length > 0 && (
            <div className="card">
              <h2 className="font-semibold text-slate-900 mb-3">Mögliche Aktionen</h2>
              <div className="space-y-2">
                {(analysis.suggested_actions as any[]).map((action: any) => {
                  const cfg = ACTION_LABELS[action.templateSlug] ?? { label: action.label, icon: '📝' };
                  return (
                    <Link
                      key={action.id}
                      href={`/letters/new?template=${action.templateSlug}&documentId=${doc.id}&analysisId=${analysis.id}`}
                      className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-brand-300 hover:bg-brand-50 transition-all group"
                    >
                      <span className="text-xl">{cfg.icon}</span>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-900">{cfg.label}</p>
                        <p className="text-xs text-slate-400">{action.description}</p>
                      </div>
                      <span className="text-xs text-brand-600 opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                        Brief erstellen →
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="card text-center py-12">
          <p className="text-slate-400">Keine Analysedaten vorhanden.</p>
        </div>
      )}

      {/* Raw text (collapsed) */}
      {doc.raw_text && (
        <details className="card group">
          <summary className="cursor-pointer text-sm font-medium text-slate-500 hover:text-slate-800 select-none">
            Originaltext anzeigen ({doc.raw_text.length} Zeichen)
          </summary>
          <pre className="mt-3 text-xs text-slate-600 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
            {doc.raw_text}
          </pre>
        </details>
      )}
    </div>
  );
}
