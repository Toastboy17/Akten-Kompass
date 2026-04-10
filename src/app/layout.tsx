import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  title: {
    default: 'AktenKompass — Dokumente verstehen & reagieren',
    template: '%s | AktenKompass',
  },
  description:
    'AktenKompass hilft Ihnen, Briefe, Verträge und offizielle Dokumente zu verstehen und professionell darauf zu reagieren.',
  keywords: ['Dokumente verstehen', 'Briefgenerator', 'Kündigung', 'Beschwerde', 'KI-Assistent'],
  openGraph: {
    title: 'AktenKompass',
    description: 'Dokumente verstehen und professionell reagieren — mit KI-Unterstützung.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Fraunces: characterful display serif */}
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;1,9..144,300&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-slate-50 text-slate-900">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
