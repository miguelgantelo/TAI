'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { authClient } from '@/lib/auth/client';
import { 
  BookOpen, 
  CheckSquare, 
  BarChart3, 
  Layers, 
  Sparkles, 
  Menu, 
  X, 
  Download, 
  Home,
  GraduationCap,
  User,
  ShieldCheck
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstallClick = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          setIsInstallable(false);
        }
        setDeferredPrompt(null);
      });
    }
  };

  const navItems = [
    { href: '/', label: 'Inicio', icon: Home },
    { href: '/temario', label: 'Temario', icon: BookOpen },
    { href: '/examenes', label: 'Exámenes', icon: CheckSquare },
    { href: '/esquemas', label: 'Esquemas', icon: Layers },
    { href: '/flashcards', label: 'Flashcards', icon: Sparkles },
    { href: '/estadisticas', label: 'Métricas', icon: BarChart3 },
    { href: '/donate', label: 'Donar', icon: GraduationCap },
    {
      href: session ? '/perfil' : '/login',
      label: session?.user?.name ? session.user.name : (session ? 'Perfil' : 'Acceder'),
      icon: User
    },
  ];

  if (session?.user?.role === 'admin') {
    navItems.push({
      href: '/admin',
      label: 'Admin',
      icon: ShieldCheck
    });
  }

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-black/[0.08] px-4 lg:px-8 py-2.5">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center  shadow-[var(--color-accent)]/20 group-hover:scale-105 transition-transform duration-200 overflow-hidden">
            <img src="/logo.png" alt="TAI Oposición Logo" className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="font-extrabold text-sm tracking-tight text-[var(--color-ink)] flex items-center gap-1.5">
              <span>TAI Oposición</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[var(--color-accent)]/10 text-[var(--color-accent)] font-bold  ">
                AGE
              </span>
            </div>
            <div className="text-[10px] text-zinc-500 font-medium">
              Preparación 2026
            </div>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 bg-black/[0.04] p-1 rounded-xl">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-white text-[var(--color-accent)] shadow-sm font-bold'
                    : 'text-zinc-600 hover:text-[var(--color-ink)] hover:bg-white/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[var(--color-accent)]' : 'text-zinc-400'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Action Controls & PWA Install */}
        <div className="flex items-center gap-3">
          {isInstallable && (
            <button
              onClick={handleInstallClick}
              className="hidden sm:flex items-center gap-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white text-xs font-semibold px-3.5 py-1.5 rounded-xl shadow-sm transition-all duration-200 active:scale-95"
              title="Instalar aplicación"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Instalar App</span>
            </button>
          )}

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 bg-black/[0.04] text-[var(--color-ink)] rounded-xl hover:bg-black/[0.08] transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {mobileOpen && (
        <nav className="md:hidden mt-4 bg-white/90 backdrop-blur-xl border border-black/[0.08] rounded-lg p-2  flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-[var(--color-accent)]/10 text-[var(--color-accent)]'
                    : 'text-zinc-600 hover:bg-black/[0.04] hover:text-[var(--color-ink)]'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-[var(--color-accent)]' : 'text-zinc-400'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
