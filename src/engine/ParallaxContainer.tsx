import React, { createContext, useContext } from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import {
  DEFAULT_PERSPECTIVE,
  computeDepthShadow,
  projectZTransform,
} from './spatialMath';

export interface ParallaxCameraState {
  perspective: number;
  cameraX: number;
  cameraY: number;
  cameraZ: number;
  tiltX: number;
  tiltY: number;
  zoom: number;
}

export interface ParallaxKeyframe {
  frame: number;
  cameraX?: number;
  cameraY?: number;
  cameraZ?: number;
  tiltX?: number;
  tiltY?: number;
  zoom?: number;
}

const ParallaxContext = createContext<ParallaxCameraState>({
  perspective: DEFAULT_PERSPECTIVE,
  cameraX: 0,
  cameraY: 0,
  cameraZ: 0,
  tiltX: 0,
  tiltY: 0,
  zoom: 1,
});

export const useParallaxCamera = () => useContext(ParallaxContext);

const interpolateCamera = (
  frame: number,
  keyframes: ParallaxKeyframe[]
): Omit<ParallaxCameraState, 'perspective'> => {
  const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);
  if (sorted.length === 0) {
    return { cameraX: 0, cameraY: 0, cameraZ: 0, tiltX: 0, tiltY: 0, zoom: 1 };
  }
  if (sorted.length === 1) {
    const k = sorted[0];
    return {
      cameraX: k.cameraX ?? 0,
      cameraY: k.cameraY ?? 0,
      cameraZ: k.cameraZ ?? 0,
      tiltX: k.tiltX ?? 0,
      tiltY: k.tiltY ?? 0,
      zoom: k.zoom ?? 1,
    };
  }

  const inputRange = sorted.map((k) => k.frame);
  const interp = (key: keyof Omit<ParallaxKeyframe, 'frame'>, fallback: number) =>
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
    cameraX: interp('cameraX', 0),
    cameraY: interp('cameraY', 0),
    cameraZ: interp('cameraZ', 0),
    tiltX: interp('tiltX', 0),
    tiltY: interp('tiltY', 0),
    zoom: interp('zoom', 1),
  };
};

interface ParallaxContainerProps {
  children: React.ReactNode;
  perspective?: number;
  cameraX?: number;
  cameraY?: number;
  cameraZ?: number;
  tiltX?: number;
  tiltY?: number;
  zoom?: number;
  keyframes?: ParallaxKeyframe[];
  ambientDrift?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Contêiner de isolamento espacial 2.5D com perspective: 1000px (padrão)
 * e palco preserve-3d para posicionar janelas e fundos no eixo Z (translateZ).
 */
export const ParallaxContainer: React.FC<ParallaxContainerProps> = ({
  children,
  perspective = DEFAULT_PERSPECTIVE,
  cameraX = 0,
  cameraY = 0,
  cameraZ = 0,
  tiltX = 0,
  tiltY = 0,
  zoom = 1,
  keyframes,
  ambientDrift = true,
  className = '',
  style,
}) => {
  const frame = useCurrentFrame();

  const animated = keyframes
    ? interpolateCamera(frame, keyframes)
    : { cameraX, cameraY, cameraZ, tiltX, tiltY, zoom };

  const driftX = ambientDrift ? Math.sin(frame / 24) * 6 : 0;
  const driftY = ambientDrift ? Math.cos(frame / 19) * 5 : 0;
  const driftTiltY = ambientDrift ? Math.sin(frame / 32) * 0.6 : 0;

  const state: ParallaxCameraState = {
    perspective,
    cameraX: animated.cameraX + driftX,
    cameraY: animated.cameraY + driftY,
    cameraZ: animated.cameraZ,
    tiltX: animated.tiltX,
    tiltY: animated.tiltY + driftTiltY,
    zoom: animated.zoom,
  };

  return (
    <ParallaxContext.Provider value={state}>
      <div
        className={`relative w-full h-full overflow-hidden ${className}`}
        style={{
          perspective: `${perspective}px`,
          perspectiveOrigin: '50% 50%',
          ...style,
        }}
      >
        <div
          className="relative w-full h-full preserve-3d"
          style={{
            transformStyle: 'preserve-3d',
            transform: `translate3d(${-state.cameraX}px, ${-state.cameraY}px, ${state.cameraZ}px) scale(${state.zoom}) rotateX(${state.tiltX}deg) rotateY(${state.tiltY}deg)`,
            transformOrigin: '50% 50%',
          }}
        >
          {children}
        </div>
      </div>
    </ParallaxContext.Provider>
  );
};

interface ParallaxItemProps {
  children: React.ReactNode;
  x?: number;
  y?: number;
  z?: number;
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  scale?: number;
  layerIndex?: number;
  layerStepZ?: number;
  compensateScale?: boolean;
  autoShadow?: boolean;
  floatInert?: boolean;
  floatPhase?: number;
  zIndex?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Posiciona qualquer elemento 2D ou fundo no eixo Z (translateZ) dentro do ParallaxContainer,
 * somando layerIndex * layerStepZ para garantir que múltiplos assets nunca disputem o mesmo plano Z.
 */
export const ParallaxItem: React.FC<ParallaxItemProps> = ({
  children,
  x = 0,
  y = 0,
  z = 0,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  scale = 1,
  layerIndex = 0,
  layerStepZ = 2,
  compensateScale = false,
  autoShadow = true,
  floatInert = false,
  floatPhase = 0,
  zIndex,
  className = '',
  style,
}) => {
  const frame = useCurrentFrame();
  const { perspective } = useParallaxCamera();

  const floatY = floatInert ? Math.sin((frame + floatPhase) / 14) * 7 : 0;
  const floatRot = floatInert ? Math.cos((frame + floatPhase) / 18) * 0.75 : 0;

  const effectiveZ = z + layerIndex * layerStepZ;
  const effectiveZIndex = zIndex ?? Math.round(1000 + effectiveZ) + layerIndex;

  const transform = projectZTransform({
    x,
    y: y + floatY,
    z: effectiveZ,
    rotateX,
    rotateY,
    rotateZ: rotateZ + floatRot,
    scale,
    perspective,
    compensateScale,
  });

  const filter = autoShadow ? computeDepthShadow(effectiveZ) : undefined;

  return (
    <div
      className={`absolute inset-0 preserve-3d ${className}`}
      style={{
        transformStyle: 'preserve-3d',
        transform,
        filter: filter === 'none' ? undefined : filter,
        zIndex: effectiveZIndex,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export type VirtualCursorState =
  | 'default'
  | 'pointer'
  | 'loading'
  | 'clicking'
  | 'text';

interface ParallaxCursorProps {
  x: number;
  y: number;
  state?: VirtualCursorState;
  clickFrame?: number;
}

/**
 * Cursor virtual determinístico para demonstrar estados (default, pointer, loading, clicking, text)
 * dentro das janelas 2D e no palco 2.5D.
 */
export const ParallaxCursor: React.FC<ParallaxCursorProps> = ({
  x,
  y,
  state = 'default',
  clickFrame,
}) => {
  const frame = useCurrentFrame();

  const isClicking = state === 'clicking';
  const pulsePhase = clickFrame !== undefined ? Math.max(0, frame - clickFrame) : (frame % 16);
  const ringScale = isClicking
    ? interpolate(pulsePhase, [0, 12], [0.4, 2.2], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const ringOpacity = isClicking
    ? interpolate(pulsePhase, [0, 12], [0.95, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const clickScale = isClicking ? 0.84 : 1;
  const spinDeg = (frame * 14) % 360;

  return (
    <div
      className="absolute pointer-events-none z-50"
      style={{
        left: `${x}px`,
        top: `${y}px`,
        transform: `translate(-4px, -4px) scale(${clickScale})`,
      }}
    >
      {/* Onda de clique */}
      {ringOpacity > 0 && (
        <div
          className="absolute -left-5 -top-5 w-12 h-12 rounded-full border-2 border-cyan-300"
          style={{
            transform: `scale(${ringScale})`,
            opacity: ringOpacity,
          }}
        />
      )}

      {/* Spinner determinístico quando em estado loading */}
      {state === 'loading' ? (
        <div className="flex items-center gap-1.5">
          <svg width="24" height="24" viewBox="0 0 24 24" className="drop-shadow-[0_4px_6px_rgba(0,0,0,0.85)]">
            <path
              d="M4 2 L4 20 L9 15 L13 22 L16 20.5 L12 13.5 L19 13.5 Z"
              fill="#ffffff"
              stroke="#09090b"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            style={{ transform: `rotate(${spinDeg}deg)` }}
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              fill="none"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="3"
            />
            <path
              d="M12 3 A9 9 0 0 1 21 12"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </div>
      ) : state === 'text' ? (
        <svg width="20" height="26" viewBox="0 0 20 26" className="drop-shadow-[0_3px_5px_rgba(0,0,0,0.85)]">
          <path
            d="M6 3 H14 M10 3 V23 M6 23 H14"
            stroke="#f8fafc"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg width="28" height="28" viewBox="0 0 24 24" className="drop-shadow-[0_4px_6px_rgba(0,0,0,0.85)]">
          <path
            d="M4 2 L4 20 L9 15 L13 22 L16 20.5 L12 13.5 L19 13.5 Z"
            fill={state === 'pointer' || isClicking ? '#38bdf8' : '#ffffff'}
            stroke="#09090b"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
};
