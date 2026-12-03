import React from 'react';
import {
  IconAnimation,
  IconCaptions,
  IconScript,
  IconSfx,
  IconVoiceover,
} from '../assets/NodeIcons';
import { Camera25D, ParallaxLayer } from '../engine/Camera25D';
import { KineticText } from '../engine/KineticText';
import { NodeFlowGraph, type NodeConnection } from '../engine/NodeFlowGraph';
import { VignetteOverlay } from '../engine/VignetteOverlay';
import type { WorkflowNodeSpec } from '../engine/types';
import { FONTS } from '../styles/fonts';

const WORKFLOW_NODES: WorkflowNodeSpec[] = [
  {
    id: 'roteiro',
    label: 'Roteiro',
    sublabel: '01_SCRIPT',
    x: 280,
    y: 520,
    color: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.36)',
    enterFrame: 10,
    icon: <IconScript />,
  },
  {
    id: 'animacao',
    label: 'Animação',
    sublabel: '02_MOTION_2.5D',
    x: 800,
    y: 730,
    color: '#f97316',
    glowColor: 'rgba(249, 115, 22, 0.42)',
    enterFrame: 36,
    icon: <IconAnimation />,
  },
  {
    id: 'legenda',
    label: 'Legenda',
    sublabel: '03_KINETIC_TXT',
    x: 280,
    y: 980,
    color: '#facc15',
    glowColor: 'rgba(250, 204, 21, 0.36)',
    enterFrame: 62,
    icon: <IconCaptions />,
  },
  {
    id: 'locucao',
    label: 'Locução',
    sublabel: '04_VOICE_AI',
    x: 800,
    y: 1220,
    color: '#a855f7',
    glowColor: 'rgba(168, 85, 247, 0.38)',
    enterFrame: 88,
    icon: <IconVoiceover />,
  },
  {
    id: 'sfx',
    label: 'Efeito sonoro',
    sublabel: '05_SFX_SYNC',
    x: 540,
    y: 1510,
    color: '#10b981',
    glowColor: 'rgba(16, 185, 129, 0.4)',
    enterFrame: 114,
    icon: <IconSfx />,
  },
];

const WORKFLOW_CONNECTIONS: NodeConnection[] = [
  { from: 'roteiro', to: 'animacao', drawStart: 22, drawDuration: 26 },
  { from: 'animacao', to: 'legenda', drawStart: 48, drawDuration: 26 },
  { from: 'legenda', to: 'locucao', drawStart: 74, drawDuration: 26 },
  { from: 'locucao', to: 'sfx', drawStart: 100, drawDuration: 28 },
];

/**
 * Ato 8 (00:42 - 00:50 | Frames 1260-1500): Sistema de Nós e Rotas.
 * Ícones quadrados pulam na tela com spring e linhas pontilhadas se desenham
 * conectando todo o fluxo de automação.
 */
export const Act08_NodeWorkflow: React.FC = () => {
  return (
    <div className="relative w-full h-full overflow-hidden bg-[#060913]">
      <Camera25D
        keyframes={[
          { frame: 0, zoom: 1.06, x: 25, y: 80, rotateZ: -0.6 },
          { frame: 90, zoom: 1.0, x: -12, y: 10, rotateZ: 0.4 },
          { frame: 180, zoom: 1.03, x: 0, y: -45, rotateZ: 0.2 },
          { frame: 240, zoom: 1.06, x: 0, y: -20, rotateZ: 0 },
        ]}
      >
        {/* Fundo tech com grade pontilhada */}
        <ParallaxLayer depth={0.35} zOffset={-140}>
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, #0f172a 0%, #050811 68%, #020308 100%)',
            }}
          />
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                'radial-gradient(rgba(148,163,184,0.45) 1.5px, transparent 1.5px)',
              backgroundSize: '42px 42px',
            }}
          />
        </ParallaxLayer>

        {/* Cabeçalho do Pipeline */}
        <ParallaxLayer depth={0.85} zOffset={40}>
          <div className="absolute top-20 left-10 right-10 flex flex-col items-center gap-3">
            <div
              className="px-5 py-1.5 rounded-full border border-emerald-400/50 bg-emerald-950/50 text-emerald-300 text-lg tracking-[0.26em] uppercase"
              style={{ fontFamily: FONTS.mono }}
            >
              PIPELINE DE AUTOMAÇÃO
            </div>
            <KineticText
              text="Tudo conectado em rotas"
              startFrame={4}
              wordStagger={3}
              preset="elasticPop"
              variant="slideUp"
              font="display"
              shadow="float"
              className="text-[54px] font-black text-white leading-tight"
              highlights={{
                rotas: {
                  color: '#00ff9d',
                  glow: true,
                  glowColor: 'rgba(0, 255, 157, 0.6)',
                },
              }}
            />
          </div>
        </ParallaxLayer>

        {/* Grafo de Nós e Rotas Pontilhadas */}
        <ParallaxLayer depth={1.0} zOffset={80}>
          <NodeFlowGraph
            nodes={WORKFLOW_NODES}
            connections={WORKFLOW_CONNECTIONS}
          />
        </ParallaxLayer>
      </Camera25D>

      <VignetteOverlay intensity={0.58} />
    </div>
  );
};
