import React from 'react';
import { useCurrentFrame } from 'remotion';
import { ParallaxCursor } from '../../engine/ParallaxContainer';
import { engineConfig, hexToRgba } from '../../engine/config';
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
  const accent = engineConfig.colors.accent;
  const alert = engineConfig.colors.alert;
  const diffAdd = engineConfig.colors.diffAdd;
  const diffRemove = engineConfig.colors.diffRemove;
  const windowBgRgba = hexToRgba(engineConfig.colors.windowBg, 0.96);

  return (
    <div
      className={`relative rounded-2xl overflow-hidden border flex flex-col select-none ${
        isFocused ? '' : 'opacity-90'
      } ${className}`}
      style={{
        width,
        height,
        fontFamily: FONTS.ui,
        backgroundColor: windowBgRgba,
        borderColor: isFocused
          ? hexToRgba(accent, 0.55)
          : 'rgba(255,255,255,0.15)',
        boxShadow: isFocused
          ? `0 28px 72px rgba(0,0,0,0.9), 0 0 34px ${hexToRgba(accent, 0.16)}`
          : '0 18px 42px rgba(0,0,0,0.75)',
      }}
    >
      {/* Header do Diff */}
      <div className="h-12 px-5 bg-[#101520] border-b border-white/10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 mr-1">
            <span className="w-3 h-3 rounded-full bg-[#ff5f56]" />
            <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
            <span className="w-3 h-3 rounded-full bg-[#27c93f]" />
          </div>
          <span
            className="px-2 py-0.5 rounded border text-[10px] font-bold uppercase tracking-widest"
            style={{
              backgroundColor: hexToRgba(alert, 0.15),
              borderColor: hexToRgba(alert, 0.45),
              color: alert,
            }}
          >
            GIT DIFF
          </span>
          <span className="text-xs font-semibold text-zinc-200">{filePath}</span>
        </div>

        <div className="flex items-center gap-3 text-xs font-bold">
          <span style={{ color: diffAdd }}>+{addedLines.length}</span>
          <span style={{ color: diffRemove }}>-{removedLines.length}</span>
          <span
            className={`px-2.5 py-1 rounded border text-[11px] ${
              stagePressed ? 'scale-95' : ''
            }`}
            style={
              stagePressed
                ? {
                    backgroundColor: accent,
                    color: '#09090b',
                    borderColor: accent,
                  }
                : {
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    color: '#d4d4d8',
                    borderColor: 'rgba(255,255,255,0.15)',
                  }
            }
          >
            {isLoading ? 'Syncing...' : 'Stage Hunk'}
          </span>
        </div>
      </div>

      {/* Hunk Header */}
      <div
        className="px-5 py-2 bg-[#0e1420] border-b border-white/5 text-xs"
        style={{ fontFamily: FONTS.code, color: hexToRgba(accent, 0.85) }}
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
          const rowStyle: React.CSSProperties =
            row.kind === 'added'
              ? {
                  opacity: isVisible ? 1 : 0.08,
                  backgroundColor: hexToRgba(diffAdd, 0.16),
                  borderLeft: `4px solid ${diffAdd}`,
                  color: '#d1fae5',
                }
              : row.kind === 'removed'
                ? {
                    opacity: isVisible ? 1 : 0.08,
                    backgroundColor: hexToRgba(diffRemove, 0.16),
                    borderLeft: `4px solid ${diffRemove}`,
                    color: '#fee2e2',
                  }
                : {
                    opacity: isVisible ? 1 : 0.08,
                    borderLeft: '4px solid transparent',
                    color: '#a1a1aa',
                  };

          const sign =
            row.kind === 'added' ? '+' : row.kind === 'removed' ? '-' : ' ';
          const signColor =
            row.kind === 'added'
              ? diffAdd
              : row.kind === 'removed'
                ? diffRemove
                : '#52525b';

          return (
            <div
              key={idx}
              className="px-4 py-1.5 flex items-center text-[14px] leading-snug"
              style={rowStyle}
            >
              <span className="w-7 text-right pr-2 text-xs text-zinc-600 select-none shrink-0">
                {row.oldNum}
              </span>
              <span className="w-7 text-right pr-3 text-xs text-zinc-600 select-none shrink-0">
                {row.newNum}
              </span>
              <span
                className="w-5 font-bold select-none shrink-0"
                style={{ color: signColor }}
              >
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
        <span className="font-semibold" style={{ color: accent }}>
          Fira Code · UTF-8
        </span>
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
