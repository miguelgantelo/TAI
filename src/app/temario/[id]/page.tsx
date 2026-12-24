'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  CheckSquare,
  ChevronRight,
  ChevronLeft,
  Bookmark,
  BookmarkCheck,
  MessageSquare,
  Plus,
  Trash2,
  X,
  StickyNote,
  RotateCcw,
  AlignJustify,
  LogIn
} from 'lucide-react';
import topicsData from '@/data/topics.json';
import NativeTopicRenderer from '@/components/NativeTopicRenderer';
import { getTopicProgress, saveTopicProgress, TopicProgress } from '../actions';

interface BookmarkData {
  id: string;
  scrollY: number;
  label: string;
  createdAt: string;
}

export default function TopicDetailPage() {
  const params = useParams();
  const router = useRouter();
  const topicId = params.id as string;

  const topicIndex = topicsData.findIndex((t) => t.id === topicId);
  const topic = topicsData[topicIndex];

  // Reading state
  const [isCompleted, setIsCompleted] = useState(false);
  const [readProgress, setReadProgress] = useState(0); // 0-100

  // Bookmark state
  const [bookmarks, setBookmarks] = useState<BookmarkData[]>([]);
  const [showBookmarkPanel, setShowBookmarkPanel] = useState(false);
  const [newBookmarkLabel, setNewBookmarkLabel] = useState('');
  const [addingBookmark, setAddingBookmark] = useState(false);

  // Comment state
  const [notes, setNotes] = useState('');
  const [showCommentPanel, setShowCommentPanel] = useState(false);
  
  // Auth & loading
  const [isAuthError, setIsAuthError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // TOC state
  const [showTOC, setShowTOC] = useState(false);
  const [headings, setHeadings] = useState<{ text: string; id: string; level: number }[]>([]);

  const contentRef = useRef<HTMLDivElement>(null);
  const scrollSaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Load persisted state on mount ──────────────────────────────────────────
  useEffect(() => {
    async function loadData() {
      try {
        const progress = await getTopicProgress(topicId);
        if (!progress) {
          setIsAuthError(true);
          setIsLoaded(true);
          return;
        }

        setReadProgress(progress.readPercent);
        setIsCompleted(progress.readPercent === 100);
        setBookmarks(progress.bookmarks || []);
        setNotes(progress.notes || '');

        // Restore scroll position
        if (progress.readPercent > 0 && progress.readPercent < 100) {
          setTimeout(() => {
            const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
            if (maxScroll > 0) {
              window.scrollTo({ top: (maxScroll * progress.readPercent) / 100, behavior: 'smooth' });
            }
          }, 500); // Wait for render
        }
        setIsLoaded(true);
      } catch (e) {
        console.error("Error loading topic progress", e);
        setIsAuthError(true);
        setIsLoaded(true);
      }
    }
    loadData();
  }, [topicId]);

  // ── Save scroll position & update reading progress on scroll ───────────────
  useEffect(() => {
    if (!isLoaded || isAuthError) return;

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.round((scrollY / maxScroll) * 100) : 0;
      setReadProgress(pct);

      if (pct === 100 && !isCompleted) {
        setIsCompleted(true);
      }

      // Debounce save (2 seconds)
      if (scrollSaveRef.current) clearTimeout(scrollSaveRef.current);
      scrollSaveRef.current = setTimeout(() => {
        syncToCloud({ readPercent: pct, notes, bookmarks });
      }, 2000);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isLoaded, isAuthError, topicId, notes, bookmarks, isCompleted]);

  // ── Extract headings for TOC ────────────────────────────────────────────────
  useEffect(() => {
    if (!contentRef.current) return;
    const els = contentRef.current.querySelectorAll('h2, h3');
    const extracted: { text: string; id: string; level: number }[] = [];
    els.forEach((el, i) => {
      const id = `heading-${i}`;
      el.id = id;
      extracted.push({
        text: el.textContent || '',
        id,
        level: el.tagName === 'H2' ? 2 : 3,
      });
    });
    setHeadings(extracted);
  }, [topic]);

  const syncToCloud = async (data: TopicProgress) => {
    setIsSaving(true);
    try {
      await saveTopicProgress(topicId, data);
    } catch (e) {
      console.error("Failed to sync progress", e);
    } finally {
      setIsSaving(false);
    }
  };

  // ── Mark topic complete ─────────────────────────────────────────────────────
  const toggleCompleted = () => {
    const newVal = !isCompleted;
    setIsCompleted(newVal);
    const newPct = newVal ? 100 : Math.min(readProgress, 99);
    setReadProgress(newPct);
    syncToCloud({ readPercent: newPct, notes, bookmarks });
  };

  // ── Bookmarks ───────────────────────────────────────────────────────────────
  const addBookmark = () => {
    const label = newBookmarkLabel.trim() || `Página ${Math.round(readProgress)}%`;
    const bm: BookmarkData = {
      id: Date.now().toString(),
      scrollY: window.scrollY,
      label,
      createdAt: new Date().toISOString(),
    };
    
    const updated = [...bookmarks, bm];
    setBookmarks(updated);
    syncToCloud({ readPercent: readProgress, notes, bookmarks: updated });
    
    setNewBookmarkLabel('');
    setAddingBookmark(false);
  };

  const removeBookmark = (id: string) => {
    const updated = bookmarks.filter((b) => b.id !== id);
    setBookmarks(updated);
    syncToCloud({ readPercent: readProgress, notes, bookmarks: updated });
  };

  const jumpToBookmark = (scrollY: number) => {
    window.scrollTo({ top: scrollY, behavior: 'smooth' });
    setShowBookmarkPanel(false);
  };

  const resetScroll = () => {
    setReadProgress(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    syncToCloud({ readPercent: 0, notes, bookmarks });
  };

  // ── Comments ────────────────────────────────────────────────────────────────
  const saveNotes = () => {
    syncToCloud({ readPercent: readProgress, notes, bookmarks });
  };

  // ── Prev / Next ─────────────────────────────────────────────────────────────
  const prevTopic = topicIndex > 0 ? topicsData[topicIndex - 1] : null;
  const nextTopic = topicIndex < topicsData.length - 1 ? topicsData[topicIndex + 1] : null;

  if (!topic) {
    return (
      <div className="text-center py-20 space-y-4">
        <h2 className="text-2xl font-bold text-[var(--color-ink)]">Tema no encontrado</h2>
        <p className="text-zinc-500 text-sm">El tema solicitado no existe o ha cambiado de identificador.</p>
        <Link href="/temario" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--color-accent)] text-white text-xs font-semibold">
          <ArrowLeft className="w-4 h-4" /> Volver al temario
        </Link>
      </div>
    );
  }

  if (isAuthError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-[var(--color-highlight)] rounded-full flex items-center justify-center">
          <LogIn className="w-10 h-10 text-[var(--color-accent)]" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[var(--color-ink)]">Inicia sesión para continuar</h2>
          <p className="text-zinc-500 mt-2 max-w-md mx-auto">Tu progreso, notas y marcapáginas se guardan de forma segura en la nube. Inicia sesión para acceder al temario.</p>
        </div>
        <button 
          onClick={() => router.push('/login')}
          className="px-6 py-3 bg-[var(--color-accent)] text-white font-bold rounded-xl  shadow-[var(--color-accent)]/30"
        >
          Ir a Iniciar Sesión
        </button>
      </div>
    );
  }

  if (!isLoaded) {
    return <div className="text-center py-20 text-zinc-500">Cargando temario...</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* ── Reading Progress Bar ─────────────────────────────────────── */}
      <div className="fixed top-0 left-0 right-0 h-1 z-[60] bg-[var(--color-accent)]">
        <div
          className="h-full bg-[var(--color-highlight)] transition-all duration-150"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      {/* ── Top Bar ──────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <Link
          href="/temario"
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-500 hover:text-[var(--color-ink)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Temario</span>
        </Link>

        <div className="flex items-center gap-2 flex-wrap">
          {/* TOC Button */}
          <button
            onClick={() => { setShowTOC(true); setShowBookmarkPanel(false); setShowCommentPanel(false); }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-black/[0.08] text-zinc-700 hover:bg-zinc-50 transition-all shadow-sm"
          >
            <AlignJustify className="w-3.5 h-3.5 text-zinc-400" />
            Índice
          </button>

          {/* Bookmark Button */}
          <button
            onClick={() => { setShowBookmarkPanel(!showBookmarkPanel); setShowCommentPanel(false); setShowTOC(false); }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border shadow-sm ${
              bookmarks.length > 0
                ? 'bg-[var(--color-ink-muted)]/10 border-[var(--color-ink-muted)]/30 text-[var(--color-ink-muted)]'
                : 'bg-white border-black/[0.08] text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            {bookmarks.length > 0 ? (
              <BookmarkCheck className="w-3.5 h-3.5 text-[var(--color-ink-muted)]" />
            ) : (
              <Bookmark className="w-3.5 h-3.5 text-zinc-400" />
            )}
            {bookmarks.length > 0 ? `${bookmarks.length} marcador${bookmarks.length > 1 ? 'es' : ''}` : 'Marcador'}
          </button>

          {/* Comments Button */}
          <button
            onClick={() => { setShowCommentPanel(!showCommentPanel); setShowBookmarkPanel(false); setShowTOC(false); }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border shadow-sm ${
              notes.trim().length > 0
                ? 'bg-[var(--color-accent)]/10 border-[var(--color-accent)]/30 text-[var(--color-accent)]'
                : 'bg-white border-black/[0.08] text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            {notes.trim().length > 0 ? 'Con Notas' : 'Notas'}
          </button>

          {/* Complete Button */}
          <button
            onClick={toggleCompleted}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border shadow-sm ${
              isCompleted
                ? 'bg-[var(--color-ok)]/10 border-[var(--color-ok)]/30 text-[var(--color-ok)]'
                : 'bg-white border-black/[0.08] text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5 text-zinc-400" />}
            {isCompleted ? 'Leído' : 'Marcar leído'}
          </button>

          {/* Test Button */}
          <Link
            href={`/examenes?topic=${encodeURIComponent(topic.id)}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white text-xs font-semibold transition-colors shadow-sm"
          >
            <CheckSquare className="w-3.5 h-3.5" />
            Test
          </Link>
        </div>
      </div>
      
      {/* Sync Indicator */}
      {isSaving && (
        <div className="fixed bottom-4 right-4 bg-black/80 text-white px-3 py-1.5 rounded-full text-[10px] font-bold flex items-center gap-2 z-50">
          <div className="w-2 h-2 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          Sincronizando nube...
        </div>
      )}

      {/* ── Bookmark Panel ───────────────────────────────────────────── */}
      {showBookmarkPanel && (
        <div className="system-card rounded-lg p-5 border border-[var(--color-ink-muted)]/20 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[var(--color-ink-muted)]" />
              <span className="text-sm font-bold text-[var(--color-ink)]">Marcadores de este tema</span>
            </div>
            <button onClick={() => setShowBookmarkPanel(false)} className="text-zinc-400 hover:text-zinc-600">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Add Bookmark */}
          {addingBookmark ? (
            <div className="flex gap-2">
              <input
                autoFocus
                value={newBookmarkLabel}
                onChange={(e) => setNewBookmarkLabel(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addBookmark()}
                placeholder={`Etiqueta (posición: ${readProgress}%)`}
                className="flex-1 text-xs px-3 py-2 rounded-xl border border-black/[0.08] bg-white focus:outline-none focus:ring-2 focus:ring-[var(--color-ink-muted)]/40"
              />
              <button onClick={addBookmark} className="px-3 py-2 rounded-xl bg-[var(--color-ink-muted)] text-white text-xs font-bold">
                Guardar
              </button>
              <button onClick={() => setAddingBookmark(false)} className="px-3 py-2 rounded-xl bg-zinc-100 text-zinc-600 text-xs font-bold">
                Cancelar
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAddingBookmark(true)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--color-ink-muted)]/10 border border-[var(--color-ink-muted)]/20 text-[var(--color-ink-muted)] text-xs font-semibold hover:bg-[var(--color-ink-muted)]/20 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Añadir marcador aquí ({readProgress}%)
            </button>
          )}

          {/* Bookmark List */}
          {bookmarks.length === 0 ? (
            <p className="text-xs text-zinc-400 text-center py-2">
              Sin marcadores. Desplázate al punto que quieras y pulsa «Añadir marcador».
            </p>
          ) : (
            <ul className="space-y-2">
              {bookmarks.map((bm) => (
                <li key={bm.id} className="flex items-center gap-2 group">
                  <button
                    onClick={() => jumpToBookmark(bm.scrollY)}
                    className="flex-1 flex items-center gap-2 text-left px-3 py-2 rounded-xl hover:bg-[var(--color-ink-muted)]/10 transition-colors"
                  >
                    <Bookmark className="w-3.5 h-3.5 text-[var(--color-ink-muted)] shrink-0" />
                    <span className="text-xs font-semibold text-[var(--color-ink)] truncate">{bm.label}</span>
                    <span className="ml-auto text-[10px] text-zinc-400 whitespace-nowrap">
                      {new Date(bm.createdAt).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })}
                    </span>
                  </button>
                  <button
                    onClick={() => removeBookmark(bm.id)}
                    className="opacity-0 group-hover:opacity-100 text-zinc-300 hover:text-[var(--color-bad)] transition-all p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Reset scroll */}
          <button
            onClick={resetScroll}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-600 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Volver al inicio
          </button>
        </div>
      )}

      {/* ── Comment Panel ────────────────────────────────────────────── */}
      {showCommentPanel && (
        <div className="system-card rounded-lg p-5 border border-[var(--color-accent)]/20 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <StickyNote className="w-4 h-4 text-[var(--color-accent)]" />
              <span className="text-sm font-bold text-[var(--color-ink)]">Mis Notas de Estudio</span>
            </div>
            <button onClick={() => setShowCommentPanel(false)} className="text-zinc-400 hover:text-zinc-600">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Anota esquemas, reglas mnemotécnicas o dudas aquí..."
              rows={8}
              className="w-full text-xs px-4 py-3 rounded-xl border border-black/[0.08] bg-white focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/40 resize-y leading-relaxed shadow-inner"
            />
            <div className="flex justify-end">
              <button
                onClick={saveNotes}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--color-accent)] text-white text-xs font-bold hover:bg-[var(--color-accent-hover)] transition-colors "
              >
                Guardar Notas en la Nube
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── TOC Panel ───────────────────────────────────────────────── */}
      {showTOC && headings.length > 0 && (
        <div className="system-card rounded-lg p-5 border border-black/[0.06] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlignJustify className="w-4 h-4 text-zinc-500" />
              <span className="text-sm font-bold text-[var(--color-ink)]">Índice del tema</span>
            </div>
            <button onClick={() => setShowTOC(false)} className="text-zinc-400 hover:text-zinc-600">
              <X className="w-4 h-4" />
            </button>
          </div>
          <nav className="space-y-1 max-h-72 overflow-y-auto pr-1">
            {headings.map((h) => (
              <button
                key={h.id}
                onClick={() => {
                  document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  setShowTOC(false);
                }}
                className={`block text-left w-full text-xs hover:text-[var(--color-accent)] transition-colors py-1 ${
                  h.level === 2 ? 'font-semibold text-[var(--color-ink)]' : 'pl-4 text-zinc-500'
                }`}
              >
                {h.text}
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* ── Restored position notice ─────────────────────────────────── */}
      {readProgress > 5 && readProgress < 100 && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-[var(--color-accent)]/[0.07] border border-[var(--color-accent)]/20 text-xs">
          <BookOpen className="w-4 h-4 text-[var(--color-accent)] shrink-0" />
          <span className="text-zinc-700">
            Posición restaurada de la nube — estás en el <strong className="text-[var(--color-accent)]">{readProgress}%</strong> del tema.
          </span>
          <button onClick={resetScroll} className="ml-auto text-[var(--color-accent)] font-semibold hover:underline whitespace-nowrap">
            Ir al inicio
          </button>
        </div>
      )}

      {/* ── Main Topic Card ───────────────────────────────────────────── */}
      <div className="system-card p-6 md:p-10 rounded-xl space-y-6">
        {/* Header */}
        <div className="space-y-3 border-b border-black/[0.06] pb-6">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-black/[0.05] text-zinc-700 border border-black/[0.06]">
              {topic.block}
            </span>
            <div className="flex items-center gap-1 text-xs text-zinc-400 font-medium">
              <Clock className="w-3.5 h-3.5 text-zinc-400" />
              <span>~{(topic as any).readingTimeMinutes ?? '—'} min</span>
            </div>
            {/* Progress indicator */}
            <div className="ml-auto flex items-center gap-2">
              <div className="w-20 h-2 bg-[var(--color-highlight)] border border-[var(--color-accent)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--color-accent)] rounded-full transition-all"
                  style={{ width: `${readProgress}%` }}
                />
              </div>
              <span className="text-[10px] font-bold text-zinc-400">{readProgress}%</span>
            </div>
          </div>

          <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--color-ink)] tracking-tight leading-snug">
            {topic.title}
          </h1>
        </div>

        {/* Content */}
        <div ref={contentRef}>
          <NativeTopicRenderer content={topic.content} />
        </div>
      </div>

      {/* ── Footer Navigation ────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-4 pt-2">
        {prevTopic ? (
          <Link
            href={`/temario/${prevTopic.id}`}
            className="system-card p-4 rounded-lg flex items-center gap-3 max-w-[48%] group"
          >
            <ChevronLeft className="w-5 h-5 text-[var(--color-accent)] group-hover:-translate-x-0.5 transition-transform" />
            <div className="text-left overflow-hidden">
              <div className="text-[10px] text-zinc-400  font-semibold">Anterior</div>
              <div className="text-xs font-bold text-[var(--color-ink)] truncate">{prevTopic.title}</div>
            </div>
          </Link>
        ) : <div />}

        {nextTopic ? (
          <Link
            href={`/temario/${nextTopic.id}`}
            className="system-card p-4 rounded-lg flex items-center gap-3 max-w-[48%] ml-auto group"
          >
            <div className="text-right overflow-hidden">
              <div className="text-[10px] text-zinc-400  font-semibold">Siguiente</div>
              <div className="text-xs font-bold text-[var(--color-ink)] truncate">{nextTopic.title}</div>
            </div>
            <ChevronRight className="w-5 h-5 text-[var(--color-accent)] group-hover:translate-x-0.5 transition-transform" />
          </Link>
        ) : <div />}
      </div>
    </div>
  );
}
