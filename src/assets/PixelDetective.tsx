import React from 'react';
import { useCurrentFrame } from 'remotion';

interface PixelDetectiveProps {
  size?: number;
  className?: string;
  style?: React.CSSProperties;
  shadowClass?: string;
}

/**
 * Sprite em Pixel Art do Detetive de sobretudo e chapéu fedora.
 * Renderiza com bordas duras (crispEdges + rendering-pixelated), sem blur.
 */
export const PixelDetective: React.FC<PixelDetectiveProps> = ({
  size = 280,
  className = '',
  style,
  shadowClass = 'drop-shadow-[0_15px_15px_rgba(0,0,0,0.5)]',
}) => {
  const frame = useCurrentFrame();
  // Piscada determinística rápida a cada ~95 frames
  const isBlinking = frame % 95 >= 91;

  // Grid 24x28 renderizado em pixel art nítido
  const palette: Record<string, string> = {
    O: '#16110e', // Outline escuro
    H: '#4b3626', // Chapéu marrom base
    h: '#6c4f37', // Chapéu luz
    B: '#1f1916', // Faixa do chapéu / sapatos
    S: '#f1c29b', // Pele
    s: '#d49a6a', // Pele sombra
    E: '#111827', // Olhos
    C: '#c79b66', // Sobretudo bege
    c: '#9f7545', // Sobretudo sombra
    l: '#e5be8a', // Sobretudo destaque/lapela
    T: '#27272a', // Calça/interno
    G: '#facc15', // Fivela/botão dourado
    W: '#ffffff', // Brilho olho
  };

  const sprite = [
    '........OOOOOOOO........',
    '.......OHHHHHHHHO.......',
    '......OHhhHHHHHHHO......',
    '......OHHHHHHHHHHO......',
    '......OBBBBBBBBBBO......',
    '....OOOOOOOOOOOOOOOO....',
    '...OHHHHHHHHHHHHHHHHO...',
    '....OOOOOOOOOOOOOOOO....',
    '......OSSSSSSSSSSO......',
    '.....OSSSWEOOSWEsSO.....',
    '.....OSSSSSSSSSSssO.....',
    '......OSSSSBBSSSSO......',
    '.....OOCCCCCCCCCCOO.....',
    '....OllCCCOOOOCCClcO....',
    '...OlllCCCOGGOCcclccO...',
    '...OCCCCCCOOOOccccccO...',
    '..OCCCCCCCCCCCCCCCCccO..',
    '..OCCCcCCCCCCCCCCcCccO..',
    '..OCCCcCCCCCCCCCCcCccO..',
    '..OSSOcCCCCCCCCCCcOSSO..',
    '..OOO.OCCCCOOCCCCO.OOO..',
    '......OCCCCOOCCCCO......',
    '......OCCCCOOCCCCO......',
    '......OTTTTOOTTTTO......',
    '......OTTTTOOTTTTO......',
    '.....OBBBBBOOBBBBBO.....',
    '.....OOOOOOO.OOOOOO.....',
  ];

  const rows = sprite.length;
  const cols = sprite[0].length;

  return (
    <svg
      width={size}
      height={(size * rows) / cols}
      viewBox={`0 0 ${cols} ${rows}`}
      shapeRendering="crispEdges"
      className={`rendering-pixelated ${shadowClass} ${className}`}
      style={{ imageRendering: 'pixelated', ...style }}
    >
      {sprite.map((row, y) =>
        row.split('').map((cell, x) => {
          if (cell === '.') return null;
          let fill = palette[cell];
          if (isBlinking && y === 9 && (cell === 'E' || cell === 'W')) {
            fill = palette.s;
          }
          return (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={1}
              height={1}
              fill={fill}
              shapeRendering="crispEdges"
            />
          );
        })
      )}
    </svg>
  );
};
