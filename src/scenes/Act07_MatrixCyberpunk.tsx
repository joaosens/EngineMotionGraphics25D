import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { RedCarpetBg } from '../assets/Environments';
import { PixelAvatar } from '../assets/PixelAvatar';
import { PixelDetective } from '../assets/PixelDetective';
import { Camera25D, ParallaxLayer } from '../engine/Camera25D';
import { CyberpunkGrid } from '../engine/CyberpunkGrid';
import { KineticText } from '../engine/KineticText';
import { MatrixRain } from '../engine/MatrixRain';
import { SFXPlayer } from '../engine/SFXPlayer';
import { SpatialLayer } from '../engine/SpatialLayer';
import { VignetteOverlay } from '../engine/VignetteOverlay';
import { engineConfig } from '../engine/config';
import { SPRING_PRESETS, computeCameraShake, useInertFloat } from '../engine/physics';
import { FONTS } from '../styles/fonts';

/**
 * Ato 7 (00:28 - 00:42 | Frames 840-1260): Matrix e a Grade Cyberpunk.
 * Parte A (0-120): Detetive + Avatar sobre tapete circular vermelho; "PROMPT mágico" e "CURSO"
 * são fisicamente chutados para fora da tela.
 * Parte B (120-420): Chão se transforma em Grade Cyberpunk 3D + Matrix Rain (0 e 1)
 * com gradiente linear e sequência tipográfica "SKILL", "50 kilobytes", "editor e DESIGNER".
 */
export const Act07_MatrixCyberpunk: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isCyber = frame >= 120;

  // Parte A: Tapete Vermelho + Chutes físicos
  const detectiveFloat = useInertFloat({
    amplitudeY: 8,
    amplitudeX: 3,
    amplitudeRotate: 1.6,
  });
  const avatarFloat = useInertFloat({
    amplitudeY: 9,
    amplitudeX: 3,
    amplitudeRotate: 2.0,
    phaseOffset: 15,
  });

  const kick1Frame = 42;
  const kick2Frame = 92;
  const shake1 = computeCameraShake({
    frame,
    impactFrame: kick1Frame,
    intensity: 18,
    decay: 0.25,
  });
  const shake2 = computeCameraShake({
    frame,
    impactFrame: kick2Frame,
    intensity: 20,
    decay: 0.25,
  });

  const combinedShake = {
    x: shake1.x + shake2.x,
    y: shake1.y + shake2.y,
    rotate: shake1.rotate + shake2.rotate,
  };

  if (!isCyber) {
    // Recuo do detetive e avatar no momento do chute
    const kickNudge1 =
      frame >= kick1Frame && frame < kick1Frame + 14
        ? Math.sin(((frame - kick1Frame) / 14) * Math.PI) * 28
        : 0;
    const kickNudge2 =
      frame >= kick2Frame && frame < kick2Frame + 14
        ? Math.sin(((frame - kick2Frame) / 14) * Math.PI) * 28
        : 0;

    return (
      <div className="relative w-full h-full overflow-hidden bg-[#09090b]">
        <Camera25D
          shake={combinedShake}
          keyframes={[
            { frame: 0, zoom: 1.02, x: 0, y: 10 },
            { frame: 60, zoom: 1.06, x: 0, y: 0 },
            { frame: 120, zoom: 1.12, x: 0, y: -12 },
          ]}
        >
          <ParallaxLayer depth={0.45} zOffset={-100}>
            <RedCarpetBg />
          </ParallaxLayer>

          {/* Dupla Detetive + Avatar sobre o tapete circular vermelho */}
          <ParallaxLayer depth={0.95} zOffset={40}>
            <div className="absolute left-[155px] bottom-[295px]">
              <SpatialLayer
                x={detectiveFloat.x + kickNudge1}
                y={detectiveFloat.y}
                rotateZ={detectiveFloat.rotate}
                shadow="ground"
              >
                <PixelDetective size={320} />
              </SpatialLayer>
            </div>

            <div className="absolute right-[145px] bottom-[305px]">
              <SpatialLayer
                x={avatarFloat.x - kickNudge2}
                y={avatarFloat.y}
                rotateZ={avatarFloat.rotate}
                shadow="ground"
              >
                <PixelAvatar size={280} mood="focused" />
              </SpatialLayer>
            </div>
          </ParallaxLayer>

          {/* Frase 1: PROMPT mágico -> chutada para direita */}
          <ParallaxLayer depth={1.2} zOffset={120}>
            <div className="absolute top-[330px] left-10 right-10 flex justify-center">
              <KineticText
                text="PROMPT mágico"
                startFrame={8}
                wordStagger={4}
                preset="bouncyOvershoot"
                variant="pop"
                font="display"
                shadow="float"
                kickFrame={kick1Frame}
                kickDirection={1}
                className="text-[88px] font-black text-white leading-none"
                highlights={{
                  PROMPT: { color: '#f97316', font: 'impact', scaleBoost: 1.14 },
                  mágico: { color: '#fde047', scaleBoost: 1.08 },
                }}
              />
            </div>

            {/* Frase 2: CURSO -> chutada para esquerda */}
            {frame >= 56 && (
              <div className="absolute top-[520px] left-10 right-10 flex justify-center">
                <KineticText
                  text="CURSO"
                  startFrame={58}
                  wordStagger={3}
                  preset="heavyImpact"
                  variant="slam"
                  font="impact"
                  shadow="extreme"
                  kickFrame={kick2Frame}
                  kickDirection={-1}
                  className="text-[138px] tracking-wider text-rose-400 leading-none"
                  highlights={{
                    CURSO: {
                      color: '#fb7185',
                      glow: true,
                      glowColor: 'rgba(251, 113, 133, 0.7)',
                    },
                  }}
                />
              </div>
            )}
          </ParallaxLayer>
        </Camera25D>

        <VignetteOverlay intensity={0.62} />
      </div>
    );
  }

  // Parte B: Grade Cyberpunk 3D + Matrix Rain + Tipografia SKILL / 50 kilobytes / editor e DESIGNER
  const cyberLocal = frame - 120; // 0..300
  const flashIn = interpolate(cyberLocal, [0, 12], [0.9, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const block1Opacity =
    interpolate(cyberLocal, [14, 24], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) *
    interpolate(cyberLocal, [96, 110], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  const block2Opacity =
    interpolate(cyberLocal, [104, 116], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) *
    interpolate(cyberLocal, [186, 200], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  const block3Opacity = interpolate(cyberLocal, [196, 210], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const badgePop = spring({
    frame: cyberLocal - 16,
    fps,
    config: SPRING_PRESETS.snappy,
  });

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#020617]">
      <Camera25D
        keyframes={[
          { frame: 120, zoom: 1.14, x: 0, y: 20, rotateZ: -1.0 },
          { frame: 220, zoom: 1.02, x: -16, y: 0, rotateZ: 0.4 },
          { frame: 320, zoom: 1.08, x: 14, y: -12, rotateZ: 0.8 },
          { frame: 420, zoom: 1.16, x: 0, y: -18, rotateZ: 0 },
        ]}
      >
        {/* Fundo Cyberpunk escuro + Chuva Matrix sumindo antes do chão */}
        <ParallaxLayer depth={0.3} zOffset={-160}>
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 35%, #042f2e 0%, #020617 58%, #000000 100%)',
            }}
          />
          <MatrixRain columns={22} rowsPerColumn={22} opacity={0.92} fadeBottomPct={72} />
        </ParallaxLayer>

        {/* Grade 3D Cyberpunk em verde neon / ciano escuro */}
        <ParallaxLayer depth={0.7} zOffset={-30}>
          <CyberpunkGrid enterFrame={120} speed={12} accentColor="#00ff9d" />
        </ParallaxLayer>

        {/* Sequência Tipográfica Principal */}
        <ParallaxLayer
          depth={1.15}
          zOffset={110}
          className="flex flex-col items-center justify-center px-10 pb-24"
        >
          {/* Bloco 1: SKILL */}
          {block1Opacity > 0 && (
            <div
              className="flex flex-col items-center gap-5"
              style={{ opacity: block1Opacity }}
            >
              <div
                className="px-5 py-1.5 rounded-full border border-emerald-400/60 bg-emerald-950/70 text-emerald-300 text-xl tracking-[0.28em]"
                style={{
                  fontFamily: FONTS.mono,
                  transform: `scale(${badgePop})`,
                }}
              >
                // SYSTEM_CORE
              </div>
              <KineticText
                text="SKILL"
                startFrame={136}
                wordStagger={4}
                preset="heavyImpact"
                variant="slam"
                font="impact"
                shadow="extreme"
                className="text-[178px] tracking-wider leading-none"
                highlights={{
                  SKILL: {
                    color: '#00ff9d',
                    glow: true,
                    glowColor: 'rgba(0, 255, 157, 0.85)',
                  },
                }}
              />
            </div>
          )}

          {/* Bloco 2: 50 kilobytes */}
          {block2Opacity > 0 && (
            <div
              className="flex flex-col items-center gap-4"
              style={{ opacity: block2Opacity }}
            >
              <KineticText
                text="50 kilobytes"
                startFrame={226}
                wordStagger={5}
                preset="bouncyOvershoot"
                variant="pop"
                font="mono"
                shadow="extreme"
                className="text-[96px] font-bold leading-tight"
                highlights={{
                  '50': {
                    color: '#fde047',
                    font: 'impact',
                    scaleBoost: 1.32,
                    glow: true,
                    glowColor: 'rgba(253, 224, 71, 0.85)',
                  },
                  kilobytes: {
                    color: '#38bdf8',
                    glow: true,
                    glowColor: 'rgba(56, 189, 248, 0.65)',
                  },
                }}
              />
            </div>
          )}

          {/* Bloco 3: editor e DESIGNER */}
          {block3Opacity > 0 && (
            <div
              className="flex flex-col items-center gap-4"
              style={{ opacity: block3Opacity }}
            >
              <KineticText
                text="editor e DESIGNER"
                startFrame={318}
                wordStagger={5}
                preset="bouncyOvershoot"
                variant="slideUp"
                font="display"
                shadow="extreme"
                className="text-[84px] font-black leading-[1.06]"
                highlights={{
                  editor: {
                    color: '#00ff9d',
                    glow: true,
                    glowColor: 'rgba(0, 255, 157, 0.65)',
                  },
                  DESIGNER: {
                    color: '#fde047',
                    font: 'impact',
                    scaleBoost: 1.28,
                    glow: true,
                    glowColor: 'rgba(253, 224, 71, 0.85)',
                  },
                }}
              />
            </div>
          )}
        </ParallaxLayer>
      </Camera25D>

      <VignetteOverlay intensity={0.55} />

      <SFXPlayer
        events={[
          {
            id: 'cyber-matrix-loop',
            frame: 120,
            sfxId: 'matrixRainLoop',
            volume: 0.24,
            durationInFrames: 300,
            loop: true,
          },
        ]}
        enabled={engineConfig.features.enableHeavyParticles}
      />

      {flashIn > 0 && (
        <div
          className="absolute inset-0 bg-emerald-300 pointer-events-none z-50"
          style={{ opacity: flashIn }}
        />
      )}
    </div>
  );
};
