'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-8 h-8 text-red-600" />
        </div>
        <h2 className="font-display text-2xl font-medium text-slate-900 mb-3">
          Etwas ist schiefgelaufen
        </h2>
        <p className="text-slate-500 mb-2 text-sm">
          {error.message || 'Ein unerwarteter Fehler ist aufgetreten.'}
        </p>
        {error.digest && (
          <p className="text-xs text-slate-400 mb-6">Fehler-ID: {error.digest}</p>
        )}
        <button onClick={reset} className="btn-primary">
          <RefreshCw className="w-4 h-4" />
          Erneut versuchen
        </button>
      </div>
    </div>
  );
}
