'use client';

import { ArrowRight, Lightbulb } from 'lucide-react';

type Action = {
  id: string;
  label: string;
  description: string;
  templateSlug: string;
};

interface Props {
  actions: Action[];
  onSelect: (templateSlug: string) => void;
}

const ACTION_ICONS: Record<string, string> = {
  contract_cancellation:    '📄',
  subscription_cancellation:'🔔',
  complaint:                '⚠️',
  refund_request:           '💶',
  support_inquiry:          '❓',
  data_deletion:            '🔒',
  dispute_charge:           '🚫',
  reply_general:            '✉️',
};

export function ActionSuggestions({ actions, onSelect }: Props) {
  if (!actions || actions.length === 0) return null;

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb className="w-4 h-4 text-amber-500" />
        <h3 className="font-semibold text-slate-900">Was können Sie tun?</h3>
      </div>
      <div className="space-y-3">
        {actions.map((action) => (
          <div
            key={action.id}
            className="flex items-center gap-4 p-3.5 rounded-xl border border-slate-200 hover:border-brand-300 hover:bg-brand-50 transition-all cursor-pointer group"
            onClick={() => onSelect(action.templateSlug)}
          >
            <span className="text-2xl shrink-0">
              {ACTION_ICONS[action.templateSlug] ?? '📝'}
            </span>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-slate-900 text-sm">{action.label}</p>
              <p className="text-xs text-slate-500 mt-0.5">{action.description}</p>
            </div>
            <button
              className="btn-primary text-xs px-3 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
              onClick={(e) => { e.stopPropagation(); onSelect(action.templateSlug); }}
            >
              Brief erstellen
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
