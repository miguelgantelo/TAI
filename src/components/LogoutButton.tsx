'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { createAuthClient } from 'better-auth/react';

const authClient = createAuthClient();

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push('/login');
          router.refresh();
        },
      },
    });
  };

  return (
    <button
      onClick={handleLogout}
      className="px-6 py-3 rounded-xl bg-[var(--color-bad)]/10 hover:bg-[var(--color-bad)]/20 text-[var(--color-bad)] font-bold text-sm shadow-sm transition-all flex items-center gap-2"
    >
      <LogOut className="w-4 h-4" />
      <span>Cerrar Sesión</span>
    </button>
  );
}
