import { AlertTriangle } from 'lucide-react';
import { clsx } from 'clsx';

interface Props {
  compact?: boolean;
  className?: string;
}

export function Disclaimer({ compact = false, className }: Props) {
  if (compact) {
    return (
      <div className={clsx('flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs', className)}>
        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
        <span>
          <strong>Kein Rechtsrat:</strong> AktenKompass bietet keine Rechtsberatung.
          Generierte Briefe sind Vorlagen. Bei rechtlichen Fragen wenden Sie sich an einen Anwalt.
        </span>
      </div>
    );
  }

  return (
    <div className={clsx('disclaimer', className)}>
      <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
      <div>
        <p className="font-semibold mb-1">Wichtiger Hinweis — Kein Rechtsrat</p>
        <p className="text-sm leading-relaxed">
          AktenKompass ist ein digitaler Assistent zur Dokumentenanalyse und Kommunikationshilfe.
          Die Inhalte dieser App stellen <strong>keine Rechtsberatung</strong> dar und ersetzen nicht die
          Beratung durch eine qualifizierte Rechtsanwältin oder einen qualifizierten Rechtsanwalt.
          Generierte Briefe sind Vorlagen und sollten vor dem Versand sorgfältig geprüft werden.
          Bei rechtlich relevanten Angelegenheiten empfehlen wir, professionellen Rechtsrat einzuholen.
        </p>
      </div>
    </div>
  );
}
