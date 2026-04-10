import Link from 'next/link';
import { Mail, Clock, Building2, FileText } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';

type Letter = {
  id: string;
  company_name: string;
  action_type: string;
  subject: string;
  language: string;
  status: string;
  created_at: string;
};

const ACTION_LABELS: Record<string, string> = {
  contract_cancellation:    'Vertragskündigung',
  subscription_cancellation:'Abo-Kündigung',
  complaint:                'Beschwerde',
  refund_request:           'Rückerstattung',
  support_inquiry:          'Anfrage',
  data_deletion:            'Datenlöschung',
  dispute_charge:           'Abbuchung bestreiten',
  reply_general:            'Allgemeine Antwort',
};

const STATUS_STYLES: Record<string, string> = {
  draft: 'badge-slate',
  final: 'badge-green',
  sent:  'badge-blue',
};

export function LetterCard({ letter }: { letter: Letter }) {
  return (
    <Link href={`/letters/${letter.id}`} className="card-hover flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
          <Mail className="w-4 h-4 text-slate-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-slate-900 text-sm truncate">{letter.subject}</p>
          <div className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
            <Building2 className="w-3 h-3" />
            <span className="truncate">{letter.company_name}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <span className="badge-blue text-xs">
          {ACTION_LABELS[letter.action_type] || letter.action_type}
        </span>
        <span className={`text-xs ${STATUS_STYLES[letter.status] || 'badge-slate'}`}>
          {letter.status === 'draft' ? 'Entwurf' : letter.status === 'final' ? 'Final' : 'Gesendet'}
        </span>
        <span className="badge-slate text-xs uppercase">{letter.language}</span>
      </div>

      <div className="flex items-center gap-1 text-xs text-slate-400 mt-auto">
        <Clock className="w-3 h-3" />
        {formatDistanceToNow(new Date(letter.created_at), { addSuffix: true, locale: de })}
      </div>
    </Link>
  );
}
