import React from 'react';
import type { ShadowDepth } from './types';

const SHADOW_CLASSES: Record<ShadowDepth, string> = {
  none: '',
  ground: 'drop-shadow-[0_4px_4px_rgba(0,0,0,0.85)]',
  mid: 'drop-shadow-[0_12px_12px_rgba(0,0,0,0.65)]',
  float: 'drop-shadow-[0_20px_20px_rgba(0,0,0,0.5)]',
  extreme: 'drop-shadow-[0_30px_26px_rgba(0,0,0,0.6)]',
};

interface SpatialLayerProps {
  children: React.ReactNode;
  z?: number;
  x?: number;
  y?: number;
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  scale?: number;
  shadow?: ShadowDepth;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Wrapper de profundidade 2.5D no eixo Z com sombras espaciais graduadas por elevação.
 */
export const SpatialLayer: React.FC<SpatialLayerProps> = ({
  children,
  z = 0,
  x = 0,
  y = 0,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  scale = 1,
  shadow = 'float',
  className = '',
  style,
}) => {
  return (
    <div
      className={`preserve-3d ${SHADOW_CLASSES[shadow]} ${className}`}
      style={{
        transformStyle: 'preserve-3d',
        transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
