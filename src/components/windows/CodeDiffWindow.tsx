import React from 'react';
import { useCurrentFrame } from 'remotion';
import { ParallaxCursor } from '../../engine/ParallaxContainer';
import { FONTS } from '../../styles/fonts';
import type { WindowInteractiveProps } from './types';

interface CodeDiffWindowProps extends WindowInteractiveProps {
  addedLines: string[];
  removedLines: string[];
  contextLines?: string[];
  filePath?: string;
  revealStartFrame?: number;
  framesPerLine?: number;
}

/**
 * Janela de IDE estilo Git Diff (verde para adições, vermelho para deleções) em Dark Tech.
 * Código-fonte exclusivamente em Fira Code; chrome em Inter.
 */
export const CodeDiffWindow: React.FC<CodeDiffWindowProps> = ({
  addedLines,
  removedLines,
  contextLines = ['export const SceneStage = () => ('],
  filePath = 'src/engine/ParallaxContainer.tsx',
  revealStartFrame = 8,
  framesPerLine = 5,
  isFocused = true,
  isLoading = false,
  isClicking = false,
  clickTarget,
  cursorState,
  cursorPosition,
  width = 840,
  height = 510,
  className = '',
}) => {
  const frame = useCurrentFrame();

  const diffRows = [
    ...contextLines.map((text, i) => ({
      kind: 'context' as const,
      text,
      oldNum: String(12 + i),
      newNum: String(12 + i),
    })),
    ...removedLines.map((text, i) => ({
      kind: 'removed' as const,
      text,
      oldNum: String(12 + contextLines.length + i),
      newNum: ' ',
    })),
    ...addedLines.map((text, i) => ({
      kind: 'added' as const,
      text,
      oldNum: ' ',
      newNum: String(12 + contextLines.length + i),
    })),
  ];

  const visibleCount = Math.max(
    1,
    Math.floor((frame - revealStartFrame) / framesPerLine) + 1
  );
  const stagePressed = isClicking && clickTarget === 'stage';

  return (
    <div
      className={`relative rounded-2xl overflow-hidden bg-[#0b0e14]/95 border flex flex-col select-none ${
        isFocused
          ? 'border-[#32E6E2]/55 shadow-[0_28px_72px_rgba(0,0,0,0.9),0_0_34px_rgba(50,230,226,0.16)]'
          : 'border-white/15 opacity-90 shadow-[0_18px_42px_rgba(0,0,0,0.75)]'
      } ${className}`}
      style={{ width, height, fontFamily: FONTS.ui }}
    >
      {/* Header do Diff */}
      <div className="h-12 px-5 bg-[#101520] border-b border-white/10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 mr-1">
            <span className="w-3 h-3 rounded-full bg-[#ff5f56]" />
            <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
            <span className="w-3 h-3 rounded-full bg-[#27c93f]" />
          </div>
          <span className="px-2 py-0.5 rounded bg-[#F5A524]/15 border border-[#F5A524]/45 text-[10px] font-bold uppercase tracking-widest text-[#F5A524]">
            GIT DIFF
          </span>
          <span className="text-xs font-semibold text-zinc-200">{filePath}</span>
        </div>

        <div className="flex items-center gap-3 text-xs font-bold">
          <span className="text-emerald-400">+{addedLines.length}</span>
          <span className="text-red-400">-{removedLines.length}</span>
          <span
            className={`px-2.5 py-1 rounded border text-[11px] ${
              stagePressed
                ? 'bg-[#32E6E2] text-zinc-950 border-[#32E6E2] scale-95'
                : 'bg-white/5 text-zinc-300 border-white/15'
            }`}
          >
            {isLoading ? 'Syncing...' : 'Stage Hunk'}
          </span>
        </div>
      </div>

      {/* Hunk Header */}
      <div
        className="px-5 py-2 bg-[#0e1420] border-b border-white/5 text-xs text-[#32E6E2]/80"
        style={{ fontFamily: FONTS.code }}
      >
        @@ -12,{contextLines.length + removedLines.length} +12,{contextLines.length + addedLines.length} @@
      </div>

      {/* Linhas do Git Diff (Fira Code exclusiva) */}
      <div
        className="flex-1 py-3 flex flex-col gap-1 overflow-hidden"
        style={{ fontFamily: FONTS.code }}
      >
        {diffRows.map((row, idx) => {
          const isVisible = idx < visibleCount;
          const rowClasses =
            row.kind === 'added'
              ? 'bg-emerald-500/15 border-l-4 border-emerald-400 text-emerald-100'
              : row.kind === 'removed'
                ? 'bg-red-500/15 border-l-4 border-red-500 text-red-100'
                : 'border-l-4 border-transparent text-zinc-400';

          const sign =
            row.kind === 'added' ? '+' : row.kind === 'removed' ? '-' : ' ';
          const signColor =
            row.kind === 'added'
              ? 'text-emerald-400'
              : row.kind === 'removed'
                ? 'text-red-400'
                : 'text-zinc-600';

          return (
            <div
              key={idx}
              className={`px-4 py-1.5 flex items-center text-[14px] leading-snug ${rowClasses}`}
              style={{
                opacity: isVisible ? 1 : 0.08,
              }}
            >
              <span className="w-7 text-right pr-2 text-xs text-zinc-600 select-none shrink-0">
                {row.oldNum}
              </span>
              <span className="w-7 text-right pr-3 text-xs text-zinc-600 select-none shrink-0">
                {row.newNum}
              </span>
              <span className={`w-5 font-bold select-none shrink-0 ${signColor}`}>
                {sign}
              </span>
              <span className="whitespace-pre truncate">{row.text}</span>
            </div>
          );
        })}
      </div>

      {/* Statusbar */}
      <div className="h-8 px-5 bg-[#080a0f] border-t border-white/10 flex items-center justify-between text-[11px] text-zinc-400 shrink-0">
        <span>Working Tree · main</span>
        <span className="text-[#32E6E2] font-semibold">Fira Code · UTF-8</span>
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
