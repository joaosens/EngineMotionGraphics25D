import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SFXPlayer } from './SFXPlayer';
import { getSpringPreset } from './physics';

interface GridTransitionProps {
  delayStart?: number;
  mode?: 'in' | 'out' | 'shatter';
  colorClass?: string;
  staggerStep?: number;
  cols?: number;
  rows?: number;
  enableSfx?: boolean;
  sfxVolume?: number;
}

/**
 * Transição de Matriz 12x24 (Grid Dissolve / Estilhaço Laranja).
 * Usa gridTemplateColumns e gridTemplateRows explícitos para compatibilidade total.
 */
export const GridTransition: React.FC<GridTransitionProps> = ({
  delayStart = 0,
  mode = 'shatter',
  colorClass = 'bg-orange-600',
  staggerStep = 1.0,
  cols = 12,
  rows = 24,
  enableSfx = true,
  sfxVolume = 0.85,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const total = cols * rows;

  return (
    <>
      {mode !== 'out' && (
        <SFXPlayer
          events={[
            {
              id: `grid-shatter-${delayStart}`,
              frame: Math.max(0, Math.round(delayStart)),
              sfxId: 'gridShatter',
              volume: sfxVolume,
              durationInFrames: 34,
            },
          ]}
          enabled={enableSfx}
        />
      )}
      <div
        className="absolute inset-0 grid z-50 pointer-events-none"
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
      }}
    >
      {Array.from({ length: total }).map((_, i) => {
        const x = i % cols;
        const y = Math.floor(i / cols);

        const diagonal =
          mode === 'shatter'
            ? (x + y) * staggerStep
            : mode === 'out'
              ? (cols - 1 - x + (rows - 1 - y)) * staggerStep * 0.6
              : (x + y) * staggerStep;

        const raw = spring({
          frame: frame - delayStart - diagonal,
          fps,
          config: getSpringPreset('gridCell'),
        });

        const scale = mode === 'out' ? 1 - raw : raw;
        const rotate = mode === 'shatter' ? (1 - raw) * ((x % 2 === 0 ? 1 : -1) * 18) : 0;

        return (
          <div
            key={i}
            className={`${colorClass} origin-center`}
            style={{
              transform: `scale(${Math.max(0, scale) * 1.04}) rotate(${rotate}deg)`,
              opacity: Math.max(0, Math.min(1, scale)),
            }}
          />
        );
      })}
      </div>
    </>
  );
};
