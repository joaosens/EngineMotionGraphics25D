import React from 'react';
import { useCurrentFrame } from 'remotion';
import { computeGravityBounce } from '../engine/physics';
import type { FallingPropSpec } from '../engine/types';

export const BookProp: React.FC<{
  color: string;
  accentColor?: string;
  scale?: number;
}> = ({ color, accentColor = '#fef3c7', scale = 1 }) => (
  <div
    className="relative w-36 h-44 rounded-r-lg border-2 border-black/60 drop-shadow-[0_10px_10px_rgba(0,0,0,0.75)] flex overflow-hidden"
    style={{
      backgroundColor: color,
      transform: `scale(${scale})`,
    }}
  >
    {/* Lombada */}
    <div className="w-6 h-full bg-black/25 border-r border-white/20 flex flex-col justify-between py-3 items-center">
      <div className="w-3 h-1 bg-white/40" />
      <div className="w-3 h-1 bg-white/40" />
    </div>
    {/* Capa */}
    <div className="flex-1 p-3 flex flex-col justify-between">
      <div
        className="w-full h-14 rounded-sm border border-black/20 p-1.5 flex flex-col justify-center gap-1"
        style={{ backgroundColor: accentColor }}
      >
        <div className="w-4/5 h-2 bg-zinc-800/70 rounded-xs" />
        <div className="w-1/2 h-1.5 bg-zinc-800/50 rounded-xs" />
      </div>
      <div className="w-full h-3 bg-white/90 rounded-xs border-t-2 border-zinc-400" />
    </div>
  </div>
);

export const VhsProp: React.FC<{
  color?: string;
  accentColor?: string;
  scale?: number;
}> = ({ color = '#18181b', accentColor = '#f97316', scale = 1 }) => (
  <div
    className="relative w-52 h-32 rounded-md border-2 border-zinc-600 drop-shadow-[0_10px_10px_rgba(0,0,0,0.8)] p-2.5 flex flex-col justify-between"
    style={{
      backgroundColor: color,
      transform: `scale(${scale})`,
    }}
  >
    {/* Etiqueta superior */}
    <div
      className="w-full h-10 rounded-sm px-2 flex items-center justify-between border border-black/30"
      style={{ backgroundColor: accentColor }}
    >
      <div className="w-20 h-2.5 bg-zinc-900/80 rounded-xs" />
      <div className="text-[11px] font-black text-zinc-950 tracking-wider">VHS-HQ</div>
    </div>
    {/* Janelas dos carretéis */}
    <div className="flex items-center justify-between px-3 py-1.5 bg-zinc-950 rounded border border-zinc-700">
      <div className="w-8 h-8 rounded-full border-4 border-zinc-400 bg-zinc-800 flex items-center justify-center">
        <div className="w-2.5 h-2.5 rounded-full bg-zinc-200" />
      </div>
      <div className="w-16 h-6 bg-zinc-900 border border-zinc-700 rounded-xs" />
      <div className="w-8 h-8 rounded-full border-4 border-zinc-400 bg-zinc-800 flex items-center justify-center">
        <div className="w-2.5 h-2.5 rounded-full bg-zinc-200" />
      </div>
    </div>
  </div>
);

export const FloppyProp: React.FC<{
  color?: string;
  scale?: number;
}> = ({ color = '#2563eb', scale = 1 }) => (
  <div
    className="relative w-32 h-32 rounded-md border-2 border-black/60 drop-shadow-[0_8px_8px_rgba(0,0,0,0.75)] flex flex-col justify-between p-2"
    style={{
      backgroundColor: color,
      transform: `scale(${scale})`,
    }}
  >
    <div className="mx-auto w-16 h-10 bg-zinc-300 rounded-b-sm border border-zinc-500 flex justify-end pr-2 pt-1">
      <div className="w-4 h-7 bg-zinc-800 rounded-xs" />
    </div>
    <div className="w-full h-12 bg-amber-50 rounded-xs border border-zinc-400 p-1.5 flex flex-col gap-1">
      <div className="w-full h-1.5 bg-red-500/80" />
      <div className="w-3/4 h-1.5 bg-zinc-700/50" />
    </div>
  </div>
);

/**
 * Renderiza um prop com simulação determinística de gravidade e quiques contra a mesa.
 */
export const FallingPhysicsProp: React.FC<{ spec: FallingPropSpec }> = ({
  spec,
}) => {
  const frame = useCurrentFrame();
  const physics = computeGravityBounce({
    frame,
    startFrame: spec.startFrame,
    initialY: spec.initialY ?? -260,
    floorY: spec.floorY,
    initialVelocity: spec.initialVelocity ?? 6,
    gravity: spec.gravity ?? 3.4,
    restitution: spec.restitution ?? 0.48,
    spinSpeed: spec.spinSpeed ?? 7,
  });

  if (!physics.visible) return null;

  return (
    <div
      className="absolute"
      style={{
        left: `${spec.x}px`,
        top: `${physics.y}px`,
        zIndex: spec.zIndex ?? 20,
        transform: `translate(-50%, -100%) rotate(${physics.rotation}deg) scale(${physics.squashX}, ${physics.squashY})`,
        transformOrigin: '50% 90%',
      }}
    >
      {spec.kind === 'book' && (
        <BookProp
          color={spec.color}
          accentColor={spec.accentColor}
          scale={spec.scale ?? 1}
        />
      )}
      {spec.kind === 'vhs' && (
        <VhsProp
          color={spec.color}
          accentColor={spec.accentColor}
          scale={spec.scale ?? 1}
        />
      )}
      {spec.kind === 'floppy' && (
        <FloppyProp color={spec.color} scale={spec.scale ?? 1} />
      )}
    </div>
  );
};
