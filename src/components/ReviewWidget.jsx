'use client';

import { useState, useRef, useEffect } from 'react';
import { Star, Send, ChevronLeft } from 'lucide-react';

export default function ReviewWidget() {
  const [mounted, setMounted] = useState(false);
  const [state, setState] = useState('closed'); // closed | expanded | fullOpen
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleMouseLeave = () => {
    if (state === 'expanded' || state === 'fullOpen') {
      const delay = state === 'fullOpen' ? 3000 : 0;
      timerRef.current = setTimeout(() => {
        setState('closed');
        setRating(0);
        setComment('');
      }, delay);
    }
  };

  const handleMouseEnter = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (state === 'closed') {
      setState('expanded');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, comment }),
      });

      if (!response.ok) throw new Error('Submit failed');

      setSuccess(true);
      setRating(0);
      setComment('');
      setTimeout(() => {
        setSuccess(false);
        setState('closed');
      }, 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-[7%] right-0 z-40 flex flex-col pointer-events-none">
      {/* Card - translates to show/hide */}
      <div
        className={`pointer-events-auto transition-all duration-300 overflow-hidden rounded-l-2xl ${
          state === 'closed'
            ? 'w-80 translate-x-[288px] bg-transparent border-transparent'
            : `${state === 'expanded' ? 'w-80' : 'w-96'} translate-x-0 bg-white  border border-black/[0.08]`
        }`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Closed/Expanded state */}
        {(state === 'closed' || state === 'expanded') && (
          <div className="p-4 flex flex-col items-center justify-center gap-3 min-h-[120px] relative">
            {state === 'closed' && (
              <ChevronLeft
                className="absolute left-0 w-8 h-8 text-[var(--color-accent)]"
                style={{ animation: 'bounce-horizontal 1s infinite' }}
              />
            )}
            <h3 className="font-bold text-[var(--color-ink)] text-center text-sm">Dejar una reseña</h3>
            <button
              onClick={() => setState('fullOpen')}
              className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white px-4 py-1.5 rounded-lg font-semibold text-xs transition-all"
            >
              Reseña
            </button>
          </div>
        )}

        {/* Full open state */}
        {state === 'fullOpen' && (
          <div className="p-6">
            <h3 className="font-bold text-[var(--color-ink)] mb-4 text-lg">Tu opinión nos importa</h3>

            {success ? (
              <div className="text-center py-6">
                
                <p className="text-sm text-zinc-600">¡Gracias por tu reseña!</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-2">
                    Calificación
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= rating
                              ? 'fill-[var(--color-accent)] text-[var(--color-accent)]'
                              : 'text-zinc-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-700 block mb-2">
                    Comentario (opcional)
                  </label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Cuéntanos qué te parece..."
                    className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] resize-none"
                    rows="3"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || rating === 0}
                  className={`w-full py-2 rounded-lg text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                    loading || rating === 0
                      ? 'bg-zinc-400 cursor-not-allowed'
                      : 'bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)]'
                  }`}
                >
                  <Send className="w-4 h-4" />
                  {loading ? 'Enviando...' : 'Enviar'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
