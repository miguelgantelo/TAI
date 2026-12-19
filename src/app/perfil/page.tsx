import React from 'react';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth/server';
import { User, ShieldAlert } from 'lucide-react';
import { neon } from '@neondatabase/serverless';
import LogoutButton from '@/components/LogoutButton';

export default async function PerfilPage() {
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session?.user) {
    redirect('/login');
  }

  const user = session.user;
  const isAdmin = user.email === process.env.ADMIN_EMAIL;
  
  let globalStats = null;
  
  if (isAdmin) {
    try {
      const sql = neon(process.env.DATABASE_URL!);
      const usersCountResult = await sql`SELECT count(*) as count FROM "user"`; // Neon Auth default table is usually user
      const testsCountResult = await sql`SELECT count(*) as count FROM test_history`;
      
      globalStats = {
        totalUsers: usersCountResult[0]?.count || 0,
        totalTests: testsCountResult[0]?.count || 0
      };
    } catch (e) {
      console.error("Error fetching admin stats", e);
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-20 md:pb-0">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-[var(--color-ink)] tracking-tight flex items-center gap-3">
          <User className="w-8 h-8 text-[var(--color-accent)]" />
          Mi Perfil
        </h1>
        <p className="text-zinc-500 text-sm">Gestiona tu cuenta y cierra sesión.</p>
      </div>

      <div className="system-card p-6 md:p-8 rounded-xl space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[var(--color-accent)]/10 flex items-center justify-center text-[var(--color-accent)] font-bold text-2xl  border border-[var(--color-accent)]/20">
            {user.name?.charAt(0) || user.email?.charAt(0)}
          </div>
          <div>
            <h2 className="text-xl font-bold text-[var(--color-ink)]">{user.name || 'Usuario'}</h2>
            <p className="text-zinc-500">{user.email}</p>
          </div>
        </div>
        
        <div className="pt-4 border-t border-black/[0.06]">
          <LogoutButton />
        </div>
      </div>

      {isAdmin && (
        <div className="system-card p-6 md:p-8 rounded-xl space-y-6 border border-[var(--color-rule)] bg-[var(--color-paper)]">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-6 h-6 text-[var(--color-accent)]" />
            <h2 className="text-xl font-bold text-[var(--color-accent)]">Panel de Administrador</h2>
          </div>
          <p className="text-sm text-[var(--color-accent)]">Bienvenido admin, aquí tienes algunas métricas globales de la plataforma.</p>
          
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 bg-white rounded-lg border border-[var(--color-rule)]">
              <div className="text-xs font-bold text-[var(--color-accent)]  ">Usuarios Registrados</div>
              <div className="text-3xl font-black text-[var(--color-accent)] mt-1">{globalStats?.totalUsers}</div>
            </div>
            <div className="p-4 bg-white rounded-lg border border-[var(--color-rule)]">
              <div className="text-xs font-bold text-[var(--color-accent)]  ">Simulacros Realizados</div>
              <div className="text-3xl font-black text-[var(--color-accent)] mt-1">{globalStats?.totalTests}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
