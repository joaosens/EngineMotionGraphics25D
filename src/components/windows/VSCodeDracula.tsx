import React from 'react';
import { useCurrentFrame } from 'remotion';
import { ParallaxCursor } from '../../engine/ParallaxContainer';
import { FONTS } from '../../styles/fonts';
import type { WindowInteractiveProps } from './types';

export interface CodeToken {
  text: string;
  color: string;
}

export interface DraculaCodeLine {
  tokens: CodeToken[];
}

interface VSCodeDraculaProps extends WindowInteractiveProps {
  workspaceName?: string;
  tabs?: string[];
  activeFile?: string;
  activeLine?: number;
  codeLines?: DraculaCodeLine[];
  typingStartFrame?: number;
  typingLineIndex?: number;
  charsPerFrame?: number;
}

const DRACULA = {
  titleBar: '#191A21',
  activityBar: '#191A21',
  sidebar: '#21222C',
  editorBg: '#282A36',
  currentLine: '#44475A',
  fg: '#F8F8F2',
  comment: '#6272A4',
  cyan: '#8BE9FD',
  green: '#50FA7B',
  orange: '#FFB86C',
  pink: '#FF79C6',
  purple: '#BD93F9',
  yellow: '#F1FA8C',
};

const DEFAULT_CODE_LINES: DraculaCodeLine[] = [
  {
    tokens: [
      { text: 'import ', color: DRACULA.pink },
      { text: '{ ParallaxContainer, ParallaxItem } ', color: DRACULA.fg },
      { text: 'from ', color: DRACULA.pink },
      { text: "'../engine/ParallaxContainer'", color: DRACULA.yellow },
      { text: ';', color: DRACULA.fg },
    ],
  },
  {
    tokens: [
      { text: '// Isolamento espacial 2.5D com perspective: 1000px', color: DRACULA.comment },
    ],
  },
  {
    tokens: [
      { text: 'export const ', color: DRACULA.pink },
      { text: 'SceneStage', color: DRACULA.green },
      { text: ' = () ', color: DRACULA.fg },
      { text: '=> ', color: DRACULA.pink },
      { text: '(', color: DRACULA.fg },
    ],
  },
  {
    tokens: [
      { text: '  <', color: DRACULA.fg },
      { text: 'ParallaxContainer ', color: DRACULA.cyan },
      { text: 'perspective', color: DRACULA.green },
      { text: '={', color: DRACULA.pink },
      { text: '1000', color: DRACULA.purple },
      { text: '}>', color: DRACULA.fg },
    ],
  },
  {
    tokens: [
      { text: '    <', color: DRACULA.fg },
      { text: 'ParallaxItem ', color: DRACULA.cyan },
      { text: 'z', color: DRACULA.green },
      { text: '={', color: DRACULA.pink },
      { text: '-780', color: DRACULA.purple },
      { text: '} ', color: DRACULA.fg },
      { text: 'compensateScale', color: DRACULA.orange },
      { text: ' />', color: DRACULA.fg },
    ],
  },
  {
    tokens: [
      { text: '    <', color: DRACULA.fg },
      { text: 'ParallaxItem ', color: DRACULA.cyan },
      { text: 'z', color: DRACULA.green },
      { text: '={', color: DRACULA.pink },
      { text: '120', color: DRACULA.purple },
      { text: '} ', color: DRACULA.fg },
      { text: 'floatInert', color: DRACULA.orange },
      { text: ' />', color: DRACULA.fg },
    ],
  },
  {
    tokens: [
      { text: '  </', color: DRACULA.fg },
      { text: 'ParallaxContainer', color: DRACULA.cyan },
      { text: '>', color: DRACULA.fg },
    ],
  },
  {
    tokens: [{ text: ');', color: DRACULA.fg }],
  },
];

/**
 * IDE VS Code com Tema Dracula oficial em React + TailwindCSS.
 * UI chrome em Inter; código-fonte exclusivamente em Fira Code.
 */
export const VSCodeDracula: React.FC<VSCodeDraculaProps> = ({
  workspaceName = 'CINEMATIC-ENGINE-2.5D',
  tabs = ['ParallaxContainer.tsx', 'VSCodeDracula.tsx', 'SKILL.md'],
  activeFile = 'ParallaxContainer.tsx',
  activeLine = 5,
  codeLines = DEFAULT_CODE_LINES,
  typingStartFrame,
  typingLineIndex = 5,
  charsPerFrame = 0.85,
  isFocused = true,
  isLoading = false,
  isClicking = false,
  clickTarget,
  cursorState,
  cursorPosition,
  width = 860,
  height = 500,
  className = '',
}) => {
  const frame = useCurrentFrame();
  const caretVisible = Math.floor(frame / 10) % 2 === 0;
  const spinDeg = (frame * 15) % 360;

  const sidebarFiles = [
    { name: 'ParallaxContainer.tsx', indent: 1, color: DRACULA.cyan },
    { name: 'spatialMath.ts', indent: 1, color: DRACULA.purple },
    { name: 'VSCodeDracula.tsx', indent: 1, color: DRACULA.cyan },
    { name: 'TerminalWindow.tsx', indent: 1, color: DRACULA.cyan },
    { name: 'SKILL.md', indent: 0, color: DRACULA.orange },
  ];

  return (
    <div
      className={`relative rounded-2xl overflow-hidden border flex flex-col select-none ${
        isFocused
          ? 'border-[#BD93F9]/75 shadow-[0_26px_70px_rgba(0,0,0,0.88),0_0_38px_rgba(189,147,249,0.22)]'
          : 'border-white/15 opacity-92 shadow-[0_18px_42px_rgba(0,0,0,0.75)]'
      } ${className}`}
      style={{
        width,
        height,
        backgroundColor: DRACULA.editorBg,
        fontFamily: FONTS.ui,
      }}
    >
      {/* Titlebar Dracula */}
      <div
        className="h-10 px-4 border-b border-black/40 flex items-center justify-between shrink-0"
        style={{ backgroundColor: DRACULA.titleBar }}
      >
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#ff5f56]" />
          <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
          <span className="w-3 h-3 rounded-full bg-[#27c93f]" />
        </div>
        <span className="text-xs font-medium text-[#bd93f9] tracking-wide">
          {activeFile} — {workspaceName}
        </span>
        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
              isClicking && clickTarget === 'run-btn'
                ? 'bg-[#50fa7b] text-[#191a21] scale-95'
                : 'bg-[#44475a] text-[#50fa7b]'
            }`}
          >
            ▶ Preview
          </span>
        </div>
      </div>

      {/* Área Principal: Activity Bar + Sidebar + Editor */}
      <div className="flex-1 flex overflow-hidden">
        {/* Activity Bar */}
        <div
          className="w-12 border-r border-black/35 py-4 flex flex-col items-center gap-5 shrink-0"
          style={{ backgroundColor: DRACULA.activityBar }}
        >
          <div className="w-6 h-6 rounded border-l-2 border-[#ff79c6] flex items-center justify-center text-[#f8f8f2]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </div>
          <div className="text-[#6272a4]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <div className="text-[#6272a4]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
          </div>
        </div>

        {/* Sidebar Explorer */}
        <div
          className="w-52 border-r border-black/35 p-3 flex flex-col gap-1 shrink-0"
          style={{ backgroundColor: DRACULA.sidebar }}
        >
          <div className="text-[10px] font-bold uppercase tracking-widest text-[#6272a4] px-2 mb-1.5">
            Explorer
          </div>
          <div className="text-xs font-semibold text-[#f8f8f2] px-2 py-1 flex items-center gap-1.5">
            <span className="text-[#bd93f9]">▾</span>
            <span>src</span>
          </div>
          {sidebarFiles.map((file) => {
            const selected = file.name === activeFile;
            return (
              <div
                key={file.name}
                className={`px-2 py-1.5 rounded text-xs flex items-center gap-2 ${
                  selected
                    ? 'bg-[#44475a] text-[#f8f8f2] font-semibold'
                    : 'text-[#9ca3af]'
                }`}
                style={{ paddingLeft: `${10 + file.indent * 12}px` }}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: file.color }}
                />
                <span className="truncate">{file.name}</span>
              </div>
            );
          })}
        </div>

        {/* Coluna do Editor */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Abas */}
          <div
            className="h-9 flex items-center border-b border-black/30 shrink-0"
            style={{ backgroundColor: DRACULA.sidebar }}
          >
            {tabs.map((tab) => {
              const isActive = tab === activeFile;
              const tabPressed = isClicking && clickTarget === tab;
              return (
                <div
                  key={tab}
                  className={`h-full px-4 flex items-center gap-2 text-xs border-r border-black/25 ${
                    isActive
                      ? 'bg-[#282a36] text-[#f8f8f2] border-t-2 border-t-[#ff79c6] font-medium'
                      : tabPressed
                        ? 'bg-[#44475a] text-white'
                        : 'text-[#6272a4]'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-[#8be9fd]" />
                  <span>{tab}</span>
                </div>
              );
            })}
          </div>

          {/* Código-Fonte EXCLUSIVAMENTE em Fira Code */}
          <div
            className="flex-1 py-4 px-2 flex flex-col justify-start gap-1.5 overflow-hidden"
            style={{ fontFamily: FONTS.code }}
          >
            {codeLines.map((line, idx) => {
              const lineNum = idx + 1;
              const isCurrent = lineNum === activeLine;
              const shouldType =
                typingStartFrame !== undefined && idx === typingLineIndex;

              let remainingChars = shouldType
                ? Math.max(0, Math.floor((frame - typingStartFrame!) * charsPerFrame))
                : Number.MAX_SAFE_INTEGER;

              return (
                <div
                  key={lineNum}
                  className="flex items-center px-3 py-0.5 rounded text-[13.2px] leading-snug"
                  style={{
                    backgroundColor: isCurrent ? DRACULA.currentLine : 'transparent',
                  }}
                >
                  <span
                    className="w-9 text-right pr-4 select-none shrink-0 text-xs"
                    style={{
                      color: isCurrent ? DRACULA.fg : DRACULA.comment,
                    }}
                  >
                    {lineNum}
                  </span>

                  <div className="whitespace-pre flex items-center">
                    {line.tokens.map((tok, tIdx) => {
                      if (remainingChars <= 0) return null;
                      const slice = tok.text.slice(0, remainingChars);
                      remainingChars -= slice.length;
                      return (
                        <span key={tIdx} style={{ color: tok.color }}>
                          {slice}
                        </span>
                      );
                    })}
                    {isCurrent && caretVisible && (
                      <span className="inline-block w-[2px] h-4 bg-[#f8f8f2] ml-0.5" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Statusbar Dracula */}
      <div
        className="h-7 px-4 flex items-center justify-between text-[11px] font-medium shrink-0"
        style={{ backgroundColor: DRACULA.titleBar, color: DRACULA.fg }}
      >
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 rounded bg-[#bd93f9] text-[#191a21] font-bold">
            DRACULA
          </span>
          <span className="text-[#8be9fd]">main*</span>
          {isLoading && (
            <span className="flex items-center gap-1.5 text-[#50fa7b]">
              <span
                className="inline-block w-2.5 h-2.5 rounded-full border-2 border-[#50fa7b] border-t-transparent"
                style={{ transform: `rotate(${spinDeg}deg)` }}
              />
              <span>TS Server indexing...</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-4 text-[#6272a4]">
          <span>Ln {activeLine}, Col 18</span>
          <span>UTF-8</span>
          <span className="text-[#ff79c6]">TypeScript JSX</span>
        </div>
      </div>

      {cursorPosition && (
        <ParallaxCursor
          x={cursorPosition.x}
          y={cursorPosition.y}
          state={cursorState ?? (isLoading ? 'loading' : isClicking ? 'clicking' : 'text')}
        />
      )}
    </div>
  );
};
