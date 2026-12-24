'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import topicsData from '@/data/topics.json';
import questionsData from '@/data/questions.json';

import { authClient } from '@/lib/auth/client';

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV'];

const formatCount = (n: number): string => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const MODULES = [
  {
    href: '/temario',
    title: 'Temario',
    text: 'Los temas del programa oficial, con índice y tiempo de lectura.',
    cta: 'Leer',
  },
  {
    href: '/examenes',
    title: 'Simuladores y test',
    text: 'Exámenes oficiales, test por tema, cuaderno de errores y corrección justificada.',
    cta: 'Hacer test',
  },
  {
    href: '/esquemas',
    title: 'Esquemas',
    text: 'Modelos OSI y TCP/IP, arquitectura, normalización y el ENS.',
    cta: 'Ver',
  },
  {
    href: '/flashcards',
    title: 'Flashcards',
    text: 'Repaso espaciado de plazos legales, comandos y puertos.',
    cta: 'Repasar',
  },
];

export default function Home() {
  authClient.useSession();
  const [stats, setStats] = useState({
    completedTopics: 0,
    testsTaken: 0,
    averageScore: 0,
  });

  useEffect(() => {
    // Topics progress is still local (no auth required to read temario)
    const savedProgress = localStorage.getItem('tai_completed_topics');
    let completedCount = 0;
    if (savedProgress) {
      try {
        completedCount = JSON.parse(savedProgress).length;
      } catch {}
    }
    setStats(prev => ({ ...prev, completedTopics: completedCount }));

    // Test history: fetch from API (cloud-synced)
    fetch('/api/tests/history')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data?.history && data.history.length > 0) {
          const history = data.history;
          const avg = Math.round(history.reduce((a: number, b: any) => a + b.scorePercent, 0) / history.length);
          setStats(prev => ({ ...prev, testsTaken: history.length, averageScore: avg }));
        }
      })
      .catch(() => {
        // Fallback to localStorage for non-authenticated users
        const savedTests = localStorage.getItem('tai_test_history');
        if (savedTests) {
          try {
            const history = JSON.parse(savedTests);
            if (history.length > 0) {
              const avg = Math.round(history.reduce((a: number, b: any) => a + b.scorePercent, 0) / history.length);
              setStats(prev => ({ ...prev, testsTaken: history.length, averageScore: avg }));
            }
          } catch {}
        }
      });
  }, []);

  const totalTopics = topicsData.length;
  const totalQuestions = questionsData.length;

  const blocks = [
    { id: 'Bloque I', title: 'Organización del Estado y Administración Pública', description: 'Constitución, TREBEP, Ley 39/2015, transparencia, protección de datos, ENS y ENI.', count: topicsData.filter(t => t.block === 1).length },
    { id: 'Bloque II', title: 'Tecnología básica y sistemas operativos', description: 'Informática básica, periféricos, estructuras de datos, Windows y Linux.', count: topicsData.filter(t => t.block === 2).length },
    { id: 'Bloque III', title: 'Desarrollo de sistemas', description: 'BBDD, SQL, POO, UML, Java EE, .NET, web, accesibilidad y Git.', count: topicsData.filter(t => t.block === 3).length },
    { id: 'Bloque IV', title: 'Sistemas, redes y seguridad', description: 'Administración de SO, BBDD, correo, contenedores, TCP/IP, VPN y seguridad.', count: topicsData.filter(t => t.block === 4).length },
  ];

  return (
    <div className="space-y-14 md:space-y-16">
      <section className="space-y-5 pt-4 md:pt-10">
        <h1 className="text-4xl md:text-6xl text-[var(--color-ink)]">
          Estudio para <span className="text-[var(--color-accent)]">TAI AGE</span>
        </h1>
        <p className="max-w-xl text-base md:text-lg text-[var(--color-ink-muted)] leading-relaxed">
          El temario del programa oficial, {formatCount(totalQuestions)} preguntas con explicación, simulacros con temporizador y tarjetas de repaso.
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2">
          <Link href="/examenes?mode=simulacro" className="btn-primary inline-flex items-center px-5 py-2.5 text-sm">
            Empezar simulacro de 100 minutos
          </Link>
          <Link
            href="/temario"
            className="text-sm font-semibold text-[var(--color-accent)] underline decoration-[var(--color-rule)] underline-offset-4 hover:decoration-[var(--color-accent)]"
          >
            Ver el temario ({totalTopics} temas)
          </Link>
        </div>
      </section>

      <dl className="grid grid-cols-2 lg:grid-cols-4 border-y border-[var(--color-rule)]">
        <div className="py-5 px-1 lg:px-6 lg:border-l lg:border-[var(--color-rule)] lg:first:border-l-0">
          <dt className="text-xs text-[var(--color-ink-muted)]">Temas completados</dt>
          <dd className="mt-1 font-display font-bold text-3xl text-[var(--color-ink)]">{stats.completedTopics} / {totalTopics}</dd>
        </div>
        <div className="py-5 px-1 lg:px-6 lg:border-l lg:border-[var(--color-rule)]">
          <dt className="text-xs text-[var(--color-ink-muted)]">Preguntas</dt>
          <dd className="mt-1 font-display font-bold text-3xl text-[var(--color-ink)]">{formatCount(totalQuestions)}</dd>
        </div>
        <div className="py-5 px-1 lg:px-6 lg:border-l lg:border-[var(--color-rule)]">
          <dt className="text-xs text-[var(--color-ink-muted)]">Tests realizados</dt>
          <dd className="mt-1 font-display font-bold text-3xl text-[var(--color-ink)]">{stats.testsTaken}</dd>
        </div>
        <div className="py-5 px-1 lg:px-6 lg:border-l lg:border-[var(--color-rule)]">
          <dt className="text-xs text-[var(--color-ink-muted)]">Acierto medio</dt>
          <dd className="mt-1 font-display font-bold text-3xl text-[var(--color-ink)]">{stats.averageScore}%</dd>
        </div>
      </dl>

      <section className="space-y-4">
        <h2 className="text-2xl text-[var(--color-ink)]">Qué puedes hacer</h2>
        <ul className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
          {MODULES.map(m => (
            <li key={m.href}>
              <Link href={m.href} className="flex items-baseline justify-between gap-6 py-4 group">
                <span>
                  <span className="block font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-accent)]">{m.title}</span>
                  <span className="block text-sm text-[var(--color-ink-muted)]">{m.text}</span>
                </span>
                <span className="shrink-0 text-sm font-semibold text-[var(--color-accent)]">{m.cta}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl text-[var(--color-ink)]">Bloques del programa</h2>
        <ol className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
          {blocks.map((b, i) => (
            <li key={b.id} className="grid grid-cols-[2.5rem_1fr] gap-x-4 py-5 md:grid-cols-[3rem_1fr_auto] md:items-start">
              <span className="font-display font-bold text-2xl text-[var(--color-ink-muted)]">{ROMAN_NUMERALS[i]}</span>
              <div className="space-y-1">
                <h3 className="font-semibold text-[var(--color-ink)]">{b.title}</h3>
                <p className="text-sm text-[var(--color-ink-muted)]">{b.description} · {b.count} temas</p>
              </div>
              <div className="col-span-2 mt-3 flex gap-5 text-sm font-semibold md:col-span-1 md:mt-0">
                <Link href={`/temario?block=${encodeURIComponent(b.id)}`} className="text-[var(--color-accent)] hover:underline">Estudiar</Link>
                <Link href={`/examenes?block=${encodeURIComponent(b.id)}`} className="text-[var(--color-accent)] hover:underline">Test</Link>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
