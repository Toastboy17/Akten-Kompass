'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Loader2, Sparkles, Building2, User, FileText, Download,
  Copy, CheckCircle2, ChevronDown, Search, AlertCircle
} from 'lucide-react';
import { Disclaimer } from '@/components/ui/disclaimer';
import { CompanySearch } from '@/components/app/company-search';
import { clsx } from 'clsx';

type Step = 1 | 2 | 3 | 4;

const ACTION_TYPES = [
  { slug: 'contract_cancellation', label: 'Vertragskündigung', labelEn: 'Contract Cancellation', icon: '📄' },
  { slug: 'subscription_cancellation', label: 'Abo-Kündigung', labelEn: 'Subscription Cancellation', icon: '🔔' },
  { slug: 'complaint', label: 'Beschwerde', labelEn: 'Complaint', icon: '⚠️' },
  { slug: 'refund_request', label: 'Rückerstattung', labelEn: 'Refund Request', icon: '💶' },
  { slug: 'support_inquiry', label: 'Anfrage / Klärung', labelEn: 'Support Inquiry', icon: '❓' },
  { slug: 'data_deletion', label: 'Datenlöschung', labelEn: 'Data Deletion', icon: '🔒' },
  { slug: 'dispute_charge', label: 'Abbuchung bestreiten', labelEn: 'Dispute Charge', icon: '🚫' },
  { slug: 'reply_general', label: 'Allgemeine Antwort', labelEn: 'General Reply', icon: '✉️' },
];

const LANGUAGES = [
  { code: 'de', label: 'Deutsch' },
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'it', label: 'Italiano' },
];

type SenderInfo = {
  fullName: string; street: string; city: string;
  postalCode: string; country: string; email: string; phone: string;
};

type CompanyInfo = {
  id?: string; name: string; street: string; city: string;
  postalCode: string; country: string;
};

function LetterGeneratorInner() {
  const params = useSearchParams();
  const router = useRouter();

  const [step, setStep] = useState<Step>(1);
  const [actionSlug, setActionSlug] = useState(params.get('template') || '');
  const [language, setLanguage] = useState('de');
  const [company, setCompany] = useState<CompanyInfo>({ name: '', street: '', city: '', postalCode: '', country: 'Switzerland' });
  const [sender, setSender] = useState<SenderInfo>({ fullName: '', street: '', city: '', postalCode: '', country: 'Switzerland', email: '', phone: '' });
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [letterBody, setLetterBody] = useState('');
  const [letterSubject, setLetterSubject] = useState('');
  const [loading, setLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [letterId, setLetterId] = useState('');

  // Load profile defaults
  useEffect(() => {
    fetch('/api/profile').then(r => r.json()).then(data => {
      if (data.profile) {
        setSender(s => ({
          ...s,
          fullName: data.profile.full_name || '',
          street: data.profile.street || '',
          city: data.profile.city || '',
          postalCode: data.profile.postal_code || '',
          country: data.profile.country || 'Switzerland',
          email: data.profile.email || '',
        }));
        setLanguage(data.profile.preferred_lang || 'de');
      }
    }).catch(() => {});
  }, []);

  async function handleGenerate() {
    setError('');
    if (!actionSlug) { setError('Bitte Aktionstyp wählen.'); return; }
    if (!company.name) { setError('Bitte Unternehmen angeben.'); return; }
    if (!sender.fullName) { setError('Bitte Ihren Namen eingeben.'); return; }

    setLoading(true);
    try {
      const res = await fetch('/api/letters/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actionSlug,
          language,
          company,
          sender,
          additionalInfo,
          documentId: params.get('documentId'),
          analysisId: params.get('analysisId'),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Fehler beim Generieren');
      setLetterBody(data.body);
      setLetterSubject(data.subject);
      setLetterId(data.letterId);
      setStep(4);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleExportPdf() {
    setPdfLoading(true);
    try {
      const res = await fetch('/api/letters/export-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ letterId, body: letterBody, subject: letterSubject, company, sender, language }),
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `brief_${new Date().toISOString().split('T')[0]}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('PDF-Export fehlgeschlagen.');
    } finally {
      setPdfLoading(false);
    }
  }

  async function handleCopyEmail() {
    const emailText = `Betreff: ${letterSubject}\n\n${letterBody}`;
    await navigator.clipboard.writeText(emailText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const selectedAction = ACTION_TYPES.find(a => a.slug === actionSlug);

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title">Brief generieren</h1>
        <p className="text-slate-500 mt-1">Erstellen Sie einen professionellen Brief in wenigen Schritten.</p>
      </div>

      <Disclaimer compact />

      {/* Progress steps */}
      <div className="flex items-center gap-2">
        {([1, 2, 3] as const).map((s) => (
          <div key={s} className="flex items-center gap-2">
            <button
              onClick={() => step > s && setStep(s)}
              className={clsx(
                'w-8 h-8 rounded-full text-sm font-medium flex items-center justify-center transition-all',
                step === s ? 'bg-brand-600 text-white' :
                step > s ? 'bg-brand-100 text-brand-700 cursor-pointer hover:bg-brand-200' :
                'bg-slate-100 text-slate-400 cursor-not-allowed'
              )}
            >
              {step > s ? <CheckCircle2 className="w-4 h-4" /> : s}
            </button>
            <span className={clsx('text-sm hidden sm:block', step === s ? 'text-slate-900 font-medium' : 'text-slate-400')}>
              {s === 1 ? 'Aktion & Sprache' : s === 2 ? 'Unternehmen' : 'Ihre Daten'}
            </span>
            {s < 3 && <div className="flex-1 h-px bg-slate-200 min-w-[20px]" />}
          </div>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Step 1: Action & Language */}
      {step === 1 && (
        <div className="card space-y-5">
          <h2 className="font-semibold text-slate-900">Was möchten Sie tun?</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {ACTION_TYPES.map((a) => (
              <button
                key={a.slug}
                onClick={() => setActionSlug(a.slug)}
                className={clsx(
                  'flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all',
                  actionSlug === a.slug
                    ? 'border-brand-500 bg-brand-50 shadow-sm'
                    : 'border-slate-200 hover:border-brand-300 hover:bg-slate-50'
                )}
              >
                <span className="text-xl">{a.icon}</span>
                <div>
                  <p className="font-medium text-sm text-slate-900">{a.label}</p>
                  <p className="text-xs text-slate-400">{a.labelEn}</p>
                </div>
              </button>
            ))}
          </div>

          <div>
            <label className="label">Briefsprache</label>
            <div className="flex gap-2">
              {LANGUAGES.map(l => (
                <button
                  key={l.code}
                  onClick={() => setLanguage(l.code)}
                  className={clsx('px-3 py-1.5 rounded-lg text-sm border transition-all', language === l.code ? 'bg-brand-600 text-white border-brand-600' : 'border-slate-200 text-slate-600 hover:border-brand-300')}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <button onClick={() => { setError(''); if (!actionSlug) { setError('Bitte Aktionstyp wählen.'); return; } setStep(2); }} className="btn-primary">
            Weiter
          </button>
        </div>
      )}

      {/* Step 2: Company */}
      {step === 2 && (
        <div className="card space-y-5">
          <h2 className="font-semibold text-slate-900">An wen richtet sich der Brief?</h2>
          <CompanySearch onSelect={(c) => setCompany(c)} />
          <div className="border-t border-slate-100 pt-4 space-y-3">
            <p className="text-sm font-medium text-slate-600">Oder manuell eingeben:</p>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="label">Unternehmensname *</label>
                <input className="input" placeholder="z.B. Swisscom AG" value={company.name} onChange={e => setCompany(c => ({...c, name: e.target.value}))} />
              </div>
              <div>
                <label className="label">Strasse</label>
                <input className="input" placeholder="Musterstrasse 1" value={company.street} onChange={e => setCompany(c => ({...c, street: e.target.value}))} />
              </div>
              <div>
                <label className="label">PLZ</label>
                <input className="input" placeholder="3000" value={company.postalCode} onChange={e => setCompany(c => ({...c, postalCode: e.target.value}))} />
              </div>
              <div>
                <label className="label">Ort</label>
                <input className="input" placeholder="Bern" value={company.city} onChange={e => setCompany(c => ({...c, city: e.target.value}))} />
              </div>
              <div>
                <label className="label">Land</label>
                <input className="input" value={company.country} onChange={e => setCompany(c => ({...c, country: e.target.value}))} />
              </div>
            </div>
          </div>
          <div>
            <label className="label">Zusätzliche Informationen (optional)</label>
            <textarea
              className="input min-h-[80px] resize-none"
              placeholder="z.B. Vertragsnummer, spezifisches Datum, Betrag, spezifischer Sachverhalt…"
              value={additionalInfo}
              onChange={e => setAdditionalInfo(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="btn-secondary">Zurück</button>
            <button onClick={() => { setError(''); if (!company.name) { setError('Bitte Unternehmen angeben.'); return; } setStep(3); }} className="btn-primary">Weiter</button>
          </div>
        </div>
      )}

      {/* Step 3: Sender details */}
      {step === 3 && (
        <div className="card space-y-5">
          <h2 className="font-semibold text-slate-900">Ihre Angaben</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="label">Vollständiger Name *</label>
              <input className="input" placeholder="Maria Muster" value={sender.fullName} onChange={e => setSender(s => ({...s, fullName: e.target.value}))} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Strasse und Hausnummer</label>
              <input className="input" placeholder="Musterstrasse 12" value={sender.street} onChange={e => setSender(s => ({...s, street: e.target.value}))} />
            </div>
            <div>
              <label className="label">PLZ</label>
              <input className="input" placeholder="8001" value={sender.postalCode} onChange={e => setSender(s => ({...s, postalCode: e.target.value}))} />
            </div>
            <div>
              <label className="label">Ort</label>
              <input className="input" placeholder="Zürich" value={sender.city} onChange={e => setSender(s => ({...s, city: e.target.value}))} />
            </div>
            <div>
              <label className="label">E-Mail</label>
              <input className="input" type="email" placeholder="name@beispiel.ch" value={sender.email} onChange={e => setSender(s => ({...s, email: e.target.value}))} />
            </div>
            <div>
              <label className="label">Telefon</label>
              <input className="input" type="tel" placeholder="+41 79 000 00 00" value={sender.phone} onChange={e => setSender(s => ({...s, phone: e.target.value}))} />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setStep(2)} className="btn-secondary">Zurück</button>
            <button onClick={handleGenerate} disabled={loading} className="btn-primary">
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Generiere Brief…</> : <><Sparkles className="w-4 h-4" /> Brief generieren</>}
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Result */}
      {step === 4 && (
        <div className="space-y-4 animate-slide-up">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-semibold text-slate-900">Generierter Brief</h2>
                <p className="text-sm text-slate-500">Bearbeiten Sie den Text nach Bedarf.</p>
              </div>
              <div className="flex gap-2">
                <button onClick={handleCopyEmail} className="btn-secondary text-sm">
                  {copied ? <><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Kopiert!</> : <><Copy className="w-4 h-4" /> E-Mail</>}
                </button>
                <button onClick={handleExportPdf} disabled={pdfLoading} className="btn-primary text-sm">
                  {pdfLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  PDF
                </button>
              </div>
            </div>

            {/* Letter preview */}
            <div className="bg-slate-50 rounded-xl p-6 font-mono text-sm space-y-4 border border-slate-200">
              {/* Sender */}
              <div className="text-slate-600">
                <p>{sender.fullName}</p>
                {sender.street && <p>{sender.street}</p>}
                {sender.postalCode && sender.city && <p>{sender.postalCode} {sender.city}</p>}
                {sender.email && <p>{sender.email}</p>}
              </div>

              <div className="border-t border-slate-200 pt-4">
                {/* Company */}
                <p className="font-semibold text-slate-900">{company.name}</p>
                {company.street && <p className="text-slate-600">{company.street}</p>}
                {company.postalCode && company.city && <p className="text-slate-600">{company.postalCode} {company.city}</p>}
              </div>

              <div className="border-t border-slate-200 pt-4">
                <p className="text-slate-500">{new Date().toLocaleDateString('de-CH')}</p>
              </div>

              <div>
                <p className="font-semibold text-slate-900 mb-3">{letterSubject}</p>
                <textarea
                  className="w-full bg-transparent resize-none focus:outline-none text-slate-700 leading-relaxed min-h-[300px]"
                  value={letterBody}
                  onChange={e => setLetterBody(e.target.value)}
                />
              </div>
            </div>

            <Disclaimer compact className="mt-4" />
          </div>

          <button onClick={() => setStep(1)} className="btn-secondary">
            Neuen Brief erstellen
          </button>
        </div>
      )}
    </div>
  );
}

export default function LetterNewPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64"><Loader2 className="w-6 h-6 animate-spin text-brand-600" /></div>}>
      <LetterGeneratorInner />
    </Suspense>
  );
}
