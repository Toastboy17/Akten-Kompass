import Link from 'next/link';
import {
  FileText, Languages, Zap, Shield, FileCheck, ChevronRight,
  Upload, Sparkles, Download, ArrowRight, CheckCircle2
} from 'lucide-react';
import { Disclaimer } from '@/components/ui/disclaimer';

const FEATURES = [
  {
    icon: Upload,
    title: 'Dokument hochladen',
    description: 'PDF, Bild oder Text einfügen — AktenKompass extrahiert den Inhalt automatisch.',
    color: 'text-brand-600 bg-brand-50',
  },
  {
    icon: Sparkles,
    title: 'KI-Analyse',
    description: 'Sprache erkennen, Inhalt zusammenfassen, Dokumenttyp klassifizieren — alles automatisch.',
    color: 'text-emerald-600 bg-emerald-50',
  },
  {
    icon: Languages,
    title: 'Übersetzung',
    description: 'Verstehen Sie Dokumente in Deutsch, Englisch, Französisch, Italienisch und mehr.',
    color: 'text-violet-600 bg-violet-50',
  },
  {
    icon: FileCheck,
    title: 'Professioneller Brief',
    description: 'Kündigung, Beschwerde, Rückforderung — als fertig formuliertes PDF.',
    color: 'text-amber-600 bg-amber-50',
  },
  {
    icon: Shield,
    title: 'Datenschutz zuerst',
    description: 'Ihre Dokumente bleiben privat. Keine Weitergabe an Dritte.',
    color: 'text-slate-600 bg-slate-100',
  },
  {
    icon: Download,
    title: 'PDF-Export',
    description: 'Laden Sie fertige Briefe als PDF herunter oder kopieren als E-Mail-Text.',
    color: 'text-rose-600 bg-rose-50',
  },
];

const ACTIONS = [
  'Vertrag kündigen',
  'Beschwerde einreichen',
  'Rückerstattung beantragen',
  'Daten löschen lassen',
  'Abo beenden',
  'Klärung anfragen',
];

const STEPS = [
  { num: '01', title: 'Dokument hochladen', desc: 'PDF, Foto oder Text einfügen' },
  { num: '02', title: 'KI analysiert', desc: 'Inhalt verstehen, Typ erkennen, Aktionen vorschlagen' },
  { num: '03', title: 'Brief generieren', desc: 'Vorlage wählen, anpassen, exportieren' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* ── Nav ── */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-sm border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-medium text-lg text-slate-900">AktenKompass</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth" className="btn-ghost text-sm">Anmelden</Link>
            <Link href="/auth?tab=signup" className="btn-primary text-sm">
              Kostenlos starten
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="hero-gradient relative overflow-hidden pt-24 pb-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center">
            {/* Label */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-100 text-brand-700 text-xs font-medium mb-6">
              <Zap className="w-3 h-3" />
              KI-gestützte Dokumenthilfe
            </div>

            <h1 className="font-display text-5xl sm:text-6xl font-medium text-slate-900 leading-[1.1] tracking-tight mb-6">
              Dokumente{' '}
              <span className="text-brand-600 italic">verstehen</span>{' '}
              und{' '}
              <span className="text-brand-600 italic">handeln</span>
            </h1>

            <p className="text-lg text-slate-500 leading-relaxed mb-8 max-w-2xl mx-auto">
              Erhalten Sie einen Brief auf Deutsch, Französisch oder Englisch, den Sie kaum verstehen?
              AktenKompass analysiert ihn, erklärt ihn verständlich und generiert eine professionelle Antwort — als fertiges PDF.
            </p>

            <div className="flex flex-wrap justify-center gap-3 mb-10">
              <Link href="/auth?tab=signup" className="btn-primary px-7 py-3 text-base">
                Jetzt kostenlos testen
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="#how-it-works" className="btn-secondary px-7 py-3 text-base">
                Wie funktioniert es?
              </Link>
            </div>

            {/* Action chips */}
            <div className="flex flex-wrap justify-center gap-2">
              {ACTIONS.map((a) => (
                <span key={a} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-600 text-sm shadow-sm">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  {a}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Decorative blobs */}
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-brand-200 rounded-full opacity-20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-violet-200 rounded-full opacity-20 blur-3xl pointer-events-none" />
      </section>

      {/* ── How it works ── */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="font-display text-4xl font-medium text-slate-900 mb-3">So einfach geht's</h2>
            <p className="text-slate-500 text-lg">Drei Schritte von Dokument zu fertigem Brief</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {STEPS.map((step, i) => (
              <div key={step.num} className="relative">
                {i < STEPS.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-[calc(50%+3rem)] w-[calc(100%-3rem)] h-px bg-slate-200" />
                )}
                <div className="card text-center">
                  <div className="w-14 h-14 rounded-2xl bg-brand-600 text-white font-display text-xl font-medium flex items-center justify-center mx-auto mb-4">
                    {step.num}
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-2">{step.title}</h3>
                  <p className="text-slate-500 text-sm">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features grid ── */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="font-display text-4xl font-medium text-slate-900 mb-3">Alles was Sie brauchen</h2>
            <p className="text-slate-500 text-lg">Von der Analyse bis zum versandfertigen Brief</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="card-hover">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-1.5">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 bg-brand-950 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full"
            style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #6270f1 0%, transparent 50%), radial-gradient(circle at 80% 50%, #4d50e5 0%, transparent 50%)' }} />
        </div>
        <div className="relative max-w-3xl mx-auto px-6 text-center">
          <h2 className="font-display text-4xl font-medium text-white mb-4">
            Bereit loszulegen?
          </h2>
          <p className="text-brand-200 text-lg mb-8">
            Kostenlos registrieren — kein Kreditkarte erforderlich.
          </p>
          <Link href="/auth?tab=signup" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white text-brand-700 font-medium text-base hover:bg-brand-50 transition-colors shadow-lg">
            Jetzt starten
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ── Disclaimer ── */}
      <section className="py-10 bg-white border-t border-slate-100">
        <div className="max-w-4xl mx-auto px-6">
          <Disclaimer />
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-slate-900 text-slate-400 py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-brand-600 flex items-center justify-center">
              <FileText className="w-3 h-3 text-white" />
            </div>
            <span className="font-display text-white text-sm">AktenKompass</span>
          </div>
          <p className="text-xs">© {new Date().getFullYear()} AktenKompass. Kein Rechtsrat.</p>
        </div>
      </footer>
    </div>
  );
}
