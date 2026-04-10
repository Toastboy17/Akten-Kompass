'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { FileText, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { z } from 'zod';

const signInSchema = z.object({
  email: z.string().email('Ungültige E-Mail-Adresse'),
  password: z.string().min(6, 'Passwort muss mindestens 6 Zeichen lang sein'),
});

const signUpSchema = signInSchema.extend({
  fullName: z.string().min(2, 'Bitte vollständigen Namen eingeben'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Passwörter stimmen nicht überein',
  path: ['confirmPassword'],
});

type Tab = 'signin' | 'signup';

export default function AuthPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [tab, setTab] = useState<Tab>(params.get('tab') === 'signup' ? 'signup' : 'signin');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({ email: '', password: '', confirmPassword: '', fullName: '' });
  const supabase = createClient();

  useEffect(() => {
    setError('');
    setSuccess('');
    setForm({ email: '', password: '', confirmPassword: '', fullName: '' });
  }, [tab]);

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const result = signInSchema.safeParse(form);
    if (!result.success) { setError(result.error.errors[0].message); return; }
    setLoading(true);
    const { error: err } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    });
    setLoading(false);
    if (err) { setError(err.message); return; }
    router.push('/dashboard');
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const result = signUpSchema.safeParse(form);
    if (!result.success) { setError(result.error.errors[0].message); return; }
    setLoading(true);
    const { error: err } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { full_name: form.fullName } },
    });
    setLoading(false);
    if (err) { setError(err.message); return; }
    setSuccess('Bestätigungs-E-Mail wurde gesendet. Bitte prüfen Sie Ihren Posteingang.');
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mb-8 group">
        <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center shadow-brand/30 shadow-sm">
          <FileText className="w-4.5 h-4.5 text-white" />
        </div>
        <span className="font-display text-xl font-medium text-slate-900">AktenKompass</span>
      </Link>

      <div className="w-full max-w-md">
        <div className="card">
          {/* Tabs */}
          <div className="flex rounded-xl bg-slate-100 p-1 mb-6">
            {(['signin', 'signup'] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                  tab === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {t === 'signin' ? 'Anmelden' : 'Registrieren'}
              </button>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm mb-4">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm mb-4">
              {success}
            </div>
          )}

          {/* Sign In Form */}
          {tab === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="label">E-Mail</label>
                <input type="email" className="input" placeholder="name@beispiel.ch" value={form.email} onChange={update('email')} required autoComplete="email" />
              </div>
              <div>
                <label className="label">Passwort</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} className="input pr-10" placeholder="••••••••" value={form.password} onChange={update('password')} required autoComplete="current-password" />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Anmelden'}
              </button>
            </form>
          )}

          {/* Sign Up Form */}
          {tab === 'signup' && !success && (
            <form onSubmit={handleSignUp} className="space-y-4">
              <div>
                <label className="label">Vollständiger Name</label>
                <input type="text" className="input" placeholder="Maria Muster" value={form.fullName} onChange={update('fullName')} required autoComplete="name" />
              </div>
              <div>
                <label className="label">E-Mail</label>
                <input type="email" className="input" placeholder="name@beispiel.ch" value={form.email} onChange={update('email')} required autoComplete="email" />
              </div>
              <div>
                <label className="label">Passwort</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} className="input pr-10" placeholder="Mindestens 6 Zeichen" value={form.password} onChange={update('password')} required autoComplete="new-password" />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="label">Passwort bestätigen</label>
                <input type={showPw ? 'text' : 'password'} className="input" placeholder="••••••••" value={form.confirmPassword} onChange={update('confirmPassword')} required autoComplete="new-password" />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Konto erstellen'}
              </button>
            </form>
          )}

          {/* Toggle */}
          {!success && (
            <p className="text-center text-slate-500 text-sm mt-5">
              {tab === 'signin' ? (
                <>Noch kein Konto?{' '}
                  <button onClick={() => setTab('signup')} className="text-brand-600 hover:underline font-medium">Registrieren</button>
                </>
              ) : (
                <>Bereits registriert?{' '}
                  <button onClick={() => setTab('signin')} className="text-brand-600 hover:underline font-medium">Anmelden</button>
                </>
              )}
            </p>
          )}
        </div>

        <p className="text-center text-xs text-slate-400 mt-6 px-4">
          Mit der Nutzung stimmen Sie zu, dass AktenKompass keine Rechtsberatung anbietet.
          Generierte Briefe sind Vorlagen und ersetzen keine juristische Beratung.
        </p>
      </div>
    </div>
  );
}
