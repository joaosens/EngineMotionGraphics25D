import React from 'react';
import { useCurrentFrame } from 'remotion';

interface PixelAvatarProps {
  size?: number;
  mood?: 'neutral' | 'focused' | 'excited';
  className?: string;
  style?: React.CSSProperties;
  shadowClass?: string;
}

/**
 * Avatar quadrado laranja ("Diretor Mizak") em pixel art com bordas duras (crispEdges).
 */
export const PixelAvatar: React.FC<PixelAvatarProps> = ({
  size = 260,
  mood = 'focused',
  className = '',
  style,
  shadowClass = 'drop-shadow-[0_18px_18px_rgba(0,0,0,0.65)]',
}) => {
  const frame = useCurrentFrame();
  const isBlinking = frame % 110 >= 106;

  const palette: Record<string, string> = {
    O: '#180d05', // Outline escuro
    L: '#fdba74', // Topo iluminado
    M: '#f97316', // Laranja vibrante principal
    D: '#c2410c', // Sombra laranja escuro
    W: '#ffffff', // Esclera / brilho
    B: '#0f172a', // Pupila / boca
    G: '#fde047', // Brilho dourado / visor
  };

  const mouthRow =
    mood === 'excited'
      ? '..OMMMBBBBBBBBBBMMMO..'
      : mood === 'focused'
        ? '..OMMMMMBBBBBBMMMMMO..'
        : '..OMMMMMBBBBBBMMMMMO..';

  const sprite = [
    '..OOOOOOOOOOOOOOOOOO..',
    '.OLLLLLLLLLLLLLLLLLLO.',
    'OLMMMMMMMMMMMMMMMMMMDO',
    'OMMMMMMMMMMMMMMMMMMMDO',
    'OMMMMMMMMMMMMMMMMMMMDO',
    'OMMMMWBBBMMMMWBBBMMMDO',
    'OMMMMWWBBMMMMWWBBMMMDO',
    'OMMMMBBBBMMMMBBBBMMMDO',
    'OMMMMMMMMMMMMMMMMMMMDO',
    'OMMMMMMMGGGGGGMMMMMMDO',
    'OMMMMMMMMMMMMMMMMMMMDO',
    mouthRow,
    'OMMMMMMMMMMMMMMMMMMMDO',
    'ODDDDDDDDDDDDDDDDDDDDO',
    '.ODDDDDDDDDDDDDDDDDDO.',
    '..OOOOOOOOOOOOOOOOOO..',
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
          if (isBlinking && (y === 5 || y === 6) && (cell === 'W' || cell === 'B')) {
            fill = y === 6 ? palette.O : palette.M;
          }
          if (mood === 'excited' && y === 9 && cell === 'G') {
            fill = palette.M;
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
