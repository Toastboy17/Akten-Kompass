'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, Loader2 } from 'lucide-react';

export function DeleteDocumentButton({ documentId }: { documentId: string }) {
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const router = useRouter();

  async function handleDelete() {
    if (!confirm) { setConfirm(true); return; }
    setLoading(true);
    try {
      await fetch(`/api/documents/${documentId}`, { method: 'DELETE' });
      router.push('/history');
      router.refresh();
    } catch {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleDelete}
      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
        confirm
          ? 'bg-red-600 text-white hover:bg-red-700'
          : 'text-slate-400 hover:text-red-600 hover:bg-red-50'
      }`}
    >
      {loading
        ? <Loader2 className="w-4 h-4 animate-spin" />
        : <Trash2 className="w-4 h-4" />}
      {confirm ? 'Bestätigen' : 'Löschen'}
    </button>
  );
}
