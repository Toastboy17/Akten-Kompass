import Link from 'next/link';
import { FileSearch } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="w-16 h-16 rounded-2xl bg-brand-100 flex items-center justify-center mx-auto mb-6">
          <FileSearch className="w-8 h-8 text-brand-600" />
        </div>
        <h1 className="font-display text-4xl font-medium text-slate-900 mb-3">404</h1>
        <p className="text-slate-500 mb-8">Diese Seite konnte nicht gefunden werden.</p>
        <Link href="/dashboard" className="btn-primary">
          Zurück zum Dashboard
        </Link>
      </div>
    </div>
  );
}
