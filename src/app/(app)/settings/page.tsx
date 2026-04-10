'use client';

import { useState, useEffect } from 'react';
import { Loader2, Save, CheckCircle2 } from 'lucide-react';

const LANGUAGES = [
  { code: 'de', label: 'Deutsch' },
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'it', label: 'Italiano' },
];

type Profile = {
  full_name: string; email: string; preferred_lang: string;
  street: string; city: string; postal_code: string;
  country: string; phone: string;
};

export default function SettingsPage() {
  const [profile, setProfile] = useState<Profile>({
    full_name: '', email: '', preferred_lang: 'de',
    street: '', city: '', postal_code: '', country: 'Switzerland', phone: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/profile').then(r => r.json()).then(d => {
      if (d.profile) setProfile(p => ({ ...p, ...d.profile }));
      setLoading(false);
    });
  }, []);

  const update = (k: keyof Profile) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setProfile(p => ({ ...p, [k]: e.target.value }));

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/profile', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(profile) });
      if (!res.ok) throw new Error('Speichern fehlgeschlagen');
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title">Einstellungen</h1>
        <p className="text-slate-500 mt-1">Persönliche Angaben und Präferenzen verwalten.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Personal info */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-slate-900">Persönliche Angaben</h2>
          <p className="text-sm text-slate-500">Diese Daten werden beim Erstellen von Briefen vorausgefüllt.</p>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Vollständiger Name</label>
              <input className="input" value={profile.full_name} onChange={update('full_name')} placeholder="Maria Muster" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">E-Mail</label>
              <input className="input" type="email" value={profile.email} onChange={update('email')} placeholder="name@beispiel.ch" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Strasse und Hausnummer</label>
              <input className="input" value={profile.street} onChange={update('street')} placeholder="Musterstrasse 12" />
            </div>
            <div>
              <label className="label">PLZ</label>
              <input className="input" value={profile.postal_code} onChange={update('postal_code')} placeholder="8001" />
            </div>
            <div>
              <label className="label">Ort</label>
              <input className="input" value={profile.city} onChange={update('city')} placeholder="Zürich" />
            </div>
            <div>
              <label className="label">Land</label>
              <input className="input" value={profile.country} onChange={update('country')} />
            </div>
            <div>
              <label className="label">Telefon</label>
              <input className="input" type="tel" value={profile.phone} onChange={update('phone')} placeholder="+41 79 000 00 00" />
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-slate-900">Präferenzen</h2>
          <div>
            <label className="label">Bevorzugte Sprache</label>
            <select className="input" value={profile.preferred_lang} onChange={update('preferred_lang')}>
              {LANGUAGES.map(l => (
                <option key={l.code} value={l.code}>{l.label}</option>
              ))}
            </select>
            <p className="text-xs text-slate-400 mt-1">Diese Sprache wird für Zusammenfassungen und Briefe verwendet.</p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
        )}

        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Speichern
          </button>
          {saved && (
            <span className="flex items-center gap-1.5 text-emerald-600 text-sm">
              <CheckCircle2 className="w-4 h-4" /> Gespeichert
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
