'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  BookOpen, 
  CheckSquare, 
  Sparkles, 
  Layers, 
  ArrowRight, 
  Trophy, 
  Clock, 
  ShieldCheck, 
  Zap, 
  Database, 
  Network, 
  Flame,
  ChevronRight,
  User
} from 'lucide-react';
import topicsData from '@/data/topics.json';
import questionsData from '@/data/questions.json';

import { authClient } from '@/lib/auth/client';

export default function Home() {
  const { data: session } = authClient.useSession();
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
    {
      id: 'Bloque I',
      title: 'Bloque I: Organización del Estado y Administración Pública',
      description: 'Constitución Española, TREBEP, Ley 39/2015, Transparencia, LOPD, ENS y ENI.',
      icon: ShieldCheck,
      count: topicsData.filter(t => t.block === 1).length
    },
    {
      id: 'Bloque II',
      title: 'Bloque II: Tecnología Básica y Sistemas Operativos',
      description: 'Informática básica, Periféricos, Estructuras de Datos, Windows y Linux.',
      icon: Zap,
      count: topicsData.filter(t => t.block === 2).length
    },
    {
      id: 'Bloque III',
      title: 'Bloque III: Desarrollo de Sistemas',
      description: 'BBDD, SQL, POO, UML, Java EE, .NET, Web, Accesibilidad y Git.',
      icon: Database,
      count: topicsData.filter(t => t.block === 3).length
    },
    {
      id: 'Bloque IV',
      title: 'Bloque IV: Sistemas, Redes y Seguridad',
      description: 'Administración SO, BBDD, Correo, Contenedores Docker, TCP/IP, VPN y Seguridad.',
      icon: Network,
      count: topicsData.filter(t => t.block === 4).length
    }
  ];

  return (
    <div className="space-y-8">
      {/* Hero Inset Group Header */}
      <div className="system-card p-8 md:p-10 rounded-xl space-y-6">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-accent)]/10 text-[var(--color-accent)] text-xs font-semibold">
            <Flame className="w-4 h-4 text-[#ff9500]" />
            <span>Oposición TAI AGE 2026</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-[var(--color-ink)] leading-tight">
            Estudio y Simuladores para <span className="text-[var(--color-accent)]">TAI AGE</span>
          </h1>

          <p className="text-zinc-600 text-sm md:text-base leading-relaxed font-normal">
            Acceso a todo el temario en Markdown, banco de más de <strong className="text-[var(--color-ink)] font-semibold">{totalQuestions.toLocaleString()} preguntas reales</strong> explicadas, simulacros oficiales con temporizador y tarjetas de memoria.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/examenes?mode=simulacro"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-semibold text-xs   shadow-sm transition-all duration-150 active:scale-[0.98]"
            >
              <CheckSquare className="w-4 h-4" />
              <span>Iniciar Simulacro Oficial (100 min)</span>
            </Link>
            <Link
              href="/temario"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-black/[0.05] hover:bg-black/[0.08] text-[var(--color-ink)] font-semibold text-xs   transition-all duration-150"
            >
              <BookOpen className="w-4 h-4 text-[var(--color-accent)]" />
              <span>Explorar Temario ({totalTopics} Temas)</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Statistics Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="system-card p-5 rounded-lg flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-black/[0.04] flex items-center justify-center text-[var(--color-accent)]">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-[var(--color-ink)]">{stats.completedTopics} / {totalTopics}</div>
            <div className="text-xs text-zinc-500">Temas Completados</div>
          </div>
        </div>

        <div className="system-card p-5 rounded-lg flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-black/[0.04] flex items-center justify-center text-[var(--color-accent)]">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-[var(--color-ink)]">{totalQuestions.toLocaleString()}</div>
            <div className="text-xs text-zinc-500">Preguntas de Test</div>
          </div>
        </div>

        <div className="system-card p-5 rounded-lg flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-black/[0.04] flex items-center justify-center text-[#34c759]">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-[var(--color-ink)]">{stats.testsTaken}</div>
            <div className="text-xs text-zinc-500">Tests Realizados</div>
          </div>
        </div>

        <div className="system-card p-5 rounded-lg flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-black/[0.04] flex items-center justify-center text-[#ff9500]">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-[var(--color-ink)]">{stats.averageScore}%</div>
            <div className="text-xs text-zinc-500">Promedio de Acierto</div>
          </div>
        </div>
      </div>

      {/* Main Action Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/temario" className="system-card p-6 rounded-lg flex flex-col justify-between group">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)]/10 flex items-center justify-center text-[var(--color-accent)]">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">Temario Completo</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              33 temas limpios en Markdown con índice de contenidos y tiempo de lectura.
            </p>
          </div>
          <div className="pt-4 flex items-center text-xs font-semibold text-[var(--color-accent)]">
            <span>Explorar temas</span>
            <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <Link href="/examenes" className="system-card p-6 rounded-lg flex flex-col justify-between group">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)]/10 flex items-center justify-center text-[var(--color-accent)]">
              <CheckSquare className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">Simuladores & Test</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Exámenes oficiales, test por temas, cuaderno de errores y corrección justificada.
            </p>
          </div>
          <div className="pt-4 flex items-center text-xs font-semibold text-[var(--color-accent)]">
            <span>Hacer un test</span>
            <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <Link href="/esquemas" className="system-card p-6 rounded-lg flex flex-col justify-between group">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)]/10 flex items-center justify-center text-[var(--color-accent)]">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">Esquemas Gráficos</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Diagramas de arquitectura, modelos OSI/TCP-IP, tablas BBDD y esquemas.
            </p>
          </div>
          <div className="pt-4 flex items-center text-xs font-semibold text-[var(--color-accent)]">
            <span>Ver esquemas</span>
            <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <Link href="/flashcards" className="system-card p-6 rounded-lg flex flex-col justify-between group">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)]/10 flex items-center justify-center text-[var(--color-accent)]">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">Flashcards Memoria</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Repaso espaciado para memorizar plazos legales, comandos Linux/Windows y puertos.
            </p>
          </div>
          <div className="pt-4 flex items-center text-xs font-semibold text-[var(--color-accent)]">
            <span>Repasar tarjetas</span>
            <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>
      </div>

      {/* Blocks Section */}
      <div className="space-y-4 pt-4">
        <h2 className="text-xl font-bold text-[var(--color-ink)] tracking-tight">Bloques del Programa Oficial</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {blocks.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.id}
                className="p-6 rounded-lg system-card flex flex-col justify-between space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-black/[0.05] text-[10px] font-semibold text-zinc-600  ">
                      {b.count} Temas
                    </span>
                    <h3 className="text-base font-bold text-[var(--color-ink)] leading-snug">{b.title}</h3>
                    <p className="text-xs text-zinc-500 leading-relaxed">{b.description}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-black/[0.04] text-[var(--color-accent)]">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <Link
                    href={`/temario?block=${encodeURIComponent(b.id)}`}
                    className="flex-1 py-2 px-3 rounded-xl bg-black/[0.05] hover:bg-black/[0.08] text-[var(--color-ink)] text-xs font-semibold text-center transition-colors"
                  >
                    Estudiar Bloque
                  </Link>
                  <Link
                    href={`/examenes?block=${encodeURIComponent(b.id)}`}
                    className="flex-1 py-2 px-3 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white text-xs font-semibold text-center transition-colors shadow-sm"
                  >
                    Hacer Test
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
