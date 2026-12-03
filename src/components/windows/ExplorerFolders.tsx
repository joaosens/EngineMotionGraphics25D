import React from 'react';
import { useCurrentFrame } from 'remotion';
import { ParallaxCursor } from '../../engine/ParallaxContainer';
import { engineConfig, hexToRgba } from '../../engine/config';
import { FONTS } from '../../styles/fonts';
import type { WindowInteractiveProps } from './types';

export interface ExplorerEntry {
  id: string;
  name: string;
  kind: 'folder' | 'tsx' | 'md' | 'json';
  meta?: string;
}

interface ExplorerFoldersProps extends WindowInteractiveProps {
  title?: string;
  breadcrumb?: string[];
  items?: ExplorerEntry[];
  selectedId?: string;
  hoveredId?: string;
  openingId?: string;
}

const DEFAULT_ITEMS: ExplorerEntry[] = [
  { id: 'engine', name: 'engine', kind: 'folder', meta: '14 files' },
  { id: 'assets', name: 'assets', kind: 'folder', meta: '8 files' },
  { id: 'scenes', name: 'scenes', kind: 'folder', meta: '9 acts' },
  { id: 'components', name: 'components', kind: 'folder', meta: '8 modules' },
  { id: 'skill', name: 'SKILL.md', kind: 'md', meta: '50 KB' },
  { id: 'root', name: 'Root.tsx', kind: 'tsx', meta: '4.1 KB' },
];

const FolderSvg: React.FC<{ highlighted?: boolean }> = ({ highlighted }) => (
  <svg width="46" height="40" viewBox="0 0 48 40" fill="none">
    <path
      d="M3 8C3 5.79086 4.79086 4 7 4H18L22 9H41C43.2091 9 45 10.7909 45 13V33C45 35.2091 43.2091 37 41 37H7C4.79086 37 3 35.2091 3 33V8Z"
      fill={highlighted ? '#38bdf8' : '#f59e0b'}
    />
    <path
      d="M3 13H45V33C45 35.2091 43.2091 37 41 37H7C4.79086 37 3 35.2091 3 33V13Z"
      fill={highlighted ? '#7dd3fc' : '#fbbf24'}
    />
  </svg>
);

const FileSvg: React.FC<{ kind: ExplorerEntry['kind'] }> = ({ kind }) => {
  const badgeColor =
    kind === 'md' ? '#bd93f9' : kind === 'tsx' ? '#38bdf8' : '#50fa7b';
  const label = kind.toUpperCase();
  return (
    <svg width="40" height="44" viewBox="0 0 40 44" fill="none">
      <path
        d="M4 5C4 2.79086 5.79086 1 8 1H25L36 12V39C36 41.2091 34.2091 43 32 43H8C5.79086 43 4 41.2091 4 39V5Z"
        fill="#1e293b"
        stroke="#475569"
        strokeWidth="2"
      />
      <path d="M25 1V12H36" fill="#334155" />
      <rect x="6" y="23" width="28" height="13" rx="3" fill={badgeColor} />
      <text
        x="20"
        y="32.5"
        textAnchor="middle"
        fill="#09090b"
        fontSize="8.5"
        fontWeight="800"
      >
        {label}
      </text>
    </svg>
  );
};

/**
 * Janela 2D pura de Explorer / Finder com pastas, seleção, hover, abertura
 * e suporte completo a estados de cursor/clique/loading.
 */
export const ExplorerFolders: React.FC<ExplorerFoldersProps> = ({
  title = 'Explorer — src',
  breadcrumb = ['Sens', 'cinematic-engine-lab-2.5d', 'src'],
  items = DEFAULT_ITEMS,
  selectedId = 'engine',
  hoveredId,
  openingId,
  isFocused = true,
  isLoading = false,
  isClicking = false,
  clickTarget,
  cursorState,
  cursorPosition,
  width = 740,
  height = 430,
  className = '',
}) => {
  const frame = useCurrentFrame();
  const spinDeg = (frame * 16) % 360;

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
          ? hexToRgba(engineConfig.colors.alert, 0.55)
          : 'rgba(255,255,255,0.15)',
        boxShadow: isFocused
          ? `0 24px 60px rgba(0,0,0,0.85), 0 0 28px ${hexToRgba(engineConfig.colors.alert, 0.16)}`
          : '0 18px 40px rgba(0,0,0,0.75)',
      }}
    >
      {/* Barra Superior */}
      <div className="h-11 px-4 bg-[#1a1d28] border-b border-white/10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#ff5f56]" />
          <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
          <span className="w-3 h-3 rounded-full bg-[#27c93f]" />
          <span className="ml-3 text-xs font-semibold text-zinc-200">
            {title}
          </span>
        </div>

        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs text-zinc-400">
          {breadcrumb.map((part, idx) => (
            <React.Fragment key={part}>
              {idx > 0 && <span className="text-zinc-600">/</span>}
              <span
                className={
                  idx === breadcrumb.length - 1
                    ? 'text-amber-300 font-semibold'
                    : 'text-zinc-400'
                }
              >
                {part}
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Corpo: Sidebar + Grade de Pastas */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <div className="w-44 bg-[#0e1017] border-r border-white/10 p-3 flex flex-col gap-1.5 text-xs">
          <div className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold px-2 mb-1">
            Favorites
          </div>
          {['Workspace', 'src', 'engine', 'assets', 'scenes'].map((dir, i) => (
            <div
              key={dir}
              className={`px-2.5 py-2 rounded-lg flex items-center gap-2 font-medium ${
                i === 1
                  ? 'bg-amber-500/15 text-amber-300 border border-amber-400/30'
                  : 'text-zinc-400'
              }`}
            >
              <span className="w-2 h-2 rounded-xs bg-amber-400/80" />
              <span>{dir}</span>
            </div>
          ))}
        </div>

        {/* Grade de Pastas e Arquivos */}
        <div className="flex-1 p-5 grid grid-cols-3 gap-4 content-start bg-[#12141c]">
          {items.map((item) => {
            const isSelected = item.id === selectedId;
            const isHovered = item.id === hoveredId;
            const isOpening = item.id === openingId;
            const isTargetClicked = isClicking && clickTarget === item.id;

            return (
              <div
                key={item.id}
                className={`relative p-3.5 rounded-xl border flex flex-col items-center justify-center gap-2 ${
                  isOpening || isTargetClicked
                    ? 'bg-cyan-500/20 border-cyan-400 shadow-[0_0_24px_rgba(56,189,248,0.35)] scale-95'
                    : isSelected
                      ? 'bg-amber-500/15 border-amber-400/60'
                      : isHovered
                        ? 'bg-white/[0.08] border-white/25'
                        : 'bg-white/[0.03] border-white/5'
                }`}
              >
                {item.kind === 'folder' ? (
                  <FolderSvg highlighted={isOpening || isTargetClicked} />
                ) : (
                  <FileSvg kind={item.kind} />
                )}
                <div className="text-center">
                  <div className="text-sm font-semibold text-white">
                    {item.name}
                  </div>
                  {item.meta && (
                    <div className="text-[11px] text-zinc-400">{item.meta}</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Barra de Status */}
      <div className="h-8 px-4 bg-[#0e1017] border-t border-white/10 flex items-center justify-between text-[11px] text-zinc-400 shrink-0">
        <span>{items.length} items · 1 selected</span>
        {isLoading ? (
          <div className="flex items-center gap-2 text-cyan-300 font-medium">
            <span
              className="inline-block w-3 h-3 rounded-full border-2 border-cyan-400 border-t-transparent"
              style={{ transform: `rotate(${spinDeg}deg)` }}
            />
            <span>Indexing tree...</span>
          </div>
        ) : (
          <span>UTF-8 · Local Workspace</span>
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
