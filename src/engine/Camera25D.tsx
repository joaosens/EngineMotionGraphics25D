import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import type { CameraKeyframe, CameraState } from './types';

interface Camera25DProps {
  children: React.ReactNode;
  keyframes?: CameraKeyframe[];
  state?: CameraState;
  perspective?: number;
  shake?: { x: number; y: number; rotate: number };
  ambientBreathing?: boolean;
  breathingIntensity?: number;
  className?: string;
}

const interpolateKeyframes = (
  frame: number,
  keyframes: CameraKeyframe[]
): Required<CameraState> => {
  const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);
  if (sorted.length === 0) {
    return { x: 0, y: 0, zoom: 1, rotateZ: 0, rotateX: 0, rotateY: 0 };
  }
  if (sorted.length === 1) {
    const k = sorted[0];
    return {
      x: k.x ?? 0,
      y: k.y ?? 0,
      zoom: k.zoom ?? 1,
      rotateZ: k.rotateZ ?? 0,
      rotateX: k.rotateX ?? 0,
      rotateY: k.rotateY ?? 0,
    };
  }

  const inputRange = sorted.map((k) => k.frame);
  const interp = (key: keyof CameraState, fallback: number) =>
    interpolate(
      frame,
      inputRange,
      sorted.map((k) => k[key] ?? fallback),
      {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      }
    );

  return {
    x: interp('x', 0),
    y: interp('y', 0),
    zoom: interp('zoom', 1),
    rotateZ: interp('rotateZ', 0),
    rotateX: interp('rotateX', 0),
    rotateY: interp('rotateY', 0),
  };
};

/**
 * Rig de Câmera 2.5D com suporte a keyframes de pan/zoom/tilt, shake de impacto
 * e respiração orgânica contínua para manter a profundidade cinematográfica.
 */
export const Camera25D: React.FC<Camera25DProps> = ({
  children,
  keyframes,
  state,
  perspective = 1200,
  shake,
  ambientBreathing = true,
  breathingIntensity = 1,
  className = '',
}) => {
  const frame = useCurrentFrame();

  const base = keyframes
    ? interpolateKeyframes(frame, keyframes)
    : {
        x: state?.x ?? 0,
        y: state?.y ?? 0,
        zoom: state?.zoom ?? 1,
        rotateZ: state?.rotateZ ?? 0,
        rotateX: state?.rotateX ?? 0,
        rotateY: state?.rotateY ?? 0,
      };

  const breathX = ambientBreathing ? Math.sin(frame / 22) * 5 * breathingIntensity : 0;
  const breathY = ambientBreathing ? Math.cos(frame / 17) * 4 * breathingIntensity : 0;
  const breathRot = ambientBreathing ? Math.sin(frame / 29) * 0.35 * breathingIntensity : 0;

  const totalX = base.x + breathX + (shake?.x ?? 0);
  const totalY = base.y + breathY + (shake?.y ?? 0);
  const totalRotZ = base.rotateZ + breathRot + (shake?.rotate ?? 0);

  return (
    <div
      className={`absolute inset-0 overflow-hidden ${className}`}
      style={{ perspective: `${perspective}px` }}
    >
      <div
        className="relative w-full h-full preserve-3d"
        style={{
          transformStyle: 'preserve-3d',
          transform: `translate3d(${totalX}px, ${totalY}px, 0px) scale(${base.zoom}) rotateX(${base.rotateX}deg) rotateY(${base.rotateY}deg) rotateZ(${totalRotZ}deg)`,
          transformOrigin: '50% 50%',
        }}
      >
        {children}
      </div>
    </div>
  );
};

interface ParallaxLayerProps {
  children: React.ReactNode;
  depth?: number;
  panX?: number;
  panY?: number;
  zOffset?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Camada com fator de paralaxe para separar fundo, meio-campo e primeiro plano no espaço 2.5D.
 */
export const ParallaxLayer: React.FC<ParallaxLayerProps> = ({
  children,
  depth = 1,
  panX = 0,
  panY = 0,
  zOffset = 0,
  className = '',
  style,
}) => {
  const frame = useCurrentFrame();
  const microDriftX = Math.sin(frame / 26) * 4 * depth;
  const microDriftY = Math.cos(frame / 21) * 3 * depth;
  const bleedScale = zOffset < 0 ? 1.14 : 1;

  return (
    <div
      className={`absolute inset-0 preserve-3d ${className}`}
      style={{
        transformStyle: 'preserve-3d',
        transform: `translate3d(${panX * depth + microDriftX}px, ${panY * depth + microDriftY}px, ${zOffset}px) scale(${bleedScale})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
