import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { IsometricPCSetup } from '../assets/IsometricPCSetup';
import { BillboardCard, IsometricStage } from '../engine/IsometricStage';
import { KineticText } from '../engine/KineticText';
import { VignetteOverlay } from '../engine/VignetteOverlay';
import { SPRING_PRESETS } from '../engine/physics';
import { FONTS } from '../styles/fonts';

/**
 * Ato 5 (00:14 - 00:22 | Frames 420-660): A Masterpiece Isométrica.
 * Setup completo de PC em visão isométrica CSS 3D com editor SKILL.md,
 * placas tipográficas em billboarding real e zoom-in contínuo até mergulhar no monitor (branco).
 */
export const Act05_IsometricMasterpiece: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stageReveal = spring({
    frame,
    fps,
    config: SPRING_PRESETS.smoothPan,
  });

  // Câmera rotaciona suavemente no início e mergulha em zoom no monitor nos frames finais
  const rotX = interpolate(frame, [0, 140, 225], [64, 60, 22], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const rotZ = interpolate(frame, [0, 140, 225], [-52, -45, -6], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const panX = interpolate(frame, [0, 130, 225], [-30, 0, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const panY = interpolate(frame, [0, 130, 225], [-35, 30, 210], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const cameraZoom = interpolate(
    frame,
    [0, 135, 228],
    [0.82 * stageReveal + 0.1, 1.06, 5.4],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.in(Easing.cubic),
    }
  );

  // Opacidade das placas billboarding antes do mergulho na tela
  const card1Opacity =
    interpolate(frame, [16, 26], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) *
    interpolate(frame, [118, 134], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  const card2Opacity =
    interpolate(frame, [112, 124], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) *
    interpolate(frame, [182, 198], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  // Mergulho final preenchendo a viewport de branco puro
  const whiteDiveOpacity = interpolate(frame, [214, 238], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });

  return (
    <div className="relative w-full h-full overflow-hidden bg-neutral-950">
      <IsometricStage
        cameraZoom={cameraZoom}
        panX={panX}
        panY={panY}
        rotX={rotX}
        rotZ={rotZ}
        perspective={1200}
        backgroundClassName="bg-[radial-gradient(circle_at_50%_45%,#1e1b4b_0%,#0f172a_48%,#050507_100%)]"
      >
        <IsometricPCSetup />

        {/* Placa Billboarding 1: frente para câmera via rotação inversa exata */}
        {card1Opacity > 0 && (
          <BillboardCard
            x={460}
            y={760}
            z={210}
            rotX={rotX}
            rotZ={rotZ}
          >
            <div
              className="w-[780px] px-8 py-6 rounded-3xl bg-zinc-950/88 border-2 border-orange-500/70 drop-shadow-[0_26px_24px_rgba(0,0,0,0.8)]"
              style={{ opacity: card1Opacity }}
            >
              <KineticText
                text="E ele escreveu como editar um vídeo perfeito"
                startFrame={18}
                wordStagger={4}
                preset="elasticPop"
                variant="pop"
                font="display"
                shadow="mid"
                className="text-[46px] font-black text-white leading-tight"
                highlights={{
                  perfeito: {
                    color: '#fde047',
                    scaleBoost: 1.12,
                    glow: true,
                    glowColor: 'rgba(253, 224, 71, 0.65)',
                  },
                }}
              />
            </div>
          </BillboardCard>
        )}

        {/* Placa Billboarding 2: sobre o monitor */}
        {card2Opacity > 0 && (
          <BillboardCard
            x={600}
            y={560}
            z={290}
            rotX={rotX}
            rotZ={rotZ}
          >
            <div
              className="w-[740px] px-8 py-6 rounded-3xl bg-zinc-950/92 border-2 border-sky-400/80 drop-shadow-[0_26px_26px_rgba(0,0,0,0.85)]"
              style={{ opacity: card2Opacity }}
            >
              <div
                className="text-center text-sm tracking-[0.25em] uppercase text-sky-400 mb-2"
                style={{ fontFamily: FONTS.mono }}
              >
                &gt; WORKSPACE / SKILL.md
              </div>
              <KineticText
                text="dentro de um arquivo de skill"
                startFrame={114}
                wordStagger={4}
                preset="bouncyOvershoot"
                variant="pop"
                font="display"
                shadow="mid"
                className="text-[50px] font-black text-white leading-tight"
                highlights={{
                  skill: {
                    color: '#38bdf8',
                    font: 'mono',
                    scaleBoost: 1.18,
                    glow: true,
                    glowColor: 'rgba(56, 189, 248, 0.75)',
                  },
                }}
              />
            </div>
          </BillboardCard>
        )}
      </IsometricStage>

      <VignetteOverlay intensity={0.52} />

      {/* Flash branco total no mergulho dentro da tela do monitor */}
      {whiteDiveOpacity > 0 && (
        <div
          className="absolute inset-0 bg-white pointer-events-none z-50"
          style={{ opacity: whiteDiveOpacity }}
        />
      )}
    </div>
  );
};
