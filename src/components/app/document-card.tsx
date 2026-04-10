import Link from 'next/link';
import { FileText, Image, Type, Clock, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';
import { clsx } from 'clsx';

type Doc = {
  id: string;
  title: string | null;
  source_type: string;
  status: string;
  created_at: string;
  raw_text: string | null;
  document_analyses?: Array<{
    document_type_label: string | null;
    detected_language: string | null;
  }>;
};

const TYPE_ICONS = { pdf: FileText, image: Image, text: Type };
const STATUS_CONFIG = {
  done:       { icon: CheckCircle2, color: 'text-emerald-600',  label: 'Analysiert' },
  pending:    { icon: Clock,        color: 'text-amber-600',    label: 'Ausstehend' },
  processing: { icon: Loader2,      color: 'text-brand-600',    label: 'Verarbeitung' },
  error:      { icon: AlertCircle,  color: 'text-red-600',      label: 'Fehler' },
};

export function DocumentCard({ doc }: { doc: Doc }) {
  const Icon = TYPE_ICONS[doc.source_type as keyof typeof TYPE_ICONS] ?? FileText;
  const status = STATUS_CONFIG[doc.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.pending;
  const StatusIcon = status.icon;
  const analysis = doc.document_analyses?.[0];

  const label = doc.title
    || analysis?.document_type_label
    || (doc.raw_text ? doc.raw_text.slice(0, 40) + '…' : 'Dokument');

  return (
    <Link
      href={`/documents/${doc.id}`}
      className="card-hover flex flex-col gap-3 cursor-pointer"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-brand-100 flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4 text-brand-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-slate-900 text-sm truncate">{label}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <StatusIcon className={clsx('w-3 h-3', status.color, doc.status === 'processing' && 'animate-spin')} />
            <span className={clsx('text-xs', status.color)}>{status.label}</span>
          </div>
        </div>
      </div>

      {analysis?.document_type_label && (
        <span className="badge-blue self-start text-xs">
          {analysis.document_type_label}
        </span>
      )}

      <div className="flex items-center gap-1 text-xs text-slate-400 mt-auto">
        <Clock className="w-3 h-3" />
        {formatDistanceToNow(new Date(doc.created_at), { addSuffix: true, locale: de })}
      </div>
    </Link>
  );
}
