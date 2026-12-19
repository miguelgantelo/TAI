'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  CheckSquare, 
  Clock, 
  Sparkles, 
  HelpCircle, 
  RotateCcw, 
  Play, 
  ShieldCheck, 
  Zap, 
  Database, 
  Network,
  Award
} from 'lucide-react';
import topicsData from '@/data/topics.json';
import questionsData from '@/data/questions.json';

function ExamenesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTopic = searchParams.get('topic') || '';

  const [selectedMode, setSelectedMode] = useState<'simulacro' | 'random' | 'topic' | 'errors'>('simulacro');
  const [selectedTopic, setSelectedTopic] = useState<string>(initialTopic || (topicsData[0]?.id || ''));
  const [selectedBlockFilter, setSelectedBlockFilter] = useState<string>('Todos');

  const startTest = () => {
    let url = '/examenes/test?mode=' + selectedMode;
    if (selectedMode === 'topic') {
      url += '&topic=' + encodeURIComponent(selectedTopic);
    } else if (selectedBlockFilter !== 'Todos') {
      url += '&block=' + encodeURIComponent(selectedBlockFilter);
    }
    router.push(url);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="border-b border-black/[0.06] pb-5 space-y-2">
        <h1 className="text-3xl font-extrabold text-[var(--color-ink)] tracking-tight flex items-center gap-3">
          <CheckSquare className="w-8 h-8 text-[var(--color-accent)]" />
          Simuladores y Banco de Tests TAI
        </h1>
        <p className="text-zinc-500 text-sm">
          Más de {questionsData.length.toLocaleString()} preguntas de exámenes oficiales de la AGE y test normativos.
        </p>
      </div>

      {/* Mode Selection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Mode 1: Simulacro Oficial */}
        <div
          onClick={() => setSelectedMode('simulacro')}
          className={`p-6 rounded-xl border cursor-pointer transition-all ${
            selectedMode === 'simulacro'
              ? 'bg-[var(--color-accent)]/15 border-[var(--color-accent)]  shadow-[var(--color-accent)]/10'
              : 'system-card hover:border-black/[0.12]'
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-bold   bg-[var(--color-accent)]/20 text-[var(--color-accent)] border border-[var(--color-accent)]/30">
                Recomendado
              </span>
              <h3 className="text-lg font-bold text-[var(--color-ink)]">Simulacro Oficial TAI</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                80 preguntas oficiales + 5 de reserva, temporizador real de 100 minutos y cálculo de nota oficial (Acierto +1, fallo -0.33).
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--color-accent)]/10 text-[var(--color-accent)]">
              <Award className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Mode 2: Test Aleatorio Rapido */}
        <div
          onClick={() => setSelectedMode('random')}
          className={`p-6 rounded-xl border cursor-pointer transition-all ${
            selectedMode === 'random'
              ? 'bg-[var(--color-accent)]/15 border-[var(--color-accent)]  shadow-[var(--color-accent)]/10'
              : 'system-card hover:border-black/[0.12]'
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-bold   bg-[var(--color-accent)]/20 text-[var(--color-accent)] border border-[var(--color-accent)]/30">
                Rápido · 20 Preguntas
              </span>
              <h3 className="text-lg font-bold text-[var(--color-ink)]">Test Aleatorio</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                20 preguntas mezcladas de todos los bloques para repasar conceptos clave en poco tiempo.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--color-accent)]/10 text-[var(--color-accent)]">
              <Sparkles className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Mode 3: Test Especifico por Tema */}
        <div
          onClick={() => setSelectedMode('topic')}
          className={`p-6 rounded-xl border cursor-pointer transition-all ${
            selectedMode === 'topic'
              ? 'bg-[var(--color-accent)]/15 border-[var(--color-accent)]  shadow-[var(--color-accent)]/10'
              : 'system-card hover:border-black/[0.12]'
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-bold   bg-[var(--color-accent)]/20 text-[var(--color-accent)] border border-[var(--color-accent)]/30">
                Por Tema
              </span>
              <h3 className="text-lg font-bold text-[var(--color-ink)]">Test por Tema</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Selecciona un tema concreto del temario para evaluar tu nivel y afianzar la materia.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--color-accent)]/10 text-[var(--color-accent)]">
              <CheckSquare className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Mode 4: Cuaderno de Errores */}
        <div
          onClick={() => setSelectedMode('errors')}
          className={`p-6 rounded-xl border cursor-pointer transition-all ${
            selectedMode === 'errors'
              ? 'bg-[var(--color-ink-muted)]/15 border-[var(--color-ink-muted)]  shadow-[var(--color-ink-muted)]/10'
              : 'system-card hover:border-black/[0.12]'
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-bold   bg-[var(--color-ink-muted)]/20 text-[var(--color-ink-muted)] border border-[var(--color-ink-muted)]/30">
                Repaso Intensivo
              </span>
              <h3 className="text-lg font-bold text-[var(--color-ink)]">Cuaderno de Errores</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Repite únicamente aquellas preguntas que has fallado previamente en simulacros anteriores.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[var(--color-ink-muted)]/10 text-[var(--color-ink-muted)]">
              <RotateCcw className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Mode Configurations */}
      {selectedMode === 'topic' && (
        <div className="system-card p-6 rounded-xl border border-black/[0.06] space-y-4">
          <label className="block text-sm font-bold text-[var(--color-ink)]">Selecciona el tema para el test:</label>
          <select
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
            className="w-full p-3 bg-white border border-black/[0.12] rounded-lg text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
          >
            {topicsData.map((t) => (
              <option key={t.id} value={t.id}>
                [{t.block}] {t.title}
              </option>
            ))}
          </select>
        </div>
      )}

      {selectedMode === 'random' && (
        <div className="system-card p-6 rounded-xl border border-black/[0.06] space-y-4">
          <label className="block text-sm font-bold text-[var(--color-ink)]">Filtrar preguntas por bloque (opcional):</label>
          <div className="flex flex-wrap gap-2">
            {['Todos', 'Bloque I', 'Bloque II', 'Bloque III', 'Bloque IV'].map(b => (
              <button
                key={b}
                onClick={() => setSelectedBlockFilter(b)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  selectedBlockFilter === b
                    ? 'bg-[var(--color-accent)] text-white'
                    : 'bg-white text-zinc-500 border border-black/[0.12]'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Start Button */}
      <div className="pt-4">
        <button
          onClick={startTest}
          className="w-full py-4 rounded-lg bg-[var(--color-accent)] hover:bg-[var(--color-accent)] text-white font-bold text-base  shadow-[var(--color-accent)]/25 flex items-center justify-center gap-3 transition-all hover:scale-[1.01] active:scale-[0.99]"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>Comenzar Examen</span>
        </button>
      </div>
    </div>
  );
}

export default function ExamenesPage() {
  return (
    <Suspense fallback={<div className="text-center py-12 text-zinc-400">Cargando simulador...</div>}>
      <ExamenesContent />
    </Suspense>
  );
}
