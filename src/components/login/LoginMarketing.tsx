import { BookOpen, CheckSquare, Sparkles, Trophy } from 'lucide-react';

const features = [
  {
    icon: BookOpen,
    title: '34 temas completos',
    desc: 'Temario oficial en Markdown, organizado por bloques y con tiempo de lectura.',
    color: 'text-[var(--color-accent)]',
    bg: 'bg-[var(--color-accent)]/10',
  },
  {
    icon: CheckSquare,
    title: 'más de 6.900 preguntas',
    desc: 'Banco de preguntas de exámenes oficiales AGE con explicación justificada.',
    color: 'text-[var(--color-ok)]',
    bg: 'bg-[var(--color-ok)]/10',
  },
  {
    icon: Sparkles,
    title: 'Flashcards y esquemas',
    desc: 'Tarjetas de memoria para plazos legales, comandos y conceptos clave.',
    color: 'text-[var(--color-accent)]',
    bg: 'bg-[var(--color-accent)]/10',
  },
  {
    icon: Trophy,
    title: 'Simulacros oficiales',
    desc: '80 preguntas + temporizador real de 100 min y nota ponderada oficial.',
    color: 'text-[var(--color-ink-muted)]',
    bg: 'bg-[var(--color-ink-muted)]/10',
  },
];

export default function LoginMarketing() {
  return (
    <>
      {/* ── Marketing Banner ── */}
      <div className="w-full max-w-2xl">
        {/* Free badge */}
        <div className="text-left space-y-3 mb-8">
          <p className="text-xs text-[var(--color-ink-muted)]">Gratis, sin pago y sin publicidad.</p>
          <h1 className="font-display text-4xl sm:text-5xl text-[var(--color-ink)] leading-tight">
            Prepara tu oposición <span className="text-[var(--color-accent)]">TAI AGE</span> sin gastar un euro
          </h1>
          <p className="text-[var(--color-ink-muted)] text-sm sm:text-base max-w-lg leading-relaxed">
            Todo lo necesario para la oposición a Técnico Auxiliar de Informática de la AGE: temario, preguntas con explicación, simulacros y repaso.
          </p>
        </div>

        <ul className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
          {features.map((f) => (
            <li key={f.title} className="py-3">
              <p className="text-sm font-semibold text-[var(--color-ink)]">{f.title}</p>
              <p className="text-sm text-[var(--color-ink-muted)]">{f.desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
