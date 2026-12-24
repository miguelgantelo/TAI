'use client';

import { useState, useEffect } from 'react';

const presets = [10, 20, 30];

export default function DonateWidget() {
  const [amount, setAmount] = useState(10);
  const [custom, setCustom] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const displayAmount = custom ? parseInt(custom) || 0 : amount;

  const handleDonate = async () => {
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: displayAmount * 100 }),
      });

      if (!response.ok) {
        throw new Error('Checkout failed');
      }

      const { sessionId } = await response.json();

      if (!window.Stripe) throw new Error('Stripe not initialized');

      const stripe = window.Stripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);
      const result = await stripe.redirectToCheckout({ sessionId });

      if (result.error) {
        setError(result.error.message);
      }
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Load Stripe.js from CDN
    const script = document.createElement('script');
    script.src = 'https://js.stripe.com/v3/';
    script.async = true;
    document.body.appendChild(script);
    return () => document.body.removeChild(script);
  }, []);

  return (
    <div className="space-y-4 p-6 bg-white rounded-lg ">
      <h2 className="text-2xl font-bold">Apóyanos</h2>
      <p className="text-zinc-600">Tu donación nos ayuda a mantener esta plataforma gratuita.</p>

      <div className="grid grid-cols-3 gap-2">
        {presets.map((preset) => (
          <button
            key={preset}
            onClick={() => {
              setAmount(preset);
              setCustom('');
            }}
            className={`px-4 py-2 rounded font-semibold transition-all ${
              amount === preset && !custom
                ? 'bg-[var(--color-accent)] text-white'
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
            }`}
          >
            {preset}€
          </button>
        ))}
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-700 mb-2">
          Cantidad personalizada (€)
        </label>
        <input
          type="number"
          min="1"
          value={custom}
          onChange={(e) => {
            setCustom(e.target.value);
            setAmount(0);
          }}
          placeholder="Ingresa cantidad"
          className="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
        />
      </div>

      <div className="flex items-center justify-between">
        <span className="text-lg font-semibold">Total: {displayAmount}€</span>
        <button
          onClick={handleDonate}
          disabled={displayAmount < 1 || loading}
          className={`px-6 py-2 rounded font-semibold text-white transition-all ${
            loading || displayAmount < 1
              ? 'bg-zinc-400 cursor-not-allowed'
              : 'bg-[var(--color-accent)] hover:bg-[var(--color-accent)]'
          }`}
        >
          {loading ? 'Procesando...' : 'Donar'}
        </button>
      </div>

      {error && <p className="text-[var(--color-bad)] text-sm">{error}</p>}
    </div>
  );
}
