import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

interface CyberpunkGridProps {
  enterFrame?: number;
  speed?: number;
  accentColor?: string;
}

/**
 * Grade tridimensional Cyberpunk em CSS Grid / Background-Grid com rotateX
 * em verde neon e ciano escuro, com deslocamento contínuo para o observador.
 */
export const CyberpunkGrid: React.FC<CyberpunkGridProps> = ({
  enterFrame = 0,
  speed = 11,
  accentColor = '#00ff9d',
}) => {
  const frame = useCurrentFrame();
  const localFrame = Math.max(0, frame - enterFrame);

  const reveal = interpolate(localFrame, [0, 22], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const scrollY = (localFrame * speed) % 90;
  const horizonGlow = 0.55 + Math.sin(frame / 14) * 0.12;

  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none"
      style={{
        opacity: reveal,
        perspective: '780px',
      }}
    >
      {/* Brilho neon no horizonte */}
      <div
        className="absolute left-0 right-0 top-[46%] h-44"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0,255,157,0.34) 0%, rgba(8,145,178,0.22) 45%, transparent 75%)',
          opacity: horizonGlow,
          filter: 'blur(20px)',
        }}
      />

      {/* Plano de chão 3D inclinado com rotateX */}
      <div
        className="absolute left-[-40%] right-[-40%] bottom-[-18%] h-[78%]"
        style={{
          transformOrigin: '50% 0%',
          transform: 'rotateX(74deg)',
          backgroundImage: `
            linear-gradient(to right, ${accentColor}55 2px, transparent 2px),
            linear-gradient(to bottom, rgba(6,182,212,0.55) 2px, transparent 2px)
          `,
          backgroundSize: '90px 90px',
          backgroundPosition: `0px ${scrollY}px`,
          boxShadow: 'inset 0 120px 180px rgba(2, 6, 23, 0.96)',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.9) 24%, black 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.9) 24%, black 100%)',
        }}
      />
    </div>
  );
};
