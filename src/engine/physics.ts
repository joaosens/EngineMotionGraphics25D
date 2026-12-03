import { spring, useCurrentFrame, useVideoConfig, type SpringConfig } from 'remotion';
import { engineConfig } from './config';
import type { SpringConfigMap, SpringPresetName } from './types';

export const SPRING_PRESETS: SpringConfigMap = {
  snappy: { damping: 14, stiffness: 220, mass: 0.75 },
  heavyImpact: { damping: 18, stiffness: 320, mass: 1.2 },
  bouncyOvershoot: { damping: 9, stiffness: 180, mass: 0.85 },
  elasticPop: { damping: 12, stiffness: 180, mass: 0.8 },
  smoothPan: { damping: 24, stiffness: 90, mass: 1.1 },
  gridCell: { damping: 20, stiffness: 200, mass: 0.7 },
};

/**
 * Escala uma configuração de mola pela velocidade global (REMOTION_APP_SPRING_SPEED),
 * preservando o fator de amortecimento enquanto acelera ou suaviza a engine inteira.
 */
export const scaleSpringConfig = (
  base: Partial<SpringConfig>,
  speedMultiplier: number = engineConfig.physics.springSpeed
): Partial<SpringConfig> => {
  if (speedMultiplier === 1) return base;
  const sqrtSpeed = Math.sqrt(speedMultiplier);
  return {
    ...base,
    stiffness:
      base.stiffness !== undefined ? base.stiffness * speedMultiplier : undefined,
    mass: base.mass !== undefined ? base.mass / sqrtSpeed : undefined,
    damping: base.damping !== undefined ? base.damping * sqrtSpeed : undefined,
  };
};

export const getSpringPreset = (
  preset: SpringPresetName,
  speedMultiplier?: number
): Partial<SpringConfig> =>
  scaleSpringConfig(SPRING_PRESETS[preset], speedMultiplier);

export const usePresetSpring = (
  delayFrames: number,
  preset: SpringPresetName = 'elasticPop',
  durationInFrames?: number
) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return spring({
    frame: frame - delayFrames,
    fps,
    config: getSpringPreset(preset),
    durationInFrames,
  });
};

export interface InertFloatOptions {
  amplitudeY?: number;
  amplitudeX?: number;
  amplitudeRotate?: number;
  phaseOffset?: number;
  speedMultiplier?: number;
}

/**
 * Respiração orgânica e flutuação senoidal contínua vinculada ao useCurrentFrame().
 * Mantém todo personagem e cenário vivo sem nenhum frame 100% estático.
 */
export const useInertFloat = (opts: InertFloatOptions = {}) => {
  const frame = useCurrentFrame();
  const {
    amplitudeY = 15,
    amplitudeX = 4,
    amplitudeRotate = 3,
    phaseOffset = 0,
    speedMultiplier = 1,
  } = opts;

  const t = (frame + phaseOffset) * speedMultiplier;
  // Ciclo principal ~40 frames (6.36 = 40 / (2 * PI)) conforme blueprint 4.3
  const y = Math.sin(t / 6.36) * amplitudeY;
  const x = Math.sin(t / 11.2 + 0.7) * amplitudeX;
  const rotate = Math.cos(t / 8) * amplitudeRotate;

  return { y, x, rotate };
};

export interface GravityBounceParams {
  frame: number;
  startFrame: number;
  initialY: number;
  floorY: number;
  initialVelocity?: number;
  gravity?: number;
  restitution?: number;
  spinSpeed?: number;
}

export interface GravityBounceState {
  y: number;
  rotation: number;
  squashX: number;
  squashY: number;
  landed: boolean;
  visible: boolean;
}

/**
 * Simulação determinística frame-a-frame de queda gravitacional e quiques amortecidos
 * contra um plano invisível de mesa (floorY).
 */
export const computeGravityBounce = ({
  frame,
  startFrame,
  initialY,
  floorY,
  initialVelocity = 4,
  gravity = 3.2,
  restitution = 0.46,
  spinSpeed = 6,
}: GravityBounceParams): GravityBounceState => {
  const elapsed = Math.floor(frame - startFrame);
  if (elapsed < 0) {
    return {
      y: initialY,
      rotation: 0,
      squashX: 1,
      squashY: 1,
      landed: false,
      visible: false,
    };
  }

  let y = initialY;
  let vy = initialVelocity;
  let rot = -18;
  let currentSpin = spinSpeed;
  let lastImpactAge = 999;
  let bounceCount = 0;

  for (let step = 0; step < elapsed; step++) {
    vy += gravity;
    y += vy;
    rot += currentSpin;
    lastImpactAge++;

    if (y >= floorY) {
      y = floorY;
      if (Math.abs(vy) > 3.8 && bounceCount < 5) {
        vy = -vy * restitution;
        currentSpin *= -0.55;
        lastImpactAge = 0;
        bounceCount++;
      } else {
        vy = 0;
        currentSpin = 0;
        // Assenta ângulo final próximo ao plano da mesa
        rot = Math.round(rot / 15) * 4;
      }
    }
  }

  // Deformação squash & stretch nos 4 frames após impacto
  const squashImpulse = lastImpactAge < 4 ? Math.exp(-lastImpactAge * 0.7) * 0.16 : 0;
  const landed = y >= floorY - 0.5 && Math.abs(vy) < 1;

  return {
    y,
    rotation: rot,
    squashX: 1 + squashImpulse,
    squashY: 1 - squashImpulse,
    landed,
    visible: true,
  };
};

export interface KickOutParams {
  frame: number;
  kickFrame: number;
  direction?: 1 | -1;
  fps?: number;
}

export const computeKickOut = ({
  frame,
  kickFrame,
  direction = 1,
  fps = 30,
}: KickOutParams) => {
  const active = frame >= kickFrame;
  if (!active) {
    return { x: 0, y: 0, rotateZ: 0, scaleX: 1, scaleY: 1, opacity: 1 };
  }

  const kickProgress = spring({
    frame: frame - kickFrame,
    fps,
    config: scaleSpringConfig({ damping: 16, stiffness: 140, mass: 0.6 }),
  });

  const elapsed = frame - kickFrame;
  const stretchImpulse = elapsed < 4 ? Math.exp(-elapsed * 0.5) * 0.22 : 0;

  return {
    x: direction * kickProgress * 1450,
    y: -Math.sin(Math.min(1, kickProgress) * Math.PI) * 180 + kickProgress * 120,
    rotateZ: direction * kickProgress * 540,
    scaleX: 1 + stretchImpulse,
    scaleY: 1 - stretchImpulse * 0.6,
    opacity: kickProgress > 0.88 ? Math.max(0, 1 - (kickProgress - 0.88) / 0.12) : 1,
  };
};

export interface CameraShakeParams {
  frame: number;
  impactFrame: number;
  intensity?: number;
  decay?: number;
}

export const computeCameraShake = ({
  frame,
  impactFrame,
  intensity = 22,
  decay = 0.22,
}: CameraShakeParams) => {
  const dt = frame - impactFrame;
  if (dt < 0 || dt > 25) {
    return { x: 0, y: 0, rotate: 0 };
  }

  const envelope = Math.exp(-dt * decay);
  return {
    x: Math.sin(dt * 2.7) * intensity * envelope,
    y: Math.cos(dt * 3.4) * intensity * 0.85 * envelope,
    rotate: Math.sin(dt * 4.1) * (intensity * 0.14) * envelope,
  };
};
