import React from 'react';
import { ParallaxItem } from '../../engine/ParallaxContainer';
import { engineConfig } from '../../engine/config';
import { AsciiPatternBackground } from './AsciiPatternBackground';
import {
  DarkAtmosphereBackground,
  type BackdropTheme,
} from './DarkAtmosphereBackground';
import { SciFiGridBackground } from './SciFiGridBackground';

interface SpatialBackdropProps {
  theme?: BackdropTheme;
  zDepth?: number;
  showDarkGradient?: boolean;
  showSciFiGrid?: boolean;
  showAsciiPattern?: boolean;
  gridAccent?: string;
  asciiTint?: string;
}

const DEFAULT_TINTS: Record<BackdropTheme, { grid: string; secondary: string; ascii: string }> = {
  dracula: { grid: '#bd93f9', secondary: '#8be9fd', ascii: '#8be9fd' },
  cyber: { grid: '#00ff9d', secondary: '#06b6d4', ascii: '#38bdf8' },
  obsidian: { grid: '#f97316', secondary: '#6366f1', ascii: '#cbd5e1' },
  'dark-tech': {
    grid: engineConfig.colors.accent,
    secondary: engineConfig.colors.alert,
    ascii: engineConfig.colors.accent,
  },
};

/**
 * Compositor de fundo profundo em -Z dentro de <ParallaxContainer>.
 * Usa compensateScale={true} + margem extra (scale=1.18) para zero clipping sob pan/tilt.
 */
export const SpatialBackdrop: React.FC<SpatialBackdropProps> = ({
  theme = 'dracula',
  zDepth = -780,
  showDarkGradient = true,
  showSciFiGrid = true,
  showAsciiPattern = true,
  gridAccent,
  asciiTint,
}) => {
  const palette = DEFAULT_TINTS[theme];

  return (
    <ParallaxItem
      z={zDepth}
      scale={1.18}
      compensateScale
      autoShadow={false}
    >
      <div className="relative w-full h-full">
        {showDarkGradient && <DarkAtmosphereBackground variant={theme} />}
        {showSciFiGrid && (
          <SciFiGridBackground
            accentColor={gridAccent ?? palette.grid}
            secondaryColor={palette.secondary}
            opacity={0.44}
          />
        )}
        {showAsciiPattern && (
          <AsciiPatternBackground
            tint={asciiTint ?? palette.ascii}
            opacity={0.14}
          />
        )}
      </div>
    </ParallaxItem>
  );
};
