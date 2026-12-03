import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

interface PixelSmokeProps {
  impactFrame: number;
  size?: number;
}

/**
 * Fumaça de impacto em pixel art com expansão radial e dissipação determinística.
 */
export const PixelSmoke: React.FC<PixelSmokeProps> = ({
  impactFrame,
  size = 380,
}) => {
  const frame = useCurrentFrame();
  const dt = frame - impactFrame;
  if (dt < 0 || dt > 34) return null;

  const progress = interpolate(dt, [0, 34], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const puffs = [
    { dx: -110, dy: -55, delay: 0, s: 1.0 },
    { dx: 115, dy: -45, delay: 1, s: 0.95 },
    { dx: -65, dy: 70, delay: 2, s: 0.85 },
    { dx: 75, dy: 65, delay: 1, s: 0.9 },
    { dx: 0, dy: -90, delay: 0, s: 1.15 },
    { dx: 0, dy: 15, delay: 0, s: 1.25 },
  ];

  return (
    <div
      className="relative pointer-events-none"
      style={{ width: size, height: size }}
    >
      {puffs.map((puff, idx) => {
        const local = Math.max(0, dt - puff.delay);
        const expand = interpolate(local, [0, 26], [0.25, 1.35], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const opacity = interpolate(local, [0, 5, 28], [0.95, 0.85, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

        return (
          <svg
            key={idx}
            width={110 * puff.s}
            height={110 * puff.s}
            viewBox="0 0 12 12"
            shapeRendering="crispEdges"
            className="absolute left-1/2 top-1/2 rendering-pixelated"
            style={{
              imageRendering: 'pixelated',
              opacity,
              transform: `translate(-50%, -50%) translate(${puff.dx * progress * 1.4}px, ${puff.dy * progress * 1.4}px) scale(${expand})`,
            }}
          >
            <rect x="3" y="1" width="6" height="10" fill="#e5e7eb" shapeRendering="crispEdges" />
            <rect x="1" y="3" width="10" height="6" fill="#d1d5db" shapeRendering="crispEdges" />
            <rect x="2" y="2" width="8" height="8" fill="#f3f4f6" shapeRendering="crispEdges" />
            <rect x="4" y="4" width="4" height="4" fill="#ffffff" shapeRendering="crispEdges" />
            <rect x="2" y="7" width="3" height="2" fill="#9ca3af" shapeRendering="crispEdges" />
          </svg>
        );
      })}
    </div>
  );
};
