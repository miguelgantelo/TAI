'use client';

import React, { useState, useEffect } from 'react';
import { BarChart3, Trophy, CheckSquare, BookOpen, AlertTriangle, Activity } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import topicsData from '@/data/topics.json';
import questionsData from '@/data/questions.json';

export default function EstadisticasPage() {
  const [history, setHistory] = useState<any[]>([]);
  const [completedTopics, setCompletedTopics] = useState<string[]>([]);
  const [failedQuestions, setFailedQuestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch test history
        const hRes = await fetch('/api/tests/history');
        if (hRes.ok) {
          const hData = await hRes.json();
          if (hData.history) setHistory(hData.history);
        }

        // Fetch failed questions
        const fRes = await fetch('/api/tests/failed');
        if (fRes.ok) {
          const fData = await fRes.json();
          if (fData.failed) {
            const pending = fData.failed.filter((f: any) => !f.resolved).map((f: any) => f.question_id);
            setFailedQuestions(pending);
          }
        }
      } catch (e) {
        console.error('Error fetching data', e);
      } finally {
        setIsLoading(false);
      }
    }

    const savedTopics = localStorage.getItem('tai_completed_topics');
    if (savedTopics) setCompletedTopics(JSON.parse(savedTopics));

    fetchData();
  }, []);

  const totalTopics = topicsData.length;
  const avgScore = history.length > 0 
    ? Math.round(history.reduce((a, b) => a + b.scorePercent, 0) / history.length) 
    : 0;

  // Calculate radar chart data (failed questions per block)
  const calculateRadarData = () => {
    const blocks = ['I', 'II', 'III', 'IV'];
    const data = blocks.map(b => ({ subject: `Bloque ${b}`, fallos: 0, fullMark: Math.max(10, failedQuestions.length) }));
    
    failedQuestions.forEach(qId => {
      const q = questionsData.find(q => q.id === qId);
      if (q) {
        const b = q.block.split(' ')[1]; // Expecting "Bloque I", "Bloque II"
        const index = blocks.indexOf(b);
        if (index !== -1) {
          data[index].fallos += 1;
        }
      }
    });
    return data;
  };

  const radarData = calculateRadarData();

  if (isLoading) {
    return <div className="text-center py-20 text-zinc-500">Cargando métricas...</div>;
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-20 md:pb-0">
      {/* Header */}
      <div className="border-b border-black/[0.06] pb-5 space-y-2">
        <h1 className="text-3xl font-extrabold text-[var(--color-ink)] tracking-tight flex items-center gap-3">
          <BarChart3 className="w-8 h-8 text-[var(--color-accent)]" />
          Estadísticas y Rendimiento
        </h1>
        <p className="text-zinc-500 text-sm">
          Métricas de evolución personal, avance en el temario e historial en la nube.
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="system-card p-5 rounded-lg space-y-2">
          <div className="text-xs text-zinc-500 flex items-center gap-2 font-medium">
            <BookOpen className="w-4 h-4 text-[var(--color-accent)]" />
            <span>Temas Leídos</span>
          </div>
          <div className="text-2xl font-extrabold text-[var(--color-ink)]">
            {completedTopics.length} / {totalTopics}
          </div>
          <div className="text-[11px] text-[var(--color-accent)] font-semibold">
            {Math.round((completedTopics.length / totalTopics) * 100)}% del temario
          </div>
        </div>

        <div className="system-card p-5 rounded-lg space-y-2">
          <div className="text-xs text-zinc-500 flex items-center gap-2 font-medium">
            <CheckSquare className="w-4 h-4 text-[var(--color-accent)]" />
            <span>Simulacros Hechos</span>
          </div>
          <div className="text-2xl font-extrabold text-[var(--color-ink)]">{history.length}</div>
          <div className="text-[11px] text-zinc-500 font-semibold">Sesiones sincronizadas</div>
        </div>

        <div className="system-card p-5 rounded-lg space-y-2">
          <div className="text-xs text-zinc-500 flex items-center gap-2 font-medium">
            <Trophy className="w-4 h-4 text-[var(--color-ok)]" />
            <span>Promedio de Acierto</span>
          </div>
          <div className="text-2xl font-extrabold text-[var(--color-ink)]">{avgScore}%</div>
          <div className="text-[11px] text-[var(--color-ok)] font-semibold">
            {avgScore >= 50 ? 'Nivel Apto' : 'Requiere refuerzo'}
          </div>
        </div>

        <div className="system-card p-5 rounded-lg space-y-2">
          <div className="text-xs text-zinc-500 flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 text-[var(--color-ink-muted)]" />
            <span>Preguntas Falladas</span>
          </div>
          <div className="text-2xl font-extrabold text-[var(--color-ink)]">{failedQuestions.length}</div>
          <div className="text-[11px] text-[var(--color-ink-muted)] font-semibold">En cuaderno de errores</div>
        </div>
      </div>

      {/* Radar Chart for Weaknesses */}
      <div className="system-card p-6 rounded-xl space-y-6 flex flex-col md:flex-row items-center gap-8 border border-[var(--color-accent)]/20 bg-[var(--color-accent)]/5">
        <div className="flex-1 space-y-2">
          <h3 className="text-xl font-bold text-[var(--color-ink)] flex items-center gap-2">
            <Activity className="w-5 h-5 text-[var(--color-accent)]" /> Análisis de Puntos Débiles
          </h3>
          <p className="text-sm text-zinc-600">Este gráfico de radar identifica en qué bloques acumulas más fallos. Úsalo para focalizar tu estudio y repasar los temas correspondientes a los vértices más pronunciados.</p>
        </div>
        <div className="w-full md:w-1/2 h-64 bg-white rounded-lg p-4 shadow-sm">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
              <PolarGrid stroke="var(--color-rule)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--color-ink)', fontSize: 12, fontWeight: 600 }} />
              <PolarRadiusAxis angle={30} domain={[0, 'dataMax']} tick={false} axisLine={false} />
              <Tooltip formatter={(value: any) => [`${value} Fallos`, 'Acumulados']} />
              <Radar name="Fallos" dataKey="fallos" isAnimationActive={false} stroke="var(--color-accent)" fill="var(--color-accent)" fillOpacity={0.4} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* History Table */}
      <div className="system-card p-6 rounded-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-[var(--color-ink)]">Historial de Tests (Nube)</h3>
        </div>

        {history.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead className="border-b border-black/[0.06] text-zinc-500  font-semibold">
                <tr>
                  <th className="pb-3 pr-4">Fecha</th>
                  <th className="pb-3 pr-4">Modo</th>
                  <th className="pb-3 pr-4">Nota Ponderada</th>
                  <th className="pb-3 pr-4">Porcentaje</th>
                  <th className="pb-3">Resultado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05] text-zinc-700">
                {history.map((item, idx) => (
                  <tr key={idx} className="hover:bg-black/[0.02]">
                    <td className="py-3 font-mono pr-4">{new Date(item.date).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short'})}</td>
                    <td className="py-3 capitalize pr-4">{item.mode}</td>
                    <td className="py-3 font-bold text-[var(--color-ink)] pr-4">{item.netScore} / {item.totalQuestions}</td>
                    <td className="py-3 pr-4">{item.scorePercent}%</td>
                    <td className="py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        item.scorePercent >= 50 ? 'bg-[var(--color-ok)]/15 text-[var(--color-ok)]' : 'bg-[var(--color-bad)]/15 text-[var(--color-bad)]'
                      }`}>
                        {item.scorePercent >= 50 ? 'Apto' : 'No Apto'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-zinc-500 text-center py-6">Aún no has realizado ningún test o simulacro.</p>
        )}
      </div>
    </div>
  );
}
