'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function CookieBanner() {
  const [consent, setConsent] = useState<'accept' | 'reject' | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem('cookie-consent');
    if (stored) setConsent(stored as 'accept' | 'reject');
  }, []);

  if (!mounted || consent) return null;

  const saveConsent = (value: 'accept' | 'reject') => {
    setConsent(value);
    localStorage.setItem('cookie-consent', value);
    window.dispatchEvent(new Event('cookie-consent-change'));
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-black/[0.06]  z-50 md:bottom-auto md:top-0 md:border-t-0 md:border-b">
      <div className="max-w-6xl mx-auto px-4 py-4 md:py-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-6 text-sm">
          <p className="text-zinc-700">
            Utilizamos cookies y análisis (Vercel Analytics) para mejorar tu experiencia.{' '}
            <Link href="/privacidad" className="text-[var(--color-accent)] hover:underline">
              Política de privacidad
            </Link>
          </p>
          <div className="flex gap-3 flex-shrink-0">
            <button
              onClick={() => saveConsent('reject')}
              className="px-4 py-2 rounded-lg border border-zinc-300 hover:bg-zinc-50 text-zinc-900 font-medium transition-colors text-xs"
            >
              Rechazar
            </button>
            <button
              onClick={() => saveConsent('accept')}
              className="px-4 py-2 rounded-lg bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-medium transition-colors text-xs"
            >
              Aceptar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
