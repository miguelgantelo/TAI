import type { Metadata } from 'next';
import { Suspense } from 'react';
import LoginMarketing from '@/components/login/LoginMarketing';
import LoginForm from '@/components/login/LoginForm';

export const metadata: Metadata = {
  title: 'Prepara la oposición TAI gratis',
  description: 'Temario, más de 6.900 preguntas oficiales con explicación, simulacros con temporizador y flashcards para la oposición de Técnico Auxiliar de Informática de la AGE. Gratis.',
  alternates: { canonical: 'https://taioposicion.com/login' },
};

export default function LoginPage() {
  return (
    <div className="min-h-[90vh] flex flex-col items-center justify-center py-8 px-4 sm:px-6 gap-8">
      <LoginMarketing />
      <Suspense
        fallback={
          <div className="min-h-[40vh] flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  );
}
