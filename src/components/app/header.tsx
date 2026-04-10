'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, FileText, LayoutDashboard, Upload, History, Settings, LogOut } from 'lucide-react';
import { useState } from 'react';
import { clsx } from 'clsx';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';

const NAV_ITEMS = [
  { href: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/upload',      icon: Upload,          label: 'Analysieren' },
  { href: '/letters/new', icon: FileText,        label: 'Brief erstellen' },
  { href: '/history',     icon: History,         label: 'Verlauf' },
  { href: '/settings',    icon: Settings,        label: 'Einstellungen' },
];

interface Props {
  user: User;
  profile: { full_name?: string } | null;
}

export function AppHeader({ user, profile }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [open, setOpen] = useState(false);

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push('/');
  }

  const PAGE_TITLES: Record<string, string> = {
    '/dashboard':   'Dashboard',
    '/upload':      'Dokument analysieren',
    '/letters/new': 'Brief erstellen',
    '/history':     'Verlauf',
    '/settings':    'Einstellungen',
  };
  const title = PAGE_TITLES[pathname] ?? 'AktenKompass';

  return (
    <>
      <header className="h-16 flex items-center justify-between px-6 border-b border-slate-100 bg-white/80 backdrop-blur-sm sticky top-0 z-40">
        {/* Mobile logo */}
        <div className="flex items-center gap-3 md:hidden">
          <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center">
            <FileText className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-display font-medium text-slate-900">{title}</span>
        </div>

        {/* Desktop page title */}
        <h1 className="hidden md:block text-sm font-medium text-slate-500">{title}</h1>

        <div className="flex items-center gap-3">
          {/* Desktop user chip */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-sm">
            <div className="w-5 h-5 rounded-full bg-brand-600 text-white text-xs flex items-center justify-center font-medium">
              {(profile?.full_name || user.email || 'U')[0].toUpperCase()}
            </div>
            <span className="max-w-[120px] truncate">{profile?.full_name || user.email?.split('@')[0]}</span>
          </div>

          {/* Mobile menu */}
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      {open && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/40" onClick={() => setOpen(false)}>
          <nav
            className="absolute right-0 top-0 bottom-0 w-64 bg-white shadow-2xl flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100">
              <span className="font-display font-medium text-slate-900">Menu</span>
              <button onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={clsx(
                      'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium',
                      active ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50'
                    )}
                  >
                    <item.icon className={clsx('w-4 h-4', active ? 'text-brand-600' : 'text-slate-400')} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
            <div className="px-3 py-4 border-t border-slate-100">
              <div className="px-3 py-2 mb-1">
                <p className="text-sm font-medium text-slate-900">{profile?.full_name || user.email?.split('@')[0]}</p>
                <p className="text-xs text-slate-400">{user.email}</p>
              </div>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-sm font-medium text-slate-500 hover:text-red-600 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4" /> Abmelden
              </button>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
