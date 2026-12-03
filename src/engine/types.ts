import type { ReactNode } from 'react';
import type { SpringConfig } from 'remotion';

export type SpringPresetName =
  | 'snappy'
  | 'heavyImpact'
  | 'bouncyOvershoot'
  | 'elasticPop'
  | 'smoothPan'
  | 'gridCell';

export type ShadowDepth = 'none' | 'ground' | 'mid' | 'float' | 'extreme';

export interface CameraState {
  x?: number;
  y?: number;
  zoom?: number;
  rotateZ?: number;
  rotateX?: number;
  rotateY?: number;
}

export interface CameraKeyframe extends CameraState {
  frame: number;
}

export interface KineticWordStyle {
  color?: string;
  scaleBoost?: number;
  font?: 'display' | 'impact' | 'mono' | 'code' | 'pixel' | 'ui';
  glow?: boolean;
  glowColor?: string;
  rotateOffset?: number;
  uppercase?: boolean;
}

export interface FallingPropSpec {
  id: string;
  kind: 'book' | 'vhs' | 'floppy';
  x: number;
  startFrame: number;
  initialY?: number;
  floorY: number;
  initialVelocity?: number;
  gravity?: number;
  restitution?: number;
  spinSpeed?: number;
  color: string;
  accentColor?: string;
  scale?: number;
  zIndex?: number;
}

export interface WorkflowNodeSpec {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  color: string;
  glowColor: string;
  enterFrame: number;
  icon: ReactNode;
}

export type SpringConfigMap = Record<SpringPresetName, Partial<SpringConfig>>;
