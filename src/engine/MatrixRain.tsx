import React, { useMemo } from 'react';
import { random, useCurrentFrame } from 'remotion';
import { FONTS } from '../styles/fonts';
import { engineConfig } from './config';

interface MatrixRainProps {
  columns?: number;
  rowsPerColumn?: number;
  opacity?: number;
  fadeBottomPct?: number;
}

/**
 * Chuva binária determinística (0 e 1) estilo Matrix com gradiente linear vertical
 * que faz os dígitos desaparecerem suavemente antes de tocar o chão 3D.
 */
export const MatrixRain: React.FC<MatrixRainProps> = ({
  columns = 24,
  rowsPerColumn = 22,
  opacity = 0.9,
  fadeBottomPct = 74,
}) => {
  const frame = useCurrentFrame();

  const columnConfigs = useMemo(() => {
    return Array.from({ length: columns }).map((_, colIdx) => ({
      colIdx,
      speed: 0.42 + random(`matrix-spd-${colIdx}`) * 0.72,
      offset: random(`matrix-off-${colIdx}`) * 40,
      trailLength: 7 + Math.floor(random(`matrix-len-${colIdx}`) * 9),
      fontSize: 22 + Math.floor(random(`matrix-fs-${colIdx}`) * 10),
    }));
  }, [columns]);

  if (!engineConfig.features.enableHeavyParticles) {
    return null;
  }

  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none select-none"
      style={{
        opacity,
        fontFamily: FONTS.mono,
        maskImage: `linear-gradient(to bottom, transparent 0%, black 10%, black ${fadeBottomPct - 18}%, transparent ${fadeBottomPct}%)`,
        WebkitMaskImage: `linear-gradient(to bottom, transparent 0%, black 10%, black ${fadeBottomPct - 18}%, transparent ${fadeBottomPct}%)`,
      }}
    >
      <div className="flex justify-between px-4 w-full h-full">
        {columnConfigs.map((col) => {
          const headPos =
            (frame * col.speed + col.offset) % (rowsPerColumn + col.trailLength);

          return (
            <div
              key={col.colIdx}
              className="flex flex-col items-center leading-none"
              style={{ fontSize: `${col.fontSize}px` }}
            >
              {Array.from({ length: rowsPerColumn }).map((_, rowIdx) => {
                const dist = headPos - rowIdx;
                if (dist < 0 || dist > col.trailLength) {
                  return (
                    <span key={rowIdx} className="opacity-0 my-1">
                      0
                    </span>
                  );
                }

                const isHead = dist < 1.2;
                const trailAlpha = Math.max(0, 1 - dist / col.trailLength);
                const flipTick = Math.floor(frame / 4 + col.colIdx * 3 + rowIdx);
                const bit =
                  random(`bit-${col.colIdx}-${rowIdx}-${flipTick}`) > 0.5 ? '1' : '0';

                return (
                  <span
                    key={rowIdx}
                    className="my-1 font-bold"
                    style={{
                      color: isHead ? '#d9fff0' : '#00ff9d',
                      opacity: isHead ? 1 : trailAlpha * 0.85,
                      textShadow: isHead
                        ? '0 0 14px #ffffff, 0 0 24px #00ff9d'
                        : '0 0 8px rgba(0, 255, 157, 0.6)',
                    }}
                  >
                    {bit}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};
