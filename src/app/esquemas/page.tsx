'use client';

import React, { useState } from 'react';
import { Layers, ZoomIn, X } from 'lucide-react';

interface Scheme {
  id: string;
  title: string;
  category: string;
  description: string;
  details: string[];
}

export default function EsquemasPage() {
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);

  const schemes: Scheme[] = [
    {
      id: 'osi-tcpip',
      title: 'Modelo OSI vs TCP/IP',
      category: 'Redes y Comunicaciones',
      description: 'Comparativa entre las 7 capas del modelo OSI y las 4 capas de la arquitectura TCP/IP.',
      details: [
        'Capa 7 OSI: Aplicación (HTTP, HTTPS, SSH, SMTP, DNS)',
        'Capa 6 OSI: Presentación (SSL/TLS, ASCII, JPEG)',
        'Capa 5 OSI: Sesión (NetBIOS, RPC)',
        'Capa 4 OSI: Transporte (TCP, UDP)',
        'Capa 3 OSI: Red (IP, ICMP, ARP)',
        'Capa 2 OSI: Enlace de Datos (Ethernet, VLAN 802.1Q)',
        'Capa 1 OSI: Física (Cable UTP, Fibra Óptica)'
      ]
    },
    {
      id: 'von-neumann',
      title: 'Arquitectura Von Neumann',
      category: 'Tecnología Básica',
      description: 'Estructura de la CPU (ALU, UC, Registros), Memoria Principal y Buses (Datos, Dirección, Control).',
      details: [
        'CPU: Unidad de Control (UC) y Unidad Aritmético-Lógica (ALU)',
        'Registros: Contador de Programa (PC), Registro de Instrucción (RI), Acumulador (ACC)',
        'Bus de Datos: Bi-direccional',
        'Bus de Direcciones: Uni-direccional (CPU -> Memoria)',
        'Bus de Control: Señales de Lectura/Escritura y Reloj'
      ]
    },
    {
      id: 'normalizacion-bbdd',
      title: 'Formas Normales (1FN a 3FN y BCNF)',
      category: 'Desarrollo & BBDD',
      description: 'Esquema de las reglas de normalización del modelo relacional para eliminar redundancias y anomalías.',
      details: [
        '1FN: Atributos atómicos, sin grupos repetitivos',
        '2FN: Estar en 1FN y que todos los atributos no clave dependan totalmente de la clave primaria',
        '3FN: Estar en 2FN y eliminar dependencias transitivas',
        'BCNF (Boyce-Codd): Toda determinante es una clave candidata'
      ]
    },
    {
      id: 'ens-marcos',
      title: 'Esquema Nacional de Seguridad (ENS - RD 311/2022)',
      category: 'Seguridad & Legislación',
      description: 'Niveles de seguridad (Básico, Medio, Alto) y dimensiones de seguridad.',
      details: [
        'Dimensiones (CIDAT): Confidencialidad, Integridad, Disponibilidad, Autenticidad, Trazabilidad',
        'Categorías del sistema: Básica, Media, Alta',
        'Principios Básicos: 7 principios fundamentales'
      ]
    },
    {
      id: 'linux-fs',
      title: 'Jerarquía de Directorios en Linux (FHS)',
      category: 'Sistemas Operativos',
      description: 'Estándar de jerarquía de archivos en sistemas UNIX/Linux.',
      details: [
        '/etc : Archivos de configuración del sistema',
        '/var : Archivos de datos variables (logs, colas de correo, spool)',
        '/usr : Programas y librerías de usuario',
        '/bin & /sbin : Comandos ejecutables básicos y de administración',
        '/proc : Sistema de archivos virtual de procesos del kernel'
      ]
    }
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="border-b border-black/[0.06] pb-5 space-y-2">
        <h1 className="text-3xl font-extrabold text-[var(--color-ink)] tracking-tight flex items-center gap-3">
          <Layers className="w-8 h-8 text-[var(--color-accent)]" />
          Esquemas Visuales e Infografías
        </h1>
        <p className="text-zinc-500 text-sm">
          Diagramas clave de arquitectura, redes, bases de datos y seguridad para repasar visualmente.
        </p>
      </div>

      {/* Grid of Schemes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {schemes.map((scheme) => (
          <div
            key={scheme.id}
            onClick={() => setSelectedScheme(scheme)}
            className="system-card p-6 rounded-lg space-y-4 cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--color-highlight)] text-black border border-[var(--color-accent)]">
                {scheme.category}
              </span>
              <ZoomIn className="w-5 h-5 text-zinc-400 group-hover:text-[var(--color-accent)] transition-colors" />
            </div>

            <h3 className="text-lg font-bold text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">
              {scheme.title}
            </h3>

            <p className="text-xs text-zinc-500 leading-relaxed">
              {scheme.description}
            </p>

            <div className="pt-2 border-t border-black/[0.05] space-y-1">
              {scheme.details.slice(0, 3).map((d, idx) => (
                <div key={idx} className="text-[11px] text-zinc-600 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)]" />
                  <span>{d}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      {selectedScheme && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white p-6 md:p-8 rounded-xl border border-black/[0.08]  max-w-2xl w-full space-y-6">
            <div className="flex items-center justify-between border-b border-black/[0.06] pb-4">
              <div>
                <span className="text-xs text-[var(--color-accent)] font-semibold ">{selectedScheme.category}</span>
                <h3 className="text-xl font-bold text-[var(--color-ink)]">{selectedScheme.title}</h3>
              </div>
              <button
                onClick={() => setSelectedScheme(null)}
                className="p-2 rounded-xl bg-black/[0.05] text-zinc-600 hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-zinc-600 leading-relaxed">{selectedScheme.description}</p>

            <div className="space-y-2 p-4 rounded-lg bg-[var(--color-paper)] border border-black/[0.06]">
              <h4 className="text-xs font-bold text-[var(--color-ink)]  ">Desglose Técnico:</h4>
              <ul className="space-y-2 pt-2">
                {selectedScheme.details.map((d, idx) => (
                  <li key={idx} className="text-xs text-zinc-700 flex items-start gap-2">
                    <span className="w-2 h-2 rounded-full bg-[var(--color-accent)] mt-1" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
