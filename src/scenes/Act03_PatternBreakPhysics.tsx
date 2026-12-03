import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FallingPhysicsProp } from '../assets/DeskProps';
import { BloodRedImpactBg, BokehWoodBg } from '../assets/Environments';
import { PixelAvatar } from '../assets/PixelAvatar';
import { PixelDetective } from '../assets/PixelDetective';
import { PixelSmoke } from '../assets/PixelSmoke';
import { Camera25D, ParallaxLayer } from '../engine/Camera25D';
import { KineticText } from '../engine/KineticText';
import { SFXPlayer } from '../engine/SFXPlayer';
import { SpatialLayer } from '../engine/SpatialLayer';
import { VignetteOverlay } from '../engine/VignetteOverlay';
import { SPRING_PRESETS, computeCameraShake, useInertFloat } from '../engine/physics';
import type { FallingPropSpec } from '../engine/types';

const FALLING_PROPS: FallingPropSpec[] = [
  {
    id: 'book-1',
    kind: 'book',
    x: 205,
    startFrame: 60,
    initialY: -180,
    floorY: 1390,
    initialVelocity: 8,
    gravity: 3.3,
    restitution: 0.45,
    spinSpeed: -7,
    color: '#dc2626',
    accentColor: '#fef08a',
    scale: 1.05,
    zIndex: 18,
  },
  {
    id: 'vhs-1',
    kind: 'vhs',
    x: 840,
    startFrame: 65,
    initialY: -220,
    floorY: 1410,
    initialVelocity: 10,
    gravity: 3.5,
    restitution: 0.48,
    spinSpeed: 8,
    color: '#18181b',
    accentColor: '#f97316',
    scale: 1.08,
    zIndex: 22,
  },
  {
    id: 'book-2',
    kind: 'book',
    x: 375,
    startFrame: 72,
    initialY: -200,
    floorY: 1425,
    initialVelocity: 12,
    gravity: 3.7,
    restitution: 0.42,
    spinSpeed: 6,
    color: '#2563eb',
    accentColor: '#e0f2fe',
    scale: 0.96,
    zIndex: 25,
  },
  {
    id: 'floppy-1',
    kind: 'floppy',
    x: 690,
    startFrame: 77,
    initialY: -190,
    floorY: 1405,
    initialVelocity: 14,
    gravity: 3.6,
    restitution: 0.5,
    spinSpeed: -9,
    color: '#0d9488',
    scale: 1.0,
    zIndex: 24,
  },
  {
    id: 'vhs-2',
    kind: 'vhs',
    x: 260,
    startFrame: 84,
    initialY: -240,
    floorY: 1455,
    initialVelocity: 11,
    gravity: 3.4,
    restitution: 0.44,
    spinSpeed: 5,
    color: '#27272a',
    accentColor: '#facc15',
    scale: 0.95,
    zIndex: 28,
  },
  {
    id: 'book-3',
    kind: 'book',
    x: 890,
    startFrame: 89,
    initialY: -210,
    floorY: 1450,
    initialVelocity: 12,
    gravity: 3.8,
    restitution: 0.4,
    spinSpeed: -6,
    color: '#7c3aed',
    accentColor: '#f5d0fe',
    scale: 0.92,
    zIndex: 26,
  },
];

/**
 * Ato 3 (00:06 - 00:10 | Frames 180-300): A Quebra de Padrão e Queda Física.
 * Parte A (0-50): "PERGUNTA ERRADA" em fundo sangue arremessa o detetive com fumaça pixel.
 * Parte B (50-120): Mesa de madeira + bokeh amarelo, avatar sobe e lixo 3D quica na mesa.
 */
export const Act03_PatternBreakPhysics: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isPartB = frame >= 50;

  // Parte A: Impacto & Arremesso do Detetive
  const impactFrame = 8;
  const shake = computeCameraShake({
    frame,
    impactFrame,
    intensity: 28,
    decay: 0.2,
  });

  const throwProgress = interpolate(frame, [impactFrame, 44], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const detectiveThrowY = throwProgress * 640;
  const detectiveThrowZ = -throwProgress * 520;
  const detectiveSpinX = throwProgress * 390;
  const detectiveSpinZ = throwProgress * -55;

  // Parte B: Avatar sobe de trás da mesa (frames 50-120)
  const localB = Math.max(0, frame - 50);
  const avatarRise = spring({
    frame: localB - 4,
    fps,
    config: SPRING_PRESETS.bouncyOvershoot,
  });
  const avatarFloat = useInertFloat({
    amplitudeY: 9,
    amplitudeX: 4,
    amplitudeRotate: 2.2,
  });

  if (!isPartB) {
    return (
      <div className="relative w-full h-full overflow-hidden bg-red-950">
        <Camera25D
          shake={shake}
          keyframes={[
            { frame: 0, zoom: 1.08, x: 0, y: 0 },
            { frame: 10, zoom: 1.18, x: 0, y: -10 },
            { frame: 50, zoom: 1.04, x: 0, y: 0 },
          ]}
        >
          <ParallaxLayer depth={0.3} zOffset={-140}>
            <BloodRedImpactBg impactFrame={impactFrame} />
          </ParallaxLayer>

          {/* Detetive arremessado para trás e para baixo girando em X */}
          <ParallaxLayer
            depth={0.9}
            zOffset={20}
            className="flex items-center justify-center pt-40"
          >
            <div
              className="preserve-3d"
              style={{
                transformStyle: 'preserve-3d',
                transform: `translate3d(0px, ${detectiveThrowY}px, ${detectiveThrowZ}px) rotateX(${detectiveSpinX}deg) rotateZ(${detectiveSpinZ}deg)`,
              }}
            >
              <PixelDetective size={350} />
            </div>
          </ParallaxLayer>

          {/* Fumaça de impacto em pixel art */}
          <ParallaxLayer
            depth={1.05}
            zOffset={90}
            className="flex items-center justify-center pt-20"
          >
            <PixelSmoke impactFrame={impactFrame} size={460} />
          </ParallaxLayer>

          {/* Texto de impacto brutal no centro */}
          <ParallaxLayer
            depth={1.15}
            zOffset={90}
            className="flex items-center justify-center px-12"
          >
            <KineticText
              text="PERGUNTA ERRADA"
              startFrame={4}
              wordStagger={4}
              preset="heavyImpact"
              variant="slam"
              font="impact"
              shadow="extreme"
              className="text-[106px] tracking-wide leading-[0.98] text-white"
              highlights={{
                PERGUNTA: { color: '#ffffff', uppercase: true },
                ERRADA: {
                  color: '#fde047',
                  scaleBoost: 1.12,
                  glow: true,
                  glowColor: 'rgba(250, 204, 21, 0.75)',
                },
              }}
            />
          </ParallaxLayer>
        </Camera25D>

        <VignetteOverlay intensity={0.7} />
      </div>
    );
  }

  // Parte B: Mesa de Madeira + Bokeh + Avatar subindo + Props quicando
  const avatarRiseY = interpolate(avatarRise, [0, 1], [520, 0]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#120b05]">
      <Camera25D
        keyframes={[
          { frame: 50, zoom: 1.05, x: 0, y: 18 },
          { frame: 120, zoom: 1.0, x: 0, y: -8 },
        ]}
      >
        <ParallaxLayer depth={0.4} zOffset={-100}>
          <BokehWoodBg tableTopPct={70} />
        </ParallaxLayer>

        {/* Avatar Laranja subindo de trás da mesa */}
        <div
          className="absolute left-1/2 top-[960px] z-10"
          style={{
            transform: `translate(-50%, 0px) translate3d(${avatarFloat.x}px, ${avatarRiseY + avatarFloat.y}px, 0px) rotate(${avatarFloat.rotate}deg)`,
          }}
        >
          <SpatialLayer shadow="float">
            <PixelAvatar size={360} mood="focused" />
          </SpatialLayer>
        </div>

        {/* Props 2.5D caindo com gravidade e quicando na superfície da mesa */}
        {FALLING_PROPS.map((spec) => (
          <FallingPhysicsProp key={spec.id} spec={spec} />
        ))}
      </Camera25D>

      <VignetteOverlay intensity={0.55} />
      <SFXPlayer
        events={FALLING_PROPS.map((spec, idx) => ({
          id: `bounce-${spec.id}`,
          frame: spec.startFrame + 28 - 50,
          sfxId: 'objectBounce',
          volume: Math.max(0.35, 0.65 - idx * 0.04),
        }))}
      />
    </div>
  );
};
