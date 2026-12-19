'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookX, ArrowRight, CheckCircle2 } from 'lucide-react';
import questionsData from '@/data/questions.json';

export default function FallosPage() {
  const [failedCount, setFailedCount] = useState<number | null>(null);
  const [resolvedCount, setResolvedCount] = useState<number | null>(null);

  useEffect(() => {
    async function fetchErrors() {
      try {
        const res = await fetch('/api/tests/failed');
        if (res.ok) {
          const data = await res.json();
          if (data.failed) {
            const pending = data.failed.filter((f: any) => !f.resolved).length;
            const resolved = data.failed.filter((f: any) => f.resolved).length;
            setFailedCount(pending);
            setResolvedCount(resolved);
          }
        }
      } catch (error) {
        console.error("Error fetching failed questions", error);
      }
    }
    fetchErrors();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20 md:pb-0">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-[var(--color-ink)] tracking-tight">Cuaderno de Fallos</h1>
        <p className="text-zinc-500">Repasa las preguntas que has fallado en simulacros anteriores para afianzar conceptos.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="system-card p-8 rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper)] flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-[var(--color-paper)] text-[var(--color-accent)] flex items-center justify-center">
            <BookX className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-4xl font-black text-[var(--color-accent)]">{failedCount === null ? '...' : failedCount}</h2>
            <p className="text-[var(--color-accent)] font-semibold text-sm   mt-1">Preguntas Pendientes</p>
          </div>
          {failedCount !== null && failedCount > 0 ? (
            <Link 
              href="/examenes/test?mode=errors" 
              className="mt-4 px-6 py-3 rounded-xl bg-[var(--color-paper)]0 hover:bg-[var(--color-accent)] text-white font-bold text-sm shadow-sm transition-all flex items-center gap-2"
            >
              <span>Repasar Fallos Ahora</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <div className="mt-4 px-6 py-3 rounded-xl bg-[var(--color-paper)]0/20 text-[var(--color-accent)] font-bold text-sm opacity-50 cursor-not-allowed">
              No hay fallos pendientes
            </div>
          )}
        </div>

        <div className="system-card p-8 rounded-xl border border-green-200 bg-green-50/50 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-green-100 text-green-500 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-4xl font-black text-green-600">{resolvedCount === null ? '...' : resolvedCount}</h2>
            <p className="text-green-800/60 font-semibold text-sm   mt-1">Fallos Superados</p>
          </div>
          <p className="text-xs text-green-700/60 mt-4 max-w-xs">
            Preguntas que fallaste en el pasado pero que has logrado acertar en repasos posteriores.
          </p>
        </div>
      </div>
    </div>
  );
}
