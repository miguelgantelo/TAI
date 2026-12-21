import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import AnalyticsGate from '@/components/AnalyticsGate';
import Navbar from '@/components/Navbar';
import DonationBanner from '@/components/DonationBanner';
import ReviewWidget from '@/components/ReviewWidget';
import BottomNav from '@/components/BottomNav';
import CookieBanner from '@/components/CookieBanner';
import localFont from 'next/font/local';
import './globals.css';

// Fuentes auto-hospedadas (src/fonts): evita depender de fonts.googleapis en el build
// `newsreader` = títulos, `plex` = interfaz (variables CSS en globals.css)
const newsreader = localFont({
  src: '../fonts/newsreader-latin.woff2',
  weight: '200 800',
  variable: '--font-newsreader',
  display: 'swap',
});
const plex = localFont({
  src: [
    { path: '../fonts/plex-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/plex-500.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/plex-600.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-plex',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'TAI Oposición – Preparación Gratis AGE 2026',
    template: '%s | TAI Oposición',
  },
  description: 'Plataforma gratuita e interactiva para preparar la oposición TAI (Técnico Auxiliar de Informática de la AGE). Temario completo, más de 6.900 preguntas de examen oficiales, simulacros con temporizador y flashcards.',
  keywords: ['TAI', 'oposición TAI', 'AGE', 'Técnico Auxiliar de Informática', 'test TAI', 'temario TAI 2026', 'oposiciones informática gratis', 'simulacro TAI'],
  manifest: '/manifest.json',
  metadataBase: new URL('https://www.taioposicion.com'),
  alternates: {
    canonical: '/',
    languages: { 'es-ES': '/' },
  },
  openGraph: {
    title: 'TAI Oposición – Preparación Gratis AGE 2026',
    description: 'La plataforma gratuita para preparar tu oposición TAI. Temario completo, más de 6.900 preguntas, simulacros oficiales y estadísticas de progreso.',
    url: 'https://www.taioposicion.com',
    siteName: 'TAI Oposición',
    images: [
      {
        url: '/icons/icon-512x512.png',
        width: 512,
        height: 512,
        alt: 'TAI Oposición – Preparación AGE',
      }
    ],
    locale: 'es_ES',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TAI Oposición – Preparación Gratis AGE 2026',
    description: 'Plataforma gratuita: temario completo, más de 6.900 preguntas y simulacros oficiales para la oposición TAI de la AGE.',
    images: ['/icons/icon-512x512.png'],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'TAI Oposición',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export const viewport: Viewport = {
  themeColor: 'var(--color-paper)',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`light ${newsreader.variable} ${plex.variable}`}>
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
      </head>
      <body className="bg-[var(--color-paper)] text-[var(--color-ink)] antialiased min-h-screen flex flex-col selection:bg-[var(--color-accent)] selection:text-white md:pb-0 pb-16">
        <Navbar />
        <DonationBanner />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 lg:px-8 py-6">
          {children}
        </main>

        <footer className="border-t border-black/[0.06] bg-white py-6 px-4 text-center text-xs text-zinc-500 mb-16 md:mb-0">
          <p>© 2026 TAI Oposición · Plataforma gratuita para la preparación de Técnico Auxiliar de Informática de la AGE.</p>
          <div className="mt-3 flex flex-wrap justify-center gap-4">
            <a href="/privacidad" className="text-[var(--color-accent)] hover:underline">Privacidad</a>
            <a href="/terminos" className="text-[var(--color-accent)] hover:underline">Términos</a>
          </div>
        </footer>

        <BottomNav />
        <ReviewWidget />
        <CookieBanner />
        <AnalyticsGate />

        <Script
          id="sw-register"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js')
                    .then(function(reg) { console.log('SW registered:', reg.scope); })
                    .catch(function(err) { console.log('SW registration failed:', err); });
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
