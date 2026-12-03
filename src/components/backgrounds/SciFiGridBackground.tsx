import React from 'react';
import { useCurrentFrame } from 'remotion';

interface SciFiGridBackgroundProps {
  accentColor?: string;
  secondaryColor?: string;
  gridSize?: number;
  speed?: number;
  opacity?: number;
  showCrosshairs?: boolean;
  showScanline?: boolean;
}

/**
 * Malha de grid Sci-Fi minimalista animada via CSS puro e SVG (zero Three.js).
 * Combina micro-grid, macro-grid, cruzetas de coordenadas e linha de varredura.
 */
export const SciFiGridBackground: React.FC<SciFiGridBackgroundProps> = ({
  accentColor = '#38bdf8',
  secondaryColor = '#bd93f9',
  gridSize = 96,
  speed = 0.65,
  opacity = 0.45,
  showCrosshairs = true,
  showScanline = true,
}) => {
  const frame = useCurrentFrame();
  const microSize = Math.round(gridSize / 4);
  const shiftX = (frame * speed) % gridSize;
  const shiftY = (frame * speed * 0.6) % gridSize;
  const scanTopPct = ((frame * 0.45) % 120) - 10;

  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none"
      style={{ opacity }}
    >
      {/* Micro-grid fino CSS */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(to right, ${accentColor}16 1px, transparent 1px),
            linear-gradient(to bottom, ${accentColor}16 1px, transparent 1px)
          `,
          backgroundSize: `${microSize}px ${microSize}px`,
          backgroundPosition: `${shiftX}px ${shiftY}px`,
        }}
      />

      {/* Macro-grid principal CSS */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(to right, ${accentColor}38 1px, transparent 1px),
            linear-gradient(to bottom, ${secondaryColor}2e 1px, transparent 1px)
          `,
          backgroundSize: `${gridSize}px ${gridSize}px`,
          backgroundPosition: `${shiftX}px ${shiftY}px`,
        }}
      />

      {/* Cruzetas SVG de coordenadas */}
      {showCrosshairs && (
        <svg className="absolute inset-0 w-full h-full" opacity={0.45}>
          <defs>
            <pattern
              id="scifi-crosshair-pattern"
              width={gridSize * 2}
              height={gridSize * 2}
              patternUnits="userSpaceOnUse"
              patternTransform={`translate(${shiftX}, ${shiftY})`}
            >
              <path
                d={`M ${gridSize} ${gridSize - 7} V ${gridSize + 7} M ${gridSize - 7} ${gridSize} H ${gridSize + 7}`}
                stroke={accentColor}
                strokeWidth="1.4"
                fill="none"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#scifi-crosshair-pattern)" />
        </svg>
      )}

      {/* Linha de varredura Sci-Fi suave */}
      {showScanline && (
        <div
          className="absolute left-0 right-0 h-32"
          style={{
            top: `${scanTopPct}%`,
            background: `linear-gradient(180deg, transparent 0%, ${accentColor}1f 50%, transparent 100%)`,
          }}
        />
      )}

      {/* Máscara radial para esmaecer bordas */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, transparent 35%, rgba(5,7,13,0.78) 100%)',
        }}
      />
    </div>
  );
};
