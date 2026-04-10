import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { FileText, Mail, Plus, Upload } from 'lucide-react';
import { DocumentCard } from '@/components/app/document-card';
import { LetterCard } from '@/components/app/letter-card';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: { tab?: string };
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const tab = searchParams.tab === 'letters' ? 'letters' : 'documents';

  const [{ data: docs }, { data: letters }] = await Promise.all([
    supabase.from('documents').select('*, document_analyses(*)').eq('user_id', user!.id).order('created_at', { ascending: false }),
    supabase.from('generated_letters').select('*').eq('user_id', user!.id).order('created_at', { ascending: false }),
  ]);

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">Verlauf</h1>
          <p className="text-slate-500 mt-1">Alle Ihre analysierten Dokumente und generierten Briefe.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/upload" className="btn-secondary text-sm">
            <Upload className="w-4 h-4" /> Dokument
          </Link>
          <Link href="/letters/new" className="btn-primary text-sm">
            <Plus className="w-4 h-4" /> Brief
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-xl p-1 w-fit">
        {([
          { key: 'documents', label: 'Dokumente', icon: FileText, count: docs?.length },
          { key: 'letters', label: 'Briefe', icon: Mail, count: letters?.length },
        ] as const).map((t) => (
          <Link
            key={t.key}
            href={`/history${t.key === 'letters' ? '?tab=letters' : ''}`}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
            {t.count !== undefined && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                tab === t.key ? 'bg-brand-100 text-brand-700' : 'bg-slate-200 text-slate-500'
              }`}>
                {t.count}
              </span>
            )}
          </Link>
        ))}
      </div>

      {/* Documents */}
      {tab === 'documents' && (
        <>
          {!docs || docs.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="Noch keine Dokumente"
              description="Laden Sie ein Dokument hoch, um es zu analysieren."
              cta={{ label: 'Dokument hochladen', href: '/upload' }}
            />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {docs.map((doc) => <DocumentCard key={doc.id} doc={doc} />)}
            </div>
          )}
        </>
      )}

      {/* Letters */}
      {tab === 'letters' && (
        <>
          {!letters || letters.length === 0 ? (
            <EmptyState
              icon={Mail}
              title="Noch keine Briefe"
              description="Erstellen Sie Ihren ersten professionellen Brief."
              cta={{ label: 'Brief erstellen', href: '/letters/new' }}
            />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {letters.map((letter) => <LetterCard key={letter.id} letter={letter} />)}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function EmptyState({ icon: Icon, title, description, cta }: {
  icon: React.ElementType;
  title: string;
  description: string;
  cta?: { label: string; href: string };
}) {
  return (
    <div className="card flex flex-col items-center text-center py-16">
      <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-slate-400" />
      </div>
      <p className="font-semibold text-slate-700 mb-1">{title}</p>
      <p className="text-slate-400 text-sm mb-5">{description}</p>
      {cta && <Link href={cta.href} className="btn-primary text-sm">{cta.label}</Link>}
    </div>
  );
}
