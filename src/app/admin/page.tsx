'use client';

import React, { useState, useEffect } from 'react';
import { authClient } from '@/lib/auth/client';
import { ShieldCheck, Users, Ban, Activity, RefreshCw } from 'lucide-react';

type UserData = {
  id: string;
  name: string;
  email: string;
  role: string;
  banned: boolean;
  createdAt: string;
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'users' | 'stats'>('users');
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ users: 0, tests: 0, topics: 0 });
  const [loadingStats, setLoadingStats] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await authClient.admin.listUsers({
        query: {
          limit: 100,
        }
      });
      if (response.data) {
        setUsers(response.data.users as unknown as UserData[]);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    }
    setLoading(false);
  };

  const fetchStats = async () => {
    setLoadingStats(true);
    try {
      const res = await fetch('/api/admin/stats');
      if (res.ok) {
        const data = await res.json();
        if (data.stats) {
          setStats(data.stats);
        }
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
    setLoadingStats(false);
  };

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    } else if (activeTab === 'stats') {
      fetchStats();
    }
  }, [activeTab]);

  const handleBanUser = async (userId: string, isBanned: boolean) => {
    try {
      if (isBanned) {
        await authClient.admin.unbanUser({ userId });
      } else {
        await authClient.admin.banUser({ userId, banReason: "Violación de términos" });
      }
      fetchUsers(); // Refresh
    } catch (error) {
      console.error("Error toggling ban:", error);
      alert("Error al intentar cambiar el estado del usuario.");
    }
  };

  const handleImpersonate = async (userId: string) => {
    try {
      await authClient.admin.impersonateUser({ userId });
      window.location.href = '/'; // Redirigir al inicio como ese usuario
    } catch (error) {
      console.error("Error impersonating:", error);
      alert("Error al intentar impersonar.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20 md:pb-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-black/[0.06] pb-5">
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold text-[var(--color-ink)] tracking-tight flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-[var(--color-accent)]" />
            Panel de Administración
          </h1>
          <p className="text-zinc-500 text-sm">Gestiona usuarios y monitoriza la actividad global.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-black/[0.06] pb-4 overflow-x-auto hide-scrollbar">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
            activeTab === 'users' 
              ? 'bg-[var(--color-accent)] text-white' 
              : 'bg-black/[0.04] text-zinc-600 hover:bg-black/[0.08] hover:text-[var(--color-ink)]'
          }`}
        >
          <Users className="w-4 h-4" />
          Usuarios Registrados
        </button>
        <button
          onClick={() => setActiveTab('stats')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
            activeTab === 'stats' 
              ? 'bg-[var(--color-accent)] text-white' 
              : 'bg-black/[0.04] text-zinc-600 hover:bg-black/[0.08] hover:text-[var(--color-ink)]'
          }`}
        >
          <Activity className="w-4 h-4" />
          Métricas Globales
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'users' && (
        <div className="system-card p-0 rounded-xl overflow-hidden">
          <div className="p-4 md:p-6 flex items-center justify-between border-b border-black/[0.06] bg-black/[0.02]">
            <h2 className="text-xl font-bold text-[var(--color-ink)]">Lista de Usuarios</h2>
            <button 
              onClick={fetchUsers}
              disabled={loading}
              className="p-2 bg-white rounded-full text-zinc-500 hover:text-black shadow-sm border border-black/[0.05] disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-black/[0.02] text-zinc-500  font-semibold text-[11px]  border-b border-black/[0.06]">
                <tr>
                  <th className="px-6 py-4">Usuario</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Rol</th>
                  <th className="px-6 py-4">Registro</th>
                  <th className="px-6 py-4">Estado</th>
                  <th className="px-6 py-4">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06]">
                {users.map(user => (
                  <tr key={user.id} className="hover:bg-black/[0.01] transition-colors">
                    <td className="px-6 py-4 font-bold text-[var(--color-ink)]">{user.name || 'Sin nombre'}</td>
                    <td className="px-6 py-4 text-zinc-600">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-bold   ${
                        user.role === 'admin' ? 'bg-[var(--color-paper)] text-[var(--color-accent)]' : 'bg-black/[0.05] text-zinc-600'
                      }`}>
                        {user.role || 'user'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-zinc-500 text-xs">
                      {new Date(user.createdAt).toLocaleDateString('es-ES')}
                    </td>
                    <td className="px-6 py-4">
                      {user.banned ? (
                        <span className="flex items-center gap-1.5 text-xs font-bold text-[var(--color-bad)] bg-[var(--color-bad)]/10 px-2.5 py-1 rounded-full w-fit">
                          <Ban className="w-3 h-3" /> Baneado
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-xs font-bold text-[var(--color-ok)] bg-[var(--color-ok)]/10 px-2.5 py-1 rounded-full w-fit">
                          <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-ok)]"></div> Activo
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleImpersonate(user.id)}
                          className="px-3 py-1.5 text-xs font-semibold bg-black/[0.04] text-zinc-600 hover:text-black hover:bg-black/[0.08] rounded-lg transition-all"
                        >
                          Impersonar
                        </button>
                        <button
                          onClick={() => handleBanUser(user.id, user.banned)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                            user.banned 
                              ? 'bg-black/[0.04] text-zinc-600 hover:text-white hover:bg-[var(--color-ok)]'
                              : 'bg-[var(--color-bad)]/10 text-[var(--color-bad)] hover:bg-[var(--color-bad)] hover:text-white'
                          }`}
                        >
                          {user.banned ? 'Desbanear' : 'Banear'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && !loading && (
              <div className="text-center py-12 text-zinc-500">
                No se encontraron usuarios.
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'stats' && (
        <div className="system-card p-6 rounded-xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-[var(--color-ink)]">Estadísticas de la Plataforma</h2>
            <button 
              onClick={fetchStats}
              disabled={loadingStats}
              className="p-2 bg-white rounded-full text-zinc-500 hover:text-black shadow-sm border border-black/[0.05] disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loadingStats ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-black/[0.02] border border-black/[0.04] p-6 rounded-lg">
              <p className="text-sm text-zinc-500 font-medium mb-1">Usuarios Totales</p>
              <p className="text-3xl font-extrabold text-[var(--color-ink)]">
                {loadingStats ? '...' : stats.users}
              </p>
            </div>
            <div className="bg-black/[0.02] border border-black/[0.04] p-6 rounded-lg">
              <p className="text-sm text-zinc-500 font-medium mb-1">Tests Realizados</p>
              <p className="text-3xl font-extrabold text-[var(--color-ink)]">
                {loadingStats ? '...' : stats.tests}
              </p>
              <p className="text-xs text-[var(--color-accent)] mt-2 font-semibold">Total histórico</p>
            </div>
            <div className="bg-black/[0.02] border border-black/[0.04] p-6 rounded-lg opacity-50">
              <p className="text-sm text-zinc-500 font-medium mb-1">Temas Completados</p>
              <p className="text-3xl font-extrabold text-[var(--color-ink)]">--</p>
              <p className="text-xs text-zinc-400 mt-2">Dato guardado en local</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
