import React from 'react';
import { useCurrentFrame } from 'remotion';
import { ParallaxCursor } from '../../engine/ParallaxContainer';
import { engineConfig, hexToRgba } from '../../engine/config';
import { FONTS } from '../../styles/fonts';
import type { WindowInteractiveProps } from './types';

interface BrowserTab {
  id: string;
  title: string;
  accent?: string;
}

interface BrowserWindowProps extends WindowInteractiveProps {
  url?: string;
  tabs?: BrowserTab[];
  activeTabId?: string;
  loadProgress?: number;
  ctaLabel?: string;
  children?: React.ReactNode;
}

const DEFAULT_TABS: BrowserTab[] = [
  { id: 'preview', title: 'Engine 2.5D · Stage Preview', accent: '#38bdf8' },
  { id: 'docs', title: 'SKILL.md — Docs', accent: '#bd93f9' },
];

/**
 * Janela 2D pura de Navegador Moderno em React + TailwindCSS.
 * Suporta estados de carregamento (ícone reload girando + barra de progresso),
 * abas, foco e cliques em botões CTA.
 */
export const BrowserWindow: React.FC<BrowserWindowProps> = ({
  url = 'https://senslabs.dev/engine-2.5d/preview',
  tabs = DEFAULT_TABS,
  activeTabId = 'preview',
  loadProgress = 68,
  ctaLabel = 'Renderizar Cena',
  isFocused = true,
  isLoading = false,
  isClicking = false,
  clickTarget,
  cursorState,
  cursorPosition,
  width = 780,
  height = 460,
  className = '',
  children,
}) => {
  const frame = useCurrentFrame();
  const reloadDeg = isLoading ? (frame * 18) % 360 : 0;
  const ctaPressed = isClicking && clickTarget === 'cta';
  const reloadPressed = isClicking && clickTarget === 'reload';

  return (
    <div
      className={`relative rounded-2xl overflow-hidden border flex flex-col select-none ${
        isFocused ? '' : 'opacity-92'
      } ${className}`}
      style={{
        width,
        height,
        fontFamily: FONTS.ui,
        backgroundColor: hexToRgba(engineConfig.colors.windowBg, 0.96),
        borderColor: isFocused
          ? hexToRgba(engineConfig.colors.accent, 0.6)
          : 'rgba(255,255,255,0.15)',
        boxShadow: isFocused
          ? `0 24px 65px rgba(0,0,0,0.85), 0 0 30px ${hexToRgba(engineConfig.colors.accent, 0.18)}`
          : '0 18px 42px rgba(0,0,0,0.75)',
      }}
    >
      {/* Abas do Browser */}
      <div className="h-10 px-4 pt-2 bg-[#0b0d13] flex items-center gap-3 shrink-0">
        <div className="flex items-center gap-2 mr-2 pb-1">
          <span className="w-3 h-3 rounded-full bg-[#ff5f56]" />
          <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
          <span className="w-3 h-3 rounded-full bg-[#27c93f]" />
        </div>

        <div className="flex items-end gap-1.5 h-full">
          {tabs.map((tab) => {
            const active = tab.id === activeTabId;
            return (
              <div
                key={tab.id}
                className={`px-4 h-8 rounded-t-lg flex items-center gap-2 text-xs font-medium border-t border-x ${
                  active
                    ? 'bg-[#181b25] text-white border-white/10'
                    : 'bg-[#0f1118] text-zinc-500 border-transparent'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: tab.accent ?? '#38bdf8' }}
                />
                <span>{tab.title}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Barra de Navegação e URL */}
      <div className="relative h-12 px-4 bg-[#181b25] border-b border-white/10 flex items-center gap-3 shrink-0">
        <div className="flex items-center gap-2 text-zinc-400">
          <span className="w-7 h-7 rounded-md bg-white/5 flex items-center justify-center text-sm">
            ←
          </span>
          <span className="w-7 h-7 rounded-md bg-white/5 flex items-center justify-center text-sm opacity-50">
            →
          </span>
          <span
            className={`w-7 h-7 rounded-md flex items-center justify-center ${
              reloadPressed ? 'bg-cyan-500/30 scale-90' : 'bg-white/5'
            }`}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke={isLoading ? '#38bdf8' : '#a1a1aa'}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ transform: `rotate(${reloadDeg}deg)` }}
            >
              <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
              <polyline points="21 3 21 8 16 8" />
            </svg>
          </span>
        </div>

        {/* Barra de URL */}
        <div className="flex-1 h-8 rounded-lg bg-[#0d1017] border border-white/10 px-3 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 truncate">
            <span className="text-emerald-400 font-bold">HTTPS</span>
            <span className="text-zinc-300 truncate">{url}</span>
          </div>
          {isLoading && (
            <span className="text-[11px] text-cyan-400 font-semibold">
              Loading {Math.round(loadProgress)}%
            </span>
          )}
        </div>

        {/* Barra fina de progresso */}
        {isLoading && (
          <div className="absolute left-0 right-0 bottom-0 h-[2px] bg-white/5">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-pink-400"
              style={{ width: `${Math.min(100, Math.max(8, loadProgress))}%` }}
            />
          </div>
        )}
      </div>

      {/* Viewport do Navegador */}
      <div className="relative flex-1 p-6 bg-gradient-to-br from-[#0f1320] via-[#0b0e18] to-[#080910] flex flex-col justify-between overflow-hidden">
        {children ? (
          children
        ) : (
          <>
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs uppercase tracking-widest text-cyan-400 font-semibold">
                  Render Viewport · CSS 3D
                </span>
                <h3 className="text-2xl font-bold text-white">
                  Palco 2.5D Sincronizado
                </h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-semibold">
                {isLoading ? 'Sincronizando...' : '60fps Ready'}
              </span>
            </div>

            {/* Cards simulados da UI web */}
            <div className="grid grid-cols-3 gap-3 my-4">
              {[
                { label: 'Perspective', val: '1000px', color: '#8be9fd' },
                { label: 'Z-Layers', val: '6 Planes', color: '#bd93f9' },
                { label: 'Springs', val: 'Active', color: '#50fa7b' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 flex flex-col gap-1"
                >
                  <span className="text-[11px] text-zinc-400 uppercase tracking-wider">
                    {stat.label}
                  </span>
                  <span
                    className="text-lg font-bold"
                    style={{ color: stat.color }}
                  >
                    {stat.val}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <span className="text-xs text-zinc-400">
                Zero WebGL · Pure DOM Spatial Engine
              </span>
              <div
                className={`px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 ${
                  ctaPressed
                    ? 'bg-cyan-300 text-zinc-950 scale-95 shadow-[0_0_24px_rgba(103,232,249,0.7)]'
                    : 'bg-cyan-500 text-zinc-950 shadow-[0_8px_20px_rgba(6,182,212,0.35)]'
                }`}
              >
                <span>{ctaLabel}</span>
                <span>→</span>
              </div>
            </div>
          </>
        )}
      </div>

      {cursorPosition && (
        <ParallaxCursor
          x={cursorPosition.x}
          y={cursorPosition.y}
          state={cursorState ?? (isLoading ? 'loading' : isClicking ? 'clicking' : 'pointer')}
        />
      )}
    </div>
  );
};
