import React from 'react';
import { useCurrentFrame } from 'remotion';
import { engineConfig, hexToRgba } from '../../engine/config';

export type BackdropTheme = 'dracula' | 'cyber' | 'obsidian' | 'dark-tech';

interface DarkAtmosphereBackgroundProps {
  variant?: BackdropTheme;
  intensity?: number;
}

const THEME_PALETTES: Record<
  BackdropTheme,
  { base: string; orb1: string; orb2: string; orb3: string }
> = {
  dracula: {
    base: '#07080f',
    orb1: 'rgba(189, 147, 249, 0.24)', // Dracula Purple
    orb2: 'rgba(139, 233, 253, 0.16)', // Dracula Cyan
    orb3: 'rgba(255, 121, 198, 0.14)', // Dracula Pink
  },
  cyber: {
    base: '#030712',
    orb1: 'rgba(6, 182, 212, 0.24)',
    orb2: 'rgba(16, 185, 129, 0.16)',
    orb3: 'rgba(59, 130, 246, 0.16)',
  },
  obsidian: {
    base: '#050507',
    orb1: 'rgba(249, 115, 22, 0.18)',
    orb2: 'rgba(99, 102, 241, 0.16)',
    orb3: 'rgba(255, 255, 255, 0.06)',
  },
  'dark-tech': {
    base: '#05070b',
    orb1: hexToRgba(engineConfig.colors.accent, 0.22),
    orb2: hexToRgba(engineConfig.colors.alert, 0.16),
    orb3: hexToRgba(engineConfig.colors.accent, 0.08),
  },
};

/**
 * Fundo de gradientes escuros profundos em CSS puro com orbes atmosféricos em drift
 * e ruído SVG sutil para destacar janelas 2D em camadas Z positivas.
 */
export const DarkAtmosphereBackground: React.FC<DarkAtmosphereBackgroundProps> = ({
  variant = 'dracula',
  intensity = 1,
}) => {
  const frame = useCurrentFrame();
  const palette = THEME_PALETTES[variant];

  const drift1X = Math.sin(frame / 34) * 55;
  const drift1Y = Math.cos(frame / 28) * 45;
  const drift2X = Math.cos(frame / 30) * 60;
  const drift2Y = Math.sin(frame / 24) * 50;

  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none"
      style={{ backgroundColor: palette.base }}
    >
      {/* Orbe 1 */}
      <div
        className="absolute -left-24 top-24 w-[820px] h-[820px] rounded-full"
        style={{
          background: `radial-gradient(circle, ${palette.orb1} 0%, transparent 68%)`,
          opacity: intensity,
          transform: `translate3d(${drift1X}px, ${drift1Y}px, 0px)`,
          filter: 'blur(36px)',
        }}
      />

      {/* Orbe 2 */}
      <div
        className="absolute -right-28 bottom-44 w-[860px] h-[860px] rounded-full"
        style={{
          background: `radial-gradient(circle, ${palette.orb2} 0%, transparent 68%)`,
          opacity: intensity,
          transform: `translate3d(${drift2X}px, ${drift2Y}px, 0px)`,
          filter: 'blur(40px)',
        }}
      />

      {/* Orbe 3 central suave */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[740px] h-[740px] rounded-full"
        style={{
          background: `radial-gradient(circle, ${palette.orb3} 0%, transparent 70%)`,
          opacity: intensity * 0.85,
          filter: 'blur(44px)',
        }}
      />

      {/* Textura SVG ultra-sutil anti-banding */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.04]">
        <filter id="dark-atmo-noise">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.75"
            numOctaves="2"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#dark-atmo-noise)" />
      </svg>

      {/* Vinheta de profundidade */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, transparent 36%, rgba(0,0,0,0.72) 100%)',
        }}
      />
    </div>
  );
};
