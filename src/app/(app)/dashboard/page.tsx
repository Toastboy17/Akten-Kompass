import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { Upload, FileText, Plus, ArrowRight, Clock } from 'lucide-react';
import { DocumentCard } from '@/components/app/document-card';
import { LetterCard } from '@/components/app/letter-card';
import { Disclaimer } from '@/components/ui/disclaimer';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [{ data: docs }, { data: letters }, { data: profile }] = await Promise.all([
    supabase.from('documents').select('*, document_analyses(*)').eq('user_id', user!.id).order('created_at', { ascending: false }).limit(5),
    supabase.from('generated_letters').select('*').eq('user_id', user!.id).order('created_at', { ascending: false }).limit(5),
    supabase.from('profiles').select('full_name').eq('id', user!.id).single(),
  ]);

  const firstName = profile?.full_name?.split(' ')[0] || 'Willkommen';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Guten Morgen' : hour < 18 ? 'Guten Tag' : 'Guten Abend';

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <p className="text-slate-500 text-sm">{greeting}</p>
        <h1 className="section-title">{firstName} 👋</h1>
      </div>

      {/* Quick actions */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Link href="/upload" className="card-hover flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-xl bg-brand-600 flex items-center justify-center shrink-0 shadow-brand/30 shadow-sm group-hover:bg-brand-700 transition-colors">
            <Upload className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-slate-900">Dokument analysieren</p>
            <p className="text-slate-500 text-sm">PDF, Bild oder Text hochladen</p>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brand-600 transition-colors" />
        </Link>

        <Link href="/letters/new" className="card-hover flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center shrink-0 group-hover:bg-slate-900 transition-colors">
            <Plus className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-slate-900">Brief erstellen</p>
            <p className="text-slate-500 text-sm">Vorlage wählen & Brief generieren</p>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors" />
        </Link>
      </div>

      {/* Disclaimer */}
      <Disclaimer compact />

      {/* Recent documents */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            Letzte Dokumente
          </h2>
          <Link href="/history" className="text-sm text-brand-600 hover:underline">Alle anzeigen</Link>
        </div>

        {!docs || docs.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="Noch keine Dokumente"
            description="Laden Sie Ihr erstes Dokument hoch, um loszulegen."
            cta={{ label: 'Dokument hochladen', href: '/upload' }}
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {docs.map((doc) => (
              <DocumentCard key={doc.id} doc={doc} />
            ))}
          </div>
        )}
      </section>

      {/* Recent letters */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-slate-400" />
            Generierte Briefe
          </h2>
          <Link href="/history?tab=letters" className="text-sm text-brand-600 hover:underline">Alle anzeigen</Link>
        </div>

        {!letters || letters.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="Noch keine Briefe"
            description="Analysieren Sie ein Dokument und generieren Sie Ihren ersten Brief."
            cta={{ label: 'Brief erstellen', href: '/letters/new' }}
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {letters.map((letter) => (
              <LetterCard key={letter.id} letter={letter} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function EmptyState({
  icon: Icon, title, description, cta
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  cta?: { label: string; href: string };
}) {
  return (
    <div className="card flex flex-col items-center text-center py-12">
      <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
        <Icon className="w-6 h-6 text-slate-400" />
      </div>
      <p className="font-medium text-slate-700 mb-1">{title}</p>
      <p className="text-slate-400 text-sm mb-5">{description}</p>
      {cta && (
        <Link href={cta.href} className="btn-primary text-sm">
          {cta.label}
        </Link>
      )}
    </div>
  );
}
