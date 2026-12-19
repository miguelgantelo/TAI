'use client';

import React, { useState, useEffect, Suspense } from 'react';

import { useRouter, useSearchParams } from 'next/navigation';
import { authClient } from '@/lib/auth/client';
import {
  BookOpen,
  CheckSquare,
  Sparkles,
  Trophy,
  Star,
  GraduationCap,
  ArrowRight,
  Zap,
} from 'lucide-react';

const features = [
  {
    icon: BookOpen,
    title: '33 temas completos',
    desc: 'Temario oficial en Markdown, organizado por bloques y con tiempo de lectura.',
    color: 'text-[var(--color-accent)]',
    bg: 'bg-[var(--color-accent)]/10',
  },
  {
    icon: CheckSquare,
    title: '+1.500 preguntas reales',
    desc: 'Banco de preguntas de exámenes oficiales AGE con explicación justificada.',
    color: 'text-[#30d158]',
    bg: 'bg-[#30d158]/10',
  },
  {
    icon: Sparkles,
    title: 'Flashcards y esquemas',
    desc: 'Tarjetas de memoria para plazos legales, comandos y conceptos clave.',
    color: 'text-[#bf5af2]',
    bg: 'bg-[#bf5af2]/10',
  },
  {
    icon: Trophy,
    title: 'Simulacros oficiales',
    desc: '80 preguntas + temporizador real de 100 min y nota ponderada oficial.',
    color: 'text-[#ff9500]',
    bg: 'bg-[#ff9500]/10',
  },
];

function LoginPageContent() {

  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = authClient.useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);

  useEffect(() => {
    if (session) {
      router.push('/');
    }
  }, [session, router]);

  // Handle OAuth error redirects from better-auth (e.g. ?error=login_failed)
  useEffect(() => {
    const urlError = searchParams.get('error');
    if (urlError) {
      const errorMessages: Record<string, string> = {
        'login_failed': 'El inicio de sesión con Google ha fallado. Inténtalo de nuevo.',
        'oauth_error': 'Error en la autorización de Google. Vuelve a intentarlo.',
        'unauthorized': 'No tienes permiso para acceder.',
        'account_not_linked': 'Esta cuenta de Google ya está vinculada a otro usuario.',
      };
      setError(errorMessages[urlError] || `Error de autenticación: ${urlError}`);
    }
  }, [searchParams]);


  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authClient.signIn.social({
        provider: 'google',
        callbackURL: '/',
      });

      if (res?.error) {
        setError(res.error.message || 'Error al iniciar sesión con Google');
        setLoading(false);
        return;
      }

      if (res?.data?.url) {
        window.location.href = res.data.url;
      }
    } catch (err: any) {
      setError(err.message || 'Error al conectar con Google');
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Por favor, introduce email y contraseña');
      return;
    }
    if (isSignUp && !name.trim()) {
      setError('Por favor, introduce tu nombre');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      let res;
      if (isSignUp) {
        res = await authClient.signUp.email({
          email,
          password,
          name: name.trim(),
          callbackURL: '/',
        });
      } else {
        res = await authClient.signIn.email({
          email,
          password,
          callbackURL: '/',
        });
      }

      if (res?.error) {
        setError(res.error.message || 'Error en la autenticación por email');
        setLoading(false);
      } else {
        window.location.href = '/';
      }
    } catch (err: any) {
      setError(err.message || 'Error en la autenticación por email');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[90vh] flex flex-col items-center justify-center py-8 px-4 sm:px-6 gap-8">

      {/* ── Marketing Banner ── */}
      <div className="w-full max-w-2xl">
        {/* Free badge */}
        <div className="flex justify-center mb-4">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#30d158]/15 border border-[#30d158]/30 text-[#30d158] text-xs font-bold  ">
            <Star className="w-3.5 h-3.5 fill-[#30d158]" />
            100% Gratuito · Sin pago · Sin trampa
          </span>
        </div>

        <div className="text-center space-y-3 mb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--color-ink)] tracking-tight leading-tight">
            Prepara tu oposición<br />
            <span className="text-[var(--color-accent)]">TAI AGE</span> sin gastar un euro
          </h1>
          <p className="text-zinc-500 text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
            Todo lo que necesitas para aprobar la oposición a Técnico Auxiliar de Informática de la AGE, totalmente gratis y en tu bolsillo.
          </p>
        </div>

        {/* Features grid */}
        <div className="grid grid-cols-2 gap-3 mb-2">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-white rounded-lg p-4 border border-black/[0.06] shadow-sm space-y-2"
              >
                <div className={`w-8 h-8 rounded-xl ${f.bg} flex items-center justify-center`}>
                  <Icon className={`w-4 h-4 ${f.color}`} />
                </div>
                <p className="text-xs font-bold text-[var(--color-ink)] leading-snug">{f.title}</p>
                <p className="text-[11px] text-zinc-500 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Social proof */}
        <div className="flex items-center justify-center gap-2 mt-4 text-xs text-zinc-400">
          <span>Opositores como tú ya lo están usando</span>
        </div>
      </div>

      {/* ── Login Card ── */}
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-xl border border-black/[0.08]  p-7 space-y-5">
          <div className="text-center space-y-1">
            <div className="mx-auto w-12 h-12 rounded-full bg-white flex items-center justify-center  shadow-[var(--color-accent)]/30 mb-3 overflow-hidden border border-black/[0.08]">
              <img src="/logo.png" alt="TAI Oposición" className="w-full h-full object-cover" />
            </div>
            <h2 className="text-xl font-extrabold text-[var(--color-ink)]">
              {isSignUp ? 'Crea tu cuenta gratis' : 'Inicia sesión'}
            </h2>
            <p className="text-xs text-zinc-500">
              {isSignUp ? 'Sincroniza tu progreso en todos tus dispositivos' : 'Tu progreso te espera en la nube'}
            </p>
          </div>

          {error && (
            <div className="bg-[#ff3b30]/10 border border-[#ff3b30]/30 text-[#ff3b30] p-3 rounded-xl text-xs font-semibold text-center" role="alert">
              {error}
            </div>
          )}

          <div className="space-y-3">
            {/* Google */}
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              type="button"
              id="btn-google-login"
              className="w-full flex justify-center items-center gap-2.5 py-3 px-4 border border-black/[0.08] rounded-xl shadow-sm text-sm font-bold text-[var(--color-ink)] bg-white hover:bg-zinc-50 disabled:opacity-50 transition-all active:scale-[0.98]"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              {loading ? 'Conectando...' : 'Continuar con Google'}
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-zinc-100" />
              <span className="flex-shrink-0 mx-4 text-zinc-400 text-[11px] font-medium  ">o con email</span>
              <div className="flex-grow border-t border-zinc-100" />
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-2.5" noValidate>
              {isSignUp && (
                <input
                  type="text"
                  id="signup-name"
                  placeholder="Tu nombre"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                  autoComplete="name"
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/50 focus:border-[var(--color-accent)] transition-all text-sm"
                />
              )}
              <input
                type="email"
                id="email-input"
                placeholder="Correo electrónico"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                autoComplete="email"
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/50 focus:border-[var(--color-accent)] transition-all text-sm"
                required
              />
              <input
                type="password"
                id="password-input"
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/50 focus:border-[var(--color-accent)] transition-all text-sm"
                required
              />
              <button
                type="submit"
                id="btn-email-submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-[var(--color-accent)] hover:bg-[#0056b3] disabled:opacity-50 transition-all active:scale-[0.98]"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    <span>Cargando...</span>
                  </>
                ) : (
                  <>
                    <ArrowRight className="w-4 h-4" />
                    <span>{isSignUp ? 'Crear cuenta gratis' : 'Iniciar sesión'}</span>
                  </>
                )}
              </button>
            </form>

            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => { setIsSignUp(!isSignUp); setError(null); }}
                className="text-xs text-zinc-500 hover:text-[var(--color-accent)] font-medium transition-colors"
              >
                {isSignUp ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate gratis'}
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-zinc-400 mt-4 leading-relaxed px-4">
          Al acceder, aceptas que guardemos tu progreso de forma segura. No compartimos tus datos con terceros.
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[90vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <LoginPageContent />
    </Suspense>
  );
}

