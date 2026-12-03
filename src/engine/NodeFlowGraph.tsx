import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONTS } from '../styles/fonts';
import { SFXPlayer } from './SFXPlayer';
import { getSpringPreset } from './physics';
import type { WorkflowNodeSpec } from './types';

export interface NodeConnection {
  from: string;
  to: string;
  drawStart: number;
  drawDuration?: number;
}

interface NodeFlowGraphProps {
  nodes: WorkflowNodeSpec[];
  connections: NodeConnection[];
  enableSfx?: boolean;
}

/**
 * Sistema de Nós e Rotas: ícones quadrados que pulam na tela via spring e
 * conectores SVG pontilhados que se desenham progressivamente com pulso de dados.
 */
export const NodeFlowGraph: React.FC<NodeFlowGraphProps> = ({
  nodes,
  connections,
  enableSfx = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const nodeById = new Map(nodes.map((n) => [n.id, n]));

  return (
    <div className="relative w-full h-full">
      <SFXPlayer
        events={nodes.map((node) => ({
          id: `node-pulse-${node.id}`,
          frame: node.enterFrame,
          sfxId: 'nodePulse',
          volume: 0.52,
        }))}
        enabled={enableSfx}
      />
      {/* Camada de Rotas Pontilhadas SVG */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 1080 1920"
      >
        <defs>
          <filter id="node-line-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {connections.map((conn, idx) => {
          const fromNode = nodeById.get(conn.from);
          const toNode = nodeById.get(conn.to);
          if (!fromNode || !toNode) return null;

          const dur = conn.drawDuration ?? 26;
          const progress = interpolate(
            frame,
            [conn.drawStart, conn.drawStart + dur],
            [0, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );

          const midY = (fromNode.y + toNode.y) / 2;
          const pathD = `M ${fromNode.x} ${fromNode.y} C ${fromNode.x} ${midY}, ${toNode.x} ${midY}, ${toNode.x} ${toNode.y}`;
          const approxLength = 520;
          const dashOffset = approxLength * (1 - progress);

          // Pulso viajando entre os nós após conexão desenhada
          const pulsePhase = ((frame - conn.drawStart - dur) * 0.03) % 1;
          const showPulse = progress >= 0.95;
          const pulseT = Math.max(0, pulsePhase);
          const pulseX =
            fromNode.x + (toNode.x - fromNode.x) * pulseT;
          const pulseY =
            fromNode.y + (toNode.y - fromNode.y) * pulseT;

          return (
            <g key={`${conn.from}-${conn.to}-${idx}`} opacity={progress > 0 ? 1 : 0}>
              {/* Trilha base suave */}
              <path
                d={pathD}
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth={5}
                strokeDasharray="12 12"
                strokeDashoffset={dashOffset}
              />
              {/* Linha pontilhada luminosa */}
              <path
                d={pathD}
                fill="none"
                stroke={toNode.color}
                strokeWidth={5}
                strokeLinecap="round"
                strokeDasharray="14 14"
                strokeDashoffset={dashOffset}
                filter="url(#node-line-glow)"
              />
              {showPulse && (
                <circle
                  cx={pulseX}
                  cy={pulseY}
                  r={8}
                  fill="#ffffff"
                  filter="url(#node-line-glow)"
                />
              )}
            </g>
          );
        })}
      </svg>

      {/* Camada de Nós Quadrados */}
      {nodes.map((node, index) => {
        const pop = spring({
          frame: frame - node.enterFrame,
          fps,
          config: getSpringPreset('bouncyOvershoot'),
        });

        const active = frame >= node.enterFrame;
        const floatY = Math.sin((frame + index * 11) / 9) * 7;
        const floatRot = Math.cos((frame + index * 7) / 13) * 1.8;

        return (
          <div
            key={node.id}
            className="absolute flex flex-col items-center"
            style={{
              left: `${node.x}px`,
              top: `${node.y}px`,
              opacity: active ? Math.min(1, pop * 1.6) : 0,
              transform: `translate(-50%, -50%) translateY(${floatY}px) scale(${pop}) rotate(${floatRot}deg)`,
            }}
          >
            {/* Card Quadrado com profundidade 2.5D */}
            <div
              className="w-40 h-40 rounded-3xl flex items-center justify-center border-2 drop-shadow-[0_22px_22px_rgba(0,0,0,0.65)]"
              style={{
                background:
                  'linear-gradient(145deg, rgba(24,24,27,0.96), rgba(9,9,11,0.98))',
                borderColor: node.color,
                boxShadow: `0 0 36px ${node.glowColor}, inset 0 1px 0 rgba(255,255,255,0.22)`,
              }}
            >
              {node.icon}
            </div>

            {/* Rótulo do Nó */}
            <div
              className="mt-4 px-5 py-1.5 rounded-full border text-white font-extrabold text-2xl tracking-wide drop-shadow-[0_8px_8px_rgba(0,0,0,0.85)] whitespace-nowrap"
              style={{
                fontFamily: FONTS.display,
                backgroundColor: 'rgba(15, 23, 42, 0.92)',
                borderColor: `${node.color}88`,
              }}
            >
              {node.label}
            </div>

            {node.sublabel && (
              <div
                className="mt-1 text-sm uppercase tracking-widest text-zinc-400"
                style={{ fontFamily: FONTS.mono }}
              >
                {node.sublabel}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
