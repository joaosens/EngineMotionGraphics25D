import React from 'react';
import { useCurrentFrame } from 'remotion';
import { ParallaxCursor } from '../../engine/ParallaxContainer';
import { engineConfig, hexToRgba } from '../../engine/config';
import { FONTS } from '../../styles/fonts';
import type { WindowInteractiveProps } from './types';

export interface TerminalLine {
  text: string;
  kind?: 'cmd' | 'info' | 'success' | 'warn' | 'error';
  prefix?: string;
}

interface TerminalWindowProps extends WindowInteractiveProps {
  title?: string;
  cwd?: string;
  lines?: TerminalLine[];
  activeCommand?: string;
  typingStartFrame?: number;
  charsPerFrame?: number;
  loadingLabel?: string;
}

const DEFAULT_LINES: TerminalLine[] = [
  { kind: 'cmd', prefix: '~/engine-2.5d $', text: 'npx remotion compositions src/index.ts' },
  { kind: 'info', text: 'Bundling Webpack + TailwindCSS + Fira Code...' },
  { kind: 'success', text: '✓ 10 compositions registered (30fps · 1080x1920)' },
];

const BRAILLE_SPINNER = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];

const LINE_COLORS: Record<NonNullable<TerminalLine['kind']>, string> = {
  cmd: '#f8fafc',
  info: '#94a3b8',
  success: '#50fa7b',
  warn: '#f1fa8c',
  error: '#ff5555',
};

/**
 * Janela 2D pura de Terminal em React + TailwindCSS.
 * Chrome usa Inter; código, comandos e logs usam exclusivamente Fira Code.
 */
export const TerminalWindow: React.FC<TerminalWindowProps> = ({
  title = 'zsh — cinematic-engine',
  cwd = '~/sens/cinematic-engine-2.5d',
  lines = DEFAULT_LINES,
  activeCommand = 'npm run build -- --perspective=1000px',
  typingStartFrame = 10,
  charsPerFrame = 0.9,
  loadingLabel = 'Compilando camadas 2.5D...',
  isFocused = true,
  isLoading = false,
  isClicking = false,
  clickTarget,
  cursorState,
  cursorPosition,
  width = 760,
  height = 410,
  className = '',
}) => {
  const frame = useCurrentFrame();

  const typedCount = activeCommand
    ? Math.max(0, Math.floor((frame - typingStartFrame) * charsPerFrame))
    : 0;
  const typedText = activeCommand.slice(0, typedCount);
  const caretOn = Math.floor(frame / 10) % 2 === 0;
  const spinnerChar = BRAILLE_SPINNER[Math.floor(frame / 2) % BRAILLE_SPINNER.length];

  const runPressed = isClicking && clickTarget === 'run';

  return (
    <div
      className={`relative rounded-2xl overflow-hidden border transition-none flex flex-col select-none ${
        isFocused ? '' : 'opacity-90'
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
          ? `0 24px 60px rgba(0,0,0,0.85), 0 0 32px ${hexToRgba(engineConfig.colors.accent, 0.18)}`
          : '0 18px 40px rgba(0,0,0,0.75)',
      }}
    >
      {/* Barra de Título (UI Chrome em Inter) */}
      <div className="h-11 px-4 bg-[#161b22] border-b border-white/10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#ff5f56]" />
          <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
          <span className="w-3 h-3 rounded-full bg-[#27c93f]" />
          <span className="ml-3 text-xs font-semibold text-zinc-300 tracking-wide">
            {title}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-md bg-white/5 border border-white/10 text-[11px] font-medium text-zinc-400">
            {cwd}
          </span>
          <button
            type="button"
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border ${
              runPressed
                ? 'bg-emerald-400 text-zinc-950 border-emerald-300 scale-95'
                : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
            }`}
          >
            {isLoading ? 'Running' : 'Run'}
          </button>
        </div>
      </div>

      {/* Área de Código (Exclusivamente Fira Code) */}
      <div
        className="flex-1 p-5 flex flex-col justify-between overflow-hidden"
        style={{ fontFamily: FONTS.code }}
      >
        <div className="flex flex-col gap-2.5 text-[15px] leading-relaxed">
          {lines.map((line, i) => (
            <div key={i} className="flex items-start gap-2.5">
              {line.prefix && (
                <span className="text-[#bd93f9] font-semibold shrink-0">
                  {line.prefix}
                </span>
              )}
              <span style={{ color: LINE_COLORS[line.kind ?? 'info'] }}>
                {line.text}
              </span>
            </div>
          ))}

          {/* Linha de comando ativa */}
          {activeCommand && (
            <div className="flex items-center gap-2.5 mt-1">
              <span className="text-[#50fa7b] font-bold shrink-0">➜</span>
              <span className="text-[#8be9fd] font-semibold shrink-0">2.5d</span>
              <span className="text-zinc-100">
                {typedText}
                {caretOn && !isLoading && (
                  <span className="inline-block w-2.5 h-4 bg-cyan-400 ml-0.5 align-middle" />
                )}
              </span>
            </div>
          )}
        </div>

        {/* Estado Loading determinístico */}
        {isLoading && (
          <div className="mt-3 px-3.5 py-2.5 rounded-lg bg-cyan-950/50 border border-cyan-400/35 flex items-center justify-between text-[14px]">
            <div className="flex items-center gap-3 text-cyan-300">
              <span className="text-lg font-bold">{spinnerChar}</span>
              <span>{loadingLabel}</span>
            </div>
            <span className="text-xs text-cyan-400/80">PID 4096</span>
          </div>
        )}
      </div>

      {cursorPosition && (
        <ParallaxCursor
          x={cursorPosition.x}
          y={cursorPosition.y}
          state={cursorState ?? (isLoading ? 'loading' : isClicking ? 'clicking' : 'default')}
        />
      )}
    </div>
  );
};
