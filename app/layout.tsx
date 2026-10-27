import type { Metadata } from 'next';
import { Archivo, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const archivo = Archivo({
  subsets: ['latin'],
  weight: ['700', '800', '900'],
  variable: '--font-display',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'STARDUST. // Achromatic Technical Audio & Lyric Synchronization Engine',
  description:
    'A poster-scale wordmark interlocked with a photographic product subject on a two-colour achromatic ground, with monospaced technical metadata pinned to every edge.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${archivo.variable} ${ibmPlexMono.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                  document.documentElement.classList.add('js');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="min-h-screen bg-ground text-ink antialiased selection:bg-signal selection:text-white">
        {children}
      </body>
    </html>
  );
}
