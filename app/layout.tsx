import type { Metadata } from 'next';
import {
  Instrument_Serif,
  Plus_Jakarta_Sans,
  Inter,
  JetBrains_Mono,
} from 'next/font/google';
import { StardustToaster } from '@/components/StardustToaster';
import './globals.css';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'STARDUST. // Nocturnal Audio & Lyric Synchronization Studio',
  description:
    'Ecosistema bilingüe @stardustletras: editor de lyric videos con Remotion, fábrica de FaceLess Shorts con IA y estudio interactivo de inglés en Learn.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      className={`${instrumentSerif.variable} ${plusJakartaSans.variable} ${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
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
      <body className="min-h-screen bg-ground text-ink antialiased selection:bg-signal selection:text-ground">
        {children}
        <StardustToaster />
      </body>
    </html>
  );
}
