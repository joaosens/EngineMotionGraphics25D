import React, { useMemo } from 'react';
import { random, useCurrentFrame } from 'remotion';
import { engineConfig } from '../../engine/config';
import { FONTS } from '../../styles/fonts';

interface AsciiPatternBackgroundProps {
  cols?: number;
  rows?: number;
  tint?: string;
  opacity?: number;
  speed?: number;
}

const ASCII_GLYPHS = ['·', ':', '+', '=', '*', '#', '/', '\\', '0', '1', '░'];

/**
 * Padrões ASCII esmaecidos determinísticos para profundidade e contraste no eixo Z.
 * Utiliza onda de luminosidade contínua e máscara radial sem causar ruído nas janelas.
 */
export const AsciiPatternBackground: React.FC<AsciiPatternBackgroundProps> = ({
  cols = 28,
  rows = 40,
  tint = '#8be9fd',
  opacity = 0.16,
  speed = 0.08,
}) => {
  const frame = useCurrentFrame();

  const cells = useMemo(() => {
    return Array.from({ length: rows }).map((_, r) =>
      Array.from({ length: cols }).map((__, c) => {
        const idx = Math.floor(random(`ascii-${r}-${c}`) * ASCII_GLYPHS.length);
        return {
          glyph: ASCII_GLYPHS[idx],
          seed: random(`ascii-s-${r}-${c}`),
        };
      })
    );
  }, [cols, rows]);

  if (!engineConfig.features.enableHeavyParticles) {
    return null;
  }

  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none select-none flex flex-col justify-between py-6 px-5"
      style={{
        opacity,
        fontFamily: FONTS.code,
        maskImage:
          'radial-gradient(circle at 50% 48%, rgba(0,0,0,0.9) 25%, rgba(0,0,0,0.35) 75%, transparent 100%)',
        WebkitMaskImage:
          'radial-gradient(circle at 50% 48%, rgba(0,0,0,0.9) 25%, rgba(0,0,0,0.35) 75%, transparent 100%)',
      }}
    >
      {cells.map((row, r) => (
        <div key={r} className="flex justify-between w-full text-xl leading-none">
          {row.map((cell, c) => {
            const wave =
              0.35 +
              0.65 *
                Math.abs(
                  Math.sin(frame * speed + r * 0.28 + c * 0.21 + cell.seed * 6)
                );
            const charIdx =
              (Math.floor(frame * 0.05 + cell.seed * 12) + r + c) %
              ASCII_GLYPHS.length;
            const displayChar = cell.seed > 0.72 ? ASCII_GLYPHS[charIdx] : cell.glyph;

            return (
              <span
                key={c}
                style={{
                  color: tint,
                  opacity: wave,
                }}
              >
                {displayChar}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
