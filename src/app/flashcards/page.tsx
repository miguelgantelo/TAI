'use client';

import React, { useState, useEffect } from 'react';
import { RotateCw, CheckCircle, Brain, LogIn } from 'lucide-react';
import flashcardsData from '@/data/flashcards.json';
import { getFlashcardProgress, saveFlashcardProgress, SM2Progress } from './actions';
import { useRouter } from 'next/navigation';

// A partir de esta longitud, el texto va más pequeño y alineado a la izquierda
const LONG_CARD_CHARS = 180;

export default function FlashcardsPage() {
  const router = useRouter();
  const [dueCards, setDueCards] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isAuthError, setIsAuthError] = useState(false);
  const [stats, setStats] = useState({ new: 0, review: 0, done: 0 });

  useEffect(() => {
    async function loadData() {
      try {
        const progressMap = await getFlashcardProgress();
        if (!progressMap) {
          setIsAuthError(true);
          setIsLoaded(true);
          return;
        }

        const today = new Date().toISOString().split('T')[0];
        const cardsToStudy = [];
        let newCount = 0;
        let reviewCount = 0;
        let doneCount = 0;

        for (const card of flashcardsData) {
          const p = progressMap[card.id];
          if (!p) {
            cardsToStudy.push({ ...card, progress: null });
            newCount++;
          } else {
            const reviewDate = p.nextReviewDate.split('T')[0];
            if (reviewDate <= today) {
              cardsToStudy.push({ ...card, progress: p });
              reviewCount++;
            } else {
              doneCount++;
            }
          }
        }

        const shuffled = cardsToStudy.sort(() => Math.random() - 0.5);
        setDueCards(shuffled);
        setStats({ new: newCount, review: reviewCount, done: doneCount });
        setIsLoaded(true);
      } catch (e) {
        console.error("Error loading flashcards:", e);
        setIsAuthError(true);
        setIsLoaded(true);
      }
    }
    loadData();
  }, []);

  const calculateSM2 = (quality: number, prev: SM2Progress | null): SM2Progress => {
    let interval = prev ? prev.interval : 0;
    let repetitions = prev ? prev.repetitions : 0;
    let easeFactor = prev ? prev.easeFactor : 2.5;

    if (quality >= 3) {
      if (repetitions === 0) {
        interval = 1;
      } else if (repetitions === 1) {
        interval = 6;
      } else {
        interval = Math.round(interval * easeFactor);
      }
      repetitions++;
    } else {
      repetitions = 0;
      interval = 1;
    }

    easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    if (easeFactor < 1.3) easeFactor = 1.3;

    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + interval);

    return {
      interval,
      repetitions,
      easeFactor,
      nextReviewDate: nextDate.toISOString()
    };
  };

  const handleRating = async (quality: number) => {
    const currentCard = dueCards[currentIndex];
    const newProgress = calculateSM2(quality, currentCard.progress);

    setIsFlipped(false);

    try {
      await saveFlashcardProgress(currentCard.id, newProgress);
    } catch (e) {
      console.error("Error saving progress:", e);
    }

    if (quality < 3) {
      setDueCards(prev => [...prev, { ...currentCard, progress: newProgress }]);
    }
    
    setStats(prev => ({
      ...prev,
      done: prev.done + 1,
      new: currentCard.progress ? prev.new : Math.max(0, prev.new - 1),
      review: currentCard.progress ? Math.max(0, prev.review - 1) : prev.review
    }));
    
    setCurrentIndex(prev => prev + 1);
  };

  if (!isLoaded) {
    return <div className="text-center py-20 text-zinc-500">Cargando mazo de estudio...</div>;
  }

  if (isAuthError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-[var(--color-highlight)] rounded-full flex items-center justify-center">
          <LogIn className="w-10 h-10 text-[var(--color-accent)]" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[var(--color-ink)]">Inicia sesión para continuar</h2>
          <p className="text-zinc-500 mt-2 max-w-md mx-auto">Tus repasos se guardan en la nube para asegurar que nunca pierdas tu progreso. Por favor, inicia sesión.</p>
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

  const isComplete = currentIndex >= dueCards.length;

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-8">
      {/* Header & Stats */}
      <div className="system-card p-6 rounded-xl">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-extrabold text-[var(--color-ink)] flex items-center gap-2">
            <Brain className="w-6 h-6 text-[var(--color-accent)]" />
            Repaso Espaciado (SM-2)
          </h1>
        </div>
        
        <div className="flex items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--color-paper)] text-[var(--color-accent)]">
            <span>Nuevas: {stats.new}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--color-paper)] text-[var(--color-accent)]">
            <span>Repaso: {stats.review}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--color-ok)]/5 text-[var(--color-ok)]">
            <span>Completadas: {stats.done}</span>
          </div>
        </div>
      </div>

      {isComplete ? (
        <div className="system-card p-12 rounded-xl text-center space-y-4">
          <div className="w-20 h-20 bg-[var(--color-ok)]/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-[var(--color-ok)]" />
          </div>
          <h2 className="text-2xl font-bold text-[var(--color-ink)]">¡Todo al día!</h2>
          <p className="text-zinc-500">Has repasado todas las tarjetas programadas para hoy. Vuelve mañana para continuar consolidando tu memoria.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Card Meta */}
          <div className="flex justify-between items-center px-2 text-xs font-bold text-zinc-400">
            <span>Tarjeta {currentIndex + 1} de {dueCards.length}</span>
            <span className="text-[var(--color-accent)]">{dueCards[currentIndex].category}</span>
          </div>

          {/* 3D Flip Card */}
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="w-full min-h-[350px] cursor-pointer perspective-1000"
          >
            <div className={`grid w-full min-h-[350px] rounded-xl transition-transform duration-500 transform-style-3d shadow-sm ${
              isFlipped ? 'rotate-y-180' : ''
            }`}>
              {/* Front Face */}
              <div className="[grid-area:1/1] min-w-0 bg-white p-6 md:p-8 rounded-xl border border-black/[0.08] flex flex-col justify-between backface-hidden">
                <div className="text-xs text-[var(--color-accent)] font-bold  ">Pregunta</div>
                <div className={`${dueCards[currentIndex].front.length > LONG_CARD_CHARS ? 'text-base md:text-lg' : 'text-xl md:text-2xl text-center'} font-bold text-[var(--color-ink)] py-8 leading-relaxed`}>
                  {dueCards[currentIndex].front}
                </div>
                <div className="text-center text-xs text-zinc-400 flex items-center justify-center gap-2">
                  <RotateCw className="w-4 h-4 text-[var(--color-accent)]" />
                  <span>Toca para ver respuesta</span>
                </div>
              </div>

              {/* Back Face */}
              <div className="[grid-area:1/1] min-w-0 bg-[var(--color-paper)] p-6 md:p-8 rounded-xl border border-[var(--color-accent)]/30 flex flex-col justify-between backface-hidden rotate-y-180">
                <div className="text-xs text-[var(--color-accent)] font-bold  ">Respuesta</div>
                <div className={`${dueCards[currentIndex].back.length > LONG_CARD_CHARS ? 'text-sm md:text-base' : 'text-base md:text-lg font-semibold text-center'} text-[var(--color-ink)] py-6 leading-relaxed whitespace-pre-line`}>
                  {dueCards[currentIndex].back.replace('**Explicación:**', 'Explicación:')}
                </div>
                <div className="text-center text-xs text-zinc-500 font-semibold">
                  Evalúa tu recuerdo
                </div>
              </div>
            </div>
          </div>

          {/* Assessment Controls */}
          {isFlipped && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                onClick={(e) => { e.stopPropagation(); handleRating(1); }}
                className="flex-1 py-4 rounded-lg bg-[var(--color-bad)] text-white text-xs font-bold  hover:bg-[var(--color-bad)] transition-all"
              >
                Difícil<br/><span className="text-[10px] opacity-80">&lt; 1 día</span>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleRating(3); }}
                className="flex-1 py-4 rounded-lg bg-[var(--color-ink-muted)] text-white text-xs font-bold  hover:bg-[var(--color-ink-muted)] transition-all"
              >
                Normal<br/><span className="text-[10px] opacity-80">
                  {dueCards[currentIndex].progress?.repetitions ? 'Días variados' : '1 día'}
                </span>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleRating(5); }}
                className="flex-1 py-4 rounded-lg bg-[var(--color-ok)] text-white text-xs font-bold  hover:bg-[var(--color-ok)] transition-all"
              >
                Fácil<br/><span className="text-[10px] opacity-80">
                  {dueCards[currentIndex].progress?.repetitions ? 'Mayor plazo' : '6 días'}
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
