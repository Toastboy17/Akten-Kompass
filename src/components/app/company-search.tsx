'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, Building2, X, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';

type Company = {
  id: string;
  name: string;
  category: string;
  street: string | null;
  city: string | null;
  postal_code: string | null;
  country: string | null;
};

interface Props {
  onSelect: (company: {
    id?: string; name: string; street: string;
    city: string; postalCode: string; country: string;
  }) => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  telecom:   '📡 Telecom',
  bank:      '🏦 Bank',
  insurance: '🛡️ Versicherung',
  retail:    '🛍️ Handel',
  utility:   '⚡ Energie',
  other:     '🏢 Sonstige',
};

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export function CompanySearch({ onSelect }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Company | null>(null);
  const debouncedQuery = useDebounce(query, 300);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!debouncedQuery.trim() || debouncedQuery.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }
    setLoading(true);
    fetch(`/api/companies/search?q=${encodeURIComponent(debouncedQuery)}`)
      .then(r => r.json())
      .then(data => {
        setResults(data.companies ?? []);
        setOpen(true);
      })
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, [debouncedQuery]);

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function handleSelect(company: Company) {
    setSelected(company);
    setQuery('');
    setOpen(false);
    onSelect({
      id: company.id,
      name: company.name,
      street: company.street ?? '',
      city: company.city ?? '',
      postalCode: company.postal_code ?? '',
      country: company.country ?? 'Switzerland',
    });
  }

  function clearSelection() {
    setSelected(null);
    onSelect({ name: '', street: '', city: '', postalCode: '', country: 'Switzerland' });
  }

  return (
    <div ref={containerRef} className="relative">
      <label className="label">Unternehmen suchen</label>

      {selected ? (
        <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-brand-300 bg-brand-50">
          <Building2 className="w-4 h-4 text-brand-600 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900">{selected.name}</p>
            {selected.city && (
              <p className="text-xs text-slate-500">
                {selected.postal_code} {selected.city}
              </p>
            )}
          </div>
          <button onClick={clearSelection} className="text-slate-400 hover:text-red-500 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            className="input pl-9"
            placeholder="z.B. Swisscom, AXA, UBS…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onFocus={() => results.length > 0 && setOpen(true)}
          />
          {loading && (
            <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 animate-spin" />
          )}
        </div>
      )}

      {/* Dropdown */}
      {open && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white rounded-xl border border-slate-200 shadow-modal overflow-hidden">
          <div className="max-h-64 overflow-y-auto">
            {results.map(company => (
              <button
                key={company.id}
                onClick={() => handleSelect(company)}
                className="flex items-center gap-3 w-full px-4 py-3 hover:bg-slate-50 text-left transition-colors border-b border-slate-50 last:border-0"
              >
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4 text-slate-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900">{company.name}</p>
                  <p className="text-xs text-slate-400">
                    {CATEGORY_LABELS[company.category] ?? company.category}
                    {company.city ? ` · ${company.city}` : ''}
                  </p>
                </div>
              </button>
            ))}
          </div>
          {results.length === 0 && !loading && (
            <p className="px-4 py-3 text-sm text-slate-400 text-center">
              Kein Unternehmen gefunden
            </p>
          )}
        </div>
      )}
    </div>
  );
}
