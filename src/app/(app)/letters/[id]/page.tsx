'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Download, Copy, CheckCircle2, Loader2,
  Trash2, Save, Building2, User
} from 'lucide-react';
import { Disclaimer } from '@/components/ui/disclaimer';
import { format } from 'date-fns';

type Letter = {
  id: string;
  subject: string;
  body: string;
  company_name: string;
  company_street: string | null;
  company_city: string | null;
  company_postal: string | null;
  company_country: string | null;
  sender_name: string | null;
  sender_street: string | null;
  sender_city: string | null;
  sender_postal: string | null;
  sender_country: string | null;
  action_type: string;
  language: string;
  status: string;
  created_at: string;
  letter_date: string;
};

const ACTION_LABELS: Record<string, string> = {
  contract_cancellation:     'Vertragskündigung',
  subscription_cancellation: 'Abo-Kündigung',
  complaint:                 'Beschwerde',
  refund_request:            'Rückerstattung',
  support_inquiry:           'Anfrage',
  data_deletion:             'Datenlöschung',
  dispute_charge:            'Abbuchung bestreiten',
  reply_general:             'Allgemeine Antwort',
};

export default function LetterDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [letter, setLetter] = useState<Letter | null>(null);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState('');
  const [subject, setSubject] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/letters/${id}`)
      .then(r => r.json())
      .then(data => {
        if (data.letter) {
          setLetter(data.letter);
          setBody(data.letter.body);
          setSubject(data.letter.subject);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  async function handleSave() {
    setSaving(true);
    try {
      await fetch(`/api/letters/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body, subject, status: 'final' }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError('Speichern fehlgeschlagen.');
    } finally {
      setSaving(false);
    }
  }

  async function handleExportPdf() {
    if (!letter) return;
    setPdfLoading(true);
    try {
      const res = await fetch('/api/letters/export-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          letterId: letter.id,
          body,
          subject,
          language: letter.language,
          company: {
            name:       letter.company_name,
            street:     letter.company_street ?? '',
            city:       letter.company_city ?? '',
            postalCode: letter.company_postal ?? '',
            country:    letter.company_country ?? 'Switzerland',
          },
          sender: {
            fullName:   letter.sender_name ?? '',
            street:     letter.sender_street ?? '',
            city:       letter.sender_city ?? '',
            postalCode: letter.sender_postal ?? '',
            country:    letter.sender_country ?? 'Switzerland',
          },
        }),
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `brief_${letter.company_name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('PDF-Export fehlgeschlagen.');
    } finally {
      setPdfLoading(false);
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(`Betreff: ${subject}\n\n${body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleDelete() {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    setDeleting(true);
    await fetch(`/api/letters/${id}`, { method: 'DELETE' });
    router.push('/history?tab=letters');
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
      </div>
    );
  }

  if (!letter) {
    return (
      <div className="max-w-3xl mx-auto text-center py-20">
        <p className="text-slate-400 mb-4">Brief nicht gefunden.</p>
        <Link href="/history?tab=letters" className="btn-primary">Zurück zum Verlauf</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Back */}
      <Link href="/history?tab=letters" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 text-sm">
        <ArrowLeft className="w-4 h-4" />
        Zurück
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <span className="badge-blue text-xs mb-2 inline-block">
            {ACTION_LABELS[letter.action_type] ?? letter.action_type}
          </span>
          <h1 className="section-title text-xl">{letter.company_name}</h1>
          <p className="text-slate-400 text-sm mt-1">
            Erstellt am {format(new Date(letter.created_at), 'dd.MM.yyyy HH:mm')}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={handleCopy} className="btn-secondary text-sm">
            {copied ? <><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Kopiert!</> : <><Copy className="w-4 h-4" /> E-Mail</>}
          </button>
          <button onClick={handleExportPdf} disabled={pdfLoading} className="btn-primary text-sm">
            {pdfLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            PDF
          </button>
          <button onClick={handleSave} disabled={saving} className="btn-secondary text-sm">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saved ? 'Gespeichert ✓' : 'Speichern'}
          </button>
          <button
            onClick={handleDelete}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${confirmDelete ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-red-600 hover:bg-red-50'}`}
          >
            {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            {confirmDelete ? 'Bestätigen' : 'Löschen'}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}

      <Disclaimer compact />

      {/* Letter editor */}
      <div className="card">
        {/* Subject */}
        <div className="mb-4">
          <label className="label">Betreff</label>
          <input
            className="input font-medium"
            value={subject}
            onChange={e => setSubject(e.target.value)}
          />
        </div>

        {/* Letter preview */}
        <div className="bg-slate-50 rounded-xl p-6 font-mono text-sm border border-slate-200 space-y-4">
          {/* Sender */}
          <div className="text-slate-600 text-xs">
            {letter.sender_name && <p>{letter.sender_name}</p>}
            {letter.sender_street && <p>{letter.sender_street}</p>}
            {letter.sender_postal && letter.sender_city && <p>{letter.sender_postal} {letter.sender_city}</p>}
          </div>

          <div className="border-t border-slate-200 pt-3">
            <p className="font-semibold text-slate-900 text-sm">{letter.company_name}</p>
            {letter.company_street && <p className="text-slate-600 text-xs">{letter.company_street}</p>}
            {letter.company_postal && letter.company_city && (
              <p className="text-slate-600 text-xs">{letter.company_postal} {letter.company_city}</p>
            )}
          </div>

          <div className="border-t border-slate-200 pt-3">
            <p className="text-slate-400 text-xs">
              {format(new Date(letter.letter_date || letter.created_at), 'dd. MMMM yyyy')}
            </p>
          </div>

          <div>
            <p className="font-semibold text-slate-900 text-sm mb-3">{subject}</p>
            <textarea
              className="w-full bg-transparent resize-none focus:outline-none text-slate-700 leading-relaxed min-h-[300px] text-sm"
              value={body}
              onChange={e => setBody(e.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
