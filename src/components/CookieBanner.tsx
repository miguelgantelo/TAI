'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CONSENT_ACCEPTED, COOKIE_CONSENT_EVENT, COOKIE_CONSENT_KEY } from './AnalyticsGate';

type Consent = typeof CONSENT_ACCEPTED | 'reject';

export default function CookieBanner() {
  const [consent, setConsent] = useState<Consent | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (stored === CONSENT_ACCEPTED || stored === 'reject') setConsent(stored);
  }, []);

  if (!mounted || consent) return null;

  const saveConsent = (value: Consent) => {
    setConsent(value);
    localStorage.setItem(COOKIE_CONSENT_KEY, value);
    window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT));
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-black/[0.06]  z-50 md:bottom-auto md:top-0 md:border-t-0 md:border-b">
      <div className="max-w-6xl mx-auto px-4 py-4 md:py-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-6 text-sm">
          <p className="text-zinc-700">
            Si aceptas, usamos Google Analytics (con cookies) y Vercel Analytics para medir el uso de la web y mejorarla.{' '}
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
              onClick={() => saveConsent(CONSENT_ACCEPTED)}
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
