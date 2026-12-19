'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';

export default function DonationBanner() {
  return (
    <div className="bg-[var(--color-accent)]/5 border-b border-[var(--color-accent)]/20 px-4 lg:px-8 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Heart className="w-4 h-4 text-[var(--color-accent)] fill-[var(--color-accent)]" />
          <p className="text-sm text-[var(--color-ink)] font-medium">
            TAI Oposición es <span className="font-bold">100% gratuito</span>.
            <span className="text-zinc-600 ml-1">Si te ha sido útil, considera hacer una donación.</span>
          </p>
        </div>
        <Link
          href="/donate"
          className="flex items-center gap-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white text-xs font-semibold px-4 py-1.5 rounded-lg transition-all duration-200 whitespace-nowrap ml-4"
        >
          <Heart className="w-3.5 h-3.5" />
          Donar
        </Link>
      </div>
    </div>
  );
}
