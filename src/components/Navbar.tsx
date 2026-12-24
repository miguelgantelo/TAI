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
    <header className="sticky top-0 z-50 glass-panel px-4 lg:px-8 py-2.5">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <img src="/logo.svg" alt="" width={62} height={40} className="h-10 w-auto rounded-lg bg-white px-1.5 py-1 group-hover:scale-105 transition-transform duration-200" />
          <div>
            <div className="font-extrabold text-sm tracking-tight text-white flex items-center gap-1.5">
              <span>TAI Oposición</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[var(--color-highlight)] text-black font-bold">
                AGE
              </span>
            </div>
            <div className="text-[10px] text-white/80 font-medium">
              Preparación 2026
            </div>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden xl:flex items-center gap-1 bg-white/10 p-1 rounded-xl">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-[var(--color-highlight)] text-black font-bold'
                    : 'text-white hover:bg-white/15'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-black' : 'text-white/80'}`} />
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
              className="hidden sm:flex items-center gap-2 bg-[var(--color-highlight)] hover:bg-white text-black text-xs font-semibold px-3.5 py-1.5 rounded-xl shadow-sm transition-all duration-200 active:scale-95"
              title="Instalar aplicación"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Instalar App</span>
            </button>
          )}

          {/* Mobile Menu Button */}
          <button 
            className="xl:hidden p-2 bg-white/10 text-white rounded-xl hover:bg-white/20 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {mobileOpen && (
        <nav className="xl:hidden mt-4 bg-white border border-black/[0.08] rounded-lg p-2  flex flex-col gap-1">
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
                    ? 'bg-[var(--color-highlight)] text-black'
                    : 'text-zinc-600 hover:bg-black/[0.04] hover:text-[var(--color-ink)]'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-black' : 'text-zinc-400'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
