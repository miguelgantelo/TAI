'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { BookOpen, Search, Clock, CheckCircle2, Circle, ChevronRight } from 'lucide-react';
import topicsData from '@/data/topics.json';

function TemarioContent() {
  const searchParams = useSearchParams();
  const initialBlock = searchParams.get('block') || 'Todos';

  const [search, setSearch] = useState('');
  const [selectedBlock, setSelectedBlock] = useState(initialBlock);
  const [completedTopics, setCompletedTopics] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('tai_completed_topics');
    if (saved) {
      setCompletedTopics(JSON.parse(saved));
    }
  }, []);

  const toggleTopicCompleted = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    let updated: string[];
    if (completedTopics.includes(id)) {
      updated = completedTopics.filter(t => t !== id);
    } else {
      updated = [...completedTopics, id];
    }
    setCompletedTopics(updated);
    localStorage.setItem('tai_completed_topics', JSON.stringify(updated));
  };

  const blocksList = ['Todos', 'Bloque I', 'Bloque II', 'Bloque III', 'Bloque IV'];

  // Group topics by Block for organized sequential reading
  const activeBlocks = selectedBlock === 'Todos' 
    ? ['Bloque I', 'Bloque II', 'Bloque III', 'Bloque IV'] 
    : [selectedBlock];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-black/[0.06] pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-[var(--color-ink)] tracking-tight flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-[var(--color-accent)]" />
            Temario Oficial TAI
          </h1>
          <p className="text-zinc-500 text-sm mt-1">
            Organización secuencial del programa oficial por Bloques (Temas 1 a N).
          </p>
        </div>

        {/* Search Input */}
        <div className="relative min-w-[280px]">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-zinc-400" />
          <input
            type="text"
            placeholder="Buscar tema por título o concepto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-black/[0.08] rounded-xl text-sm text-[var(--color-ink)] placeholder-zinc-400 focus:outline-none focus:border-[var(--color-accent)] transition-colors shadow-sm"
          />
        </div>
      </div>

      {/* Block Segmented Control Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 bg-black/[0.04] p-1.5 rounded-lg w-fit">
        {blocksList.map(b => (
          <button
            key={b}
            onClick={() => setSelectedBlock(b)}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedBlock === b
                ? 'bg-white text-[var(--color-accent)] shadow-sm font-bold'
                : 'text-zinc-600 hover:text-[var(--color-ink)]'
            }`}
          >
            {b}
          </button>
        ))}
      </div>

      {/* Structured Sections by Block */}
      <div className="space-y-10">
        {activeBlocks.map((blockName) => {
          const blockNumber = blockName === 'Bloque I' ? 1 : blockName === 'Bloque II' ? 2 : blockName === 'Bloque III' ? 3 : 4;
          const blockTopics = topicsData.filter(t => {
            const matchesBlock = t.block === blockNumber;
            const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) || 
                                  t.id.toLowerCase().includes(search.toLowerCase());
            return matchesBlock && matchesSearch;
          });

          if (blockTopics.length === 0) return null;

          const completedInBlock = blockTopics.filter(t => completedTopics.includes(t.id)).length;
          const percentBlock = Math.round((completedInBlock / blockTopics.length) * 100);

          return (
            <div key={blockName} className="space-y-4">
              {/* Block Group Header */}
              <div className="flex items-center justify-between border-b border-black/[0.06] pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-6 rounded-full bg-[var(--color-accent)]" />
                  <h2 className="text-xl font-bold text-[var(--color-ink)] tracking-tight">{blockName}</h2>
                </div>

                <div className="flex items-center gap-3">
                  <div className="hidden sm:block text-xs text-zinc-500 font-medium">
                    {completedInBlock} de {blockTopics.length} completados ({percentBlock}%)
                  </div>
                  <div className="w-24 h-2 rounded-full bg-[var(--color-highlight)] border border-[var(--color-accent)] overflow-hidden">
                    <div 
                      className="h-full bg-[var(--color-accent)] transition-all duration-300"
                      style={{ width: `${percentBlock}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Sequential Topics List */}
              <div className="space-y-3">
                {blockTopics.map((t, idx) => {
                  const isDone = completedTopics.includes(t.id);
                  return (
                    <Link
                      key={t.id}
                      href={`/temario/${t.id}`}
                      className="system-card p-4 rounded-lg flex items-center justify-between gap-4 group"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        {/* Topic Index Pill */}
                        <div className="w-8 h-8 rounded-xl bg-black/[0.04] border border-black/[0.06] flex items-center justify-center text-xs font-bold text-[var(--color-ink)] shrink-0">
                          {idx + 1}
                        </div>

                        <div className="min-w-0 space-y-0.5">
                          <h3 className="text-sm font-bold text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors truncate">
                            {t.title}
                          </h3>
                          <div className="flex items-center gap-3 text-xs text-zinc-400">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-zinc-400" />
                              ~{t.readingTimeMinutes} min
                            </span>
                            <span>·</span>
                            <span className="font-mono text-[10px]">{t.source}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          onClick={(e) => toggleTopicCompleted(t.id, e)}
                          className="text-zinc-400 hover:text-[var(--color-ok)] transition-colors"
                          title={isDone ? "Marcar como pendiente" : "Marcar como leído"}
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-5 h-5 text-[var(--color-ok)]" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </button>

                        <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:translate-x-0.5 group-hover:text-[var(--color-accent)] transition-all" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function TemarioPage() {
  return (
    <Suspense fallback={<div className="text-center py-12 text-zinc-400">Cargando temario...</div>}>
      <TemarioContent />
    </Suspense>
  );
}
