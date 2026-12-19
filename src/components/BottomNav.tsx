'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BookOpen, CheckSquare, Sparkles, User } from 'lucide-react';
import { authClient } from '@/lib/auth/client';

export default function BottomNav() {
  const pathname = usePathname();
  const { data: session } = authClient.useSession();

  const navItems = [
    { href: '/', label: 'Inicio', icon: Home },
    { href: '/temario', label: 'Temario', icon: BookOpen },
    { href: '/examenes', label: 'Test', icon: CheckSquare },
    { href: '/flashcards', label: 'Repaso', icon: Sparkles },
    { href: session ? '/perfil' : '/login', label: session ? 'Perfil' : 'Acceder', icon: User },
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl border-t border-black/[0.08] pb-[env(safe-area-inset-bottom)]"
      aria-label="Navegación principal"
    >
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center w-full py-1 gap-0.5 transition-all ${
                isActive ? 'text-[var(--color-accent)]' : 'text-zinc-400 hover:text-zinc-600'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className={`w-6 h-6 ${isActive ? 'fill-[var(--color-accent)]/10' : ''}`} />
              <span className={`text-[10px] font-semibold ${isActive ? 'text-[var(--color-accent)]' : 'text-zinc-500'}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
