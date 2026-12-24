'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ArrowLeft, 
  ChevronLeft, 
  ChevronRight, 
  Flag,
  Pause,
  Play,
  Grid,
  X
} from 'lucide-react';
import questionsData from '@/data/questions.json';

interface Question {
  id: string;
  topicId: string;
  block: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  source: string;
}

function TestExecutionContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const mode = searchParams.get('mode') || 'random';
  const topicParam = searchParams.get('topic');
  const blockParam = searchParams.get('block');

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [timeLeft, setTimeLeft] = useState<number>(100 * 60);
  const [isFinished, setIsFinished] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isGridOpen, setIsGridOpen] = useState(false);
  const [noQuestions, setNoQuestions] = useState(false);
  
  // Touch swipe state
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const minSwipeDistance = 50;

  const [scoreData, setScoreData] = useState<{
    correct: number;
    incorrect: number;
    unanswered: number;
    netScore: number;
    scorePercent: number;
    passed: boolean;
  } | null>(null);

  useEffect(() => {
    async function loadQuestions() {
      let filtered = [...questionsData];

      if (mode === 'topic' && topicParam) {
        filtered = filtered.filter(q => q.topicId === topicParam);
      } else if (blockParam && blockParam !== 'Todos') {
        filtered = filtered.filter(q => q.block === blockParam);
      } else if (mode === 'errors') {
        try {
          const res = await fetch('/api/tests/failed');
          if (res.ok) {
            const data = await res.json();
            if (data.failed) {
              const errorIds = data.failed.filter((f: any) => !f.resolved).map((f: any) => f.question_id);
              filtered = filtered.filter(q => errorIds.includes(q.id));
            }
          }
        } catch (e) {
          console.error("Error fetching failed questions", e);
        }
      }

      const shuffled = filtered.sort(() => 0.5 - Math.random());

      let selected: Question[] = [];
      if (mode === 'simulacro') {
        selected = shuffled.slice(0, 85);
      } else if (mode === 'random') {
        selected = shuffled.slice(0, 20);
      } else if (mode === 'errors') {
        // Use all error questions, no fallback
        selected = shuffled;
      } else {
        selected = shuffled.slice(0, 40);
      }

      // Handle empty questions
      if (selected.length === 0) {
        if (mode === 'errors') {
          // Don't fallback to random — show the empty state
          setNoQuestions(true);
          return;
        }
        selected = questionsData.slice(0, 20);
      }

      // Set timer based on mode and number of questions
      if (mode === 'simulacro') {
        setTimeLeft(100 * 60); // 100 minutes official
      } else {
        // 2 minutes per question for all other modes
        setTimeLeft(selected.length * 2 * 60);
      }

      setQuestions(selected);
    }
    
    loadQuestions();
  }, [mode, topicParam, blockParam]);

  useEffect(() => {
    if (isFinished || isPaused) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          finishTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isFinished, isPaused]);

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEndHandler = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe && currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
    if (isRightSwipe && currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const selectAnswer = (optionIdx: number) => {
    if (isFinished) return;
    setUserAnswers(prev => ({
      ...prev,
      [currentIndex]: optionIdx
    }));
  };

  const toggleFlag = () => {
    setFlagged(prev => ({
      ...prev,
      [currentIndex]: !prev[currentIndex]
    }));
  };

  const finishTest = async () => {
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;
    const failedIds: string[] = [];
    const correctIds: string[] = [];

    questions.forEach((q, idx) => {
      const ans = userAnswers[idx];
      if (ans === undefined) {
        unanswered++;
      } else if (ans === q.correctAnswer) {
        correct++;
        correctIds.push(q.id);
      } else {
        incorrect++;
        failedIds.push(q.id);
      }
    });

    const net = Math.max(0, correct - (incorrect / 3));
    const maxScore = questions.length;
    const scorePercent = Math.round((net / maxScore) * 100);
    const passed = scorePercent >= 50;

    const summary = {
      correct,
      incorrect,
      unanswered,
      netScore: Math.round(net * 100) / 100,
      scorePercent,
      passed
    };

    setScoreData(summary);
    setIsFinished(true);
    setIsGridOpen(false);

    try {
      await fetch('/api/tests/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          scorePercent,
          netScore: summary.netScore,
          totalQuestions: questions.length,
          failedIds,
          correctIds
        })
      });
    } catch (e) {
      console.error("Failed to save history", e);
    }

    if (passed) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    }
  };

  if (noQuestions) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-20 space-y-6 max-w-md mx-auto">
        <div className="w-16 h-16 rounded-lg bg-[var(--color-ink-muted)]/10 flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8 text-[var(--color-ink-muted)]" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-[var(--color-ink)]">¡Sin errores pendientes!</h2>
          <p className="text-sm text-zinc-500 leading-relaxed">
            No tienes preguntas falladas sin resolver en tu cuaderno de errores. Sigue haciendo tests para llenar tu cuaderno.
          </p>
        </div>
        <Link
          href="/examenes"
          className="px-6 py-3 rounded-xl bg-[var(--color-accent)] text-white text-sm font-bold hover:bg-[var(--color-accent-hover)] transition-colors"
        >
          Hacer un test nuevo
        </Link>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-20 space-y-4">
        <div className="w-8 h-8 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
        <p className="text-zinc-500 text-sm">Cargando preguntas...</p>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const renderGridModal = () => (
    <div className={`fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4 bg-black/40 backdrop-blur-sm transition-opacity ${isGridOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
      <div className={`bg-[var(--color-paper)] w-full sm:max-w-md rounded-t-3xl sm:rounded-xl p-6  transform transition-transform ${isGridOpen ? 'translate-y-0' : 'translate-y-full sm:scale-95'}`}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-[var(--color-ink)]">Mapa del Examen</h3>
          <button onClick={() => setIsGridOpen(false)} className="p-2 bg-black/[0.05] rounded-full text-zinc-500 hover:text-black">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="grid grid-cols-6 sm:grid-cols-8 gap-2 overflow-y-auto max-h-[50vh] pb-8 content-start">
          {questions.map((_, idx) => {
            const isAns = userAnswers[idx] !== undefined;
            const isCur = idx === currentIndex;
            const isFlg = flagged[idx];
            return (
              <button
                key={idx}
                onClick={() => { setCurrentIndex(idx); setIsGridOpen(false); }}
                className={`aspect-square rounded-xl text-xs font-semibold flex items-center justify-center transition-all ${
                  isCur
                    ? 'bg-[var(--color-accent)] text-white ring-2 ring-[var(--color-accent)]/30'
                    : isFlg
                    ? 'bg-[var(--color-ink-muted)]/20 text-[var(--color-ink-muted)] border border-[var(--color-ink-muted)]/30'
                    : isAns
                    ? 'bg-zinc-200 text-[var(--color-ink)]'
                    : 'bg-white border border-black/[0.08] text-zinc-400 hover:bg-zinc-50'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-20 md:pb-0">
      {renderGridModal()}
      
      {/* Top Controls Bar */}
      <div className="system-card p-4 rounded-lg flex items-center justify-between gap-2 md:gap-4 flex-wrap">
        <button
          onClick={() => router.push('/examenes')}
          className="inline-flex items-center gap-1 md:gap-2 text-xs font-semibold text-zinc-500 hover:text-[var(--color-ink)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="sr-only sm:not-sr-only">Salir</span>
        </button>

        {/* Timer & Pause */}
        <div className="flex items-center gap-1">
          <div className={`flex items-center gap-2 px-3.5 py-1.5 rounded-l-xl text-sm font-semibold font-mono ${isPaused ? 'bg-[var(--color-paper)] text-[var(--color-accent)]' : 'bg-black/[0.04] text-[var(--color-ink)]'}`}>
            <Clock className="w-4 h-4" />
            <span>{formatTime(timeLeft)}</span>
          </div>
          {!isFinished && (
            <button 
              onClick={() => setIsPaused(!isPaused)} 
              className={`p-1.5 rounded-r-xl transition-colors ${isPaused ? 'bg-[var(--color-paper)] text-[var(--color-accent)] hover:bg-[var(--color-paper)]' : 'bg-black/[0.04] text-zinc-600 hover:text-black hover:bg-black/[0.08]'}`}
              title={isPaused ? "Reanudar" : "Pausar"}
            >
              {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
            </button>
          )}
        </div>
        
        {!isFinished && (
          <button
            onClick={() => setIsGridOpen(true)}
            className="md:hidden flex items-center gap-1 px-3 py-1.5 rounded-xl bg-black/[0.04] text-zinc-700 text-xs font-semibold"
          >
            <Grid className="w-4 h-4" />
            <span className="sr-only sm:not-sr-only">Mapa</span>
          </button>
        )}

        {!isFinished && (
          <button
            onClick={finishTest}
            className="px-3 md:px-4 py-1.5 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white text-xs font-bold shadow-sm transition-all"
          >
            Finalizar
          </button>
        )}
      </div>

      {/* Main Execution / Results Screen */}
      {!isFinished ? (
        <div className="relative">
          {/* Pause Overlay */}
          {isPaused && (
            <div className="absolute inset-0 z-10 bg-white/80 backdrop-blur-md rounded-xl flex flex-col items-center justify-center gap-4 border border-black/[0.08]">
              <div className="w-16 h-16 bg-[var(--color-paper)] rounded-full flex items-center justify-center">
                <Pause className="w-8 h-8 text-[var(--color-accent)]" />
              </div>
              <h2 className="text-xl font-bold text-[var(--color-ink)]">Examen en Pausa</h2>
              <p className="text-zinc-500 text-sm">El cronómetro está detenido y las preguntas ocultas.</p>
              <button
                onClick={() => setIsPaused(false)}
                className="mt-4 px-6 py-2.5 rounded-xl bg-[var(--color-accent)] text-white font-bold hover:bg-[var(--color-accent-hover)] shadow-sm transition-colors"
              >
                Reanudar Examen
              </button>
            </div>
          )}

          <div 
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEndHandler}
            className={`system-card p-6 md:p-8 rounded-xl space-y-6 transition-opacity ${isPaused ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}
          >
            {/* Question Meta Header */}
            <div className="flex items-center justify-between border-b border-black/[0.06] pb-4">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[var(--color-highlight)] text-black border border-[var(--color-accent)]">
                  Pregunta {currentIndex + 1} de {questions.length}
                </span>
                <span className="text-xs text-zinc-500 line-clamp-1 max-w-[200px] sm:max-w-full" title={currentQ.block}>{currentQ.block}</span>
              </div>

              <button
                onClick={toggleFlag}
                className={`p-2 rounded-xl transition-colors ${
                  flagged[currentIndex]
                    ? 'bg-[var(--color-ink-muted)]/15 text-[var(--color-ink-muted)]'
                    : 'bg-black/[0.04] text-zinc-400 hover:text-zinc-700'
                }`}
                title="Marcar para revisión"
              >
                <Flag className="w-4 h-4" />
              </button>
            </div>

            {/* Question Prompt */}
            <div className="space-y-4">
              <h2 className="text-lg md:text-xl font-bold text-[var(--color-ink)] leading-relaxed">
                {currentQ.question}
              </h2>

              {/* Options List */}
              <div className="space-y-2.5 pt-2">
                {currentQ.options.map((opt, optIdx) => {
                  const isSelected = userAnswers[currentIndex] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      onClick={() => selectAnswer(optIdx)}
                      className={`w-full p-4 rounded-lg border text-left text-sm md:text-base font-medium transition-all flex items-center justify-between ${
                        isSelected
                          ? 'bg-[var(--color-highlight)] border-[var(--color-accent)] text-black font-semibold ring-1 ring-[var(--color-accent)]'
                          : 'bg-white border-black/[0.08] text-zinc-800 hover:bg-zinc-50 active:bg-zinc-100'
                      }`}
                    >
                      <span className="pr-4">{opt}</span>
                      <div className={`shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-[11px] font-bold ${
                        isSelected ? 'bg-[var(--color-accent)] text-white border-[var(--color-accent)]' : 'border-zinc-300 text-zinc-400'
                      }`}>
                        {String.fromCharCode(65 + optIdx)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Question Navigation Controls */}
            <div className="flex items-center justify-between pt-4 border-t border-black/[0.06]">
              <button
                onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                className="px-4 py-2 rounded-xl bg-black/[0.05] text-zinc-700 text-xs font-semibold disabled:opacity-40 flex items-center gap-1 active:bg-black/[0.1] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" /> Anterior
              </button>

              {/* Desktop Question Quick Selector Grid */}
              <div className="hidden md:flex gap-1 overflow-x-auto max-w-[400px] p-1">
                {questions.map((_, idx) => {
                  const isAns = userAnswers[idx] !== undefined;
                  const isCur = idx === currentIndex;
                  const isFlg = flagged[idx];
                  return (
                    <button
                      key={idx}
                      onClick={() => setCurrentIndex(idx)}
                      className={`shrink-0 w-8 h-8 rounded-lg text-xs font-semibold flex items-center justify-center transition-all ${
                        isCur
                          ? 'bg-[var(--color-accent)] text-white ring-2 ring-[var(--color-accent)]/30'
                          : isFlg
                          ? 'bg-[var(--color-ink-muted)]/20 text-[var(--color-ink-muted)]'
                          : isAns
                          ? 'bg-zinc-200 text-[var(--color-ink)]'
                          : 'bg-black/[0.04] text-zinc-400 hover:bg-black/[0.08]'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setCurrentIndex(prev => Math.min(questions.length - 1, prev + 1))}
                disabled={currentIndex === questions.length - 1}
                className="px-4 py-2 rounded-xl bg-black/[0.05] text-zinc-700 text-xs font-semibold disabled:opacity-40 flex items-center gap-1 active:bg-black/[0.1] transition-colors"
              >
                Siguiente <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="md:hidden text-center mt-2 opacity-50 text-[10px]  font-bold  text-zinc-400">
              {currentIndex > 0 ? '← Desliza ' : ''}Desliza para cambiar{currentIndex < questions.length - 1 ? ' →' : ''}
            </div>
          </div>
        </div>
      ) : (
        /* Results Breakdown Screen */
        <div className="space-y-8">
          {/* Result Banner */}
          <div className={`p-8 rounded-xl border flex flex-col md:flex-row items-center justify-between gap-6 ${
            scoreData?.passed
              ? 'bg-[var(--color-ok)]/10 border-[var(--color-ok)]/30'
              : 'bg-[var(--color-bad)]/10 border-[var(--color-bad)]/30'
          }`}>
            <div className="space-y-2 text-center md:text-left">
              <span className={`px-3 py-1 rounded-full text-xs font-bold   inline-block ${
                scoreData?.passed ? 'bg-[var(--color-ok)]/20 text-[var(--color-ok)]' : 'bg-[var(--color-bad)]/20 text-[var(--color-bad)]'
              }`}>
                {scoreData?.passed ? '¡Apto! - Examen Superado' : 'No Apto - Necesita Repaso'}
              </span>
              <h2 className="text-3xl font-extrabold text-[var(--color-ink)]">
                Nota Ponderada: <span className="text-[var(--color-accent)]">{scoreData?.netScore}</span> / {questions.length}
              </h2>
              <p className="text-zinc-600 text-xs">
                Aciertos: {scoreData?.correct} | Fallos: {scoreData?.incorrect} | Blancas: {scoreData?.unanswered}
              </p>
            </div>

            <div className="text-center p-6 rounded-lg bg-white border border-black/[0.08] min-w-[160px] shadow-sm">
              <div className="text-4xl font-extrabold text-[var(--color-ink)]">{scoreData?.scorePercent}%</div>
              <div className="text-xs text-zinc-500 mt-1">Porcentaje Global</div>
            </div>
          </div>

          {/* Detailed Question Review List */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-[var(--color-ink)]">Revisión Detallada de Preguntas</h3>

            {questions.map((q, idx) => {
              const userAns = userAnswers[idx];
              const isCorrect = userAns === q.correctAnswer;
              const isUnanswered = userAns === undefined;

              return (
                <div
                  key={q.id}
                  className={`p-6 rounded-lg border space-y-3 ${
                    isCorrect
                      ? 'bg-[var(--color-ok)]/5 border-[var(--color-ok)]/30'
                      : isUnanswered
                      ? 'bg-white border-black/[0.08]'
                      : 'bg-[var(--color-bad)]/5 border-[var(--color-bad)]/30'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
                    <h4 className="text-sm font-bold text-[var(--color-ink)]">
                      {idx + 1}. {q.question}
                    </h4>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold self-start sm:self-auto shrink-0 ${
                      isCorrect
                        ? 'bg-[var(--color-ok)]/20 text-[var(--color-ok)]'
                        : isUnanswered
                        ? 'bg-zinc-200 text-zinc-600'
                        : 'bg-[var(--color-bad)]/20 text-[var(--color-bad)]'
                    }`}>
                      {isCorrect ? 'Correcta' : isUnanswered ? 'No contestada' : 'Incorrecta'}
                    </span>
                  </div>

                  {/* Options */}
                  <div className="space-y-1.5 pt-2">
                    {q.options.map((opt, optIdx) => {
                      const isUserChoice = userAns === optIdx;
                      const isCorrectChoice = q.correctAnswer === optIdx;

                      return (
                        <div
                          key={optIdx}
                          className={`p-3 rounded-xl text-xs sm:text-sm font-medium border flex items-center justify-between ${
                            isCorrectChoice
                              ? 'bg-[var(--color-ok)]/15 border-[var(--color-ok)]/40 text-[var(--color-ink)] font-semibold'
                              : isUserChoice
                              ? 'bg-[var(--color-bad)]/15 border-[var(--color-bad)]/40 text-[var(--color-ink)] font-semibold'
                              : 'bg-white border-black/[0.06] text-zinc-600'
                          }`}
                        >
                          <span className="pr-3">{opt}</span>
                          {isCorrectChoice && <CheckCircle2 className="w-5 h-5 text-[var(--color-ok)] shrink-0" />}
                          {isUserChoice && !isCorrectChoice && <XCircle className="w-5 h-5 text-[var(--color-bad)] shrink-0" />}
                        </div>
                      );
                    })}
                  </div>

                  {/* Explanation */}
                  {q.explanation && (
                    <div className="mt-3 p-3 rounded-xl bg-[var(--color-accent)]/5 border border-[var(--color-accent)]/20 text-xs sm:text-sm text-[var(--color-accent)] leading-relaxed">
                      <strong>Justificación:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TestExecutionPage() {
  return (
    <Suspense fallback={<div className="text-center py-12 text-zinc-400">Cargando preguntas del examen...</div>}>
      <TestExecutionContent />
    </Suspense>
  );
}
