import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { OrangeRadialVoidBg } from '../assets/Environments';
import { PixelDetective } from '../assets/PixelDetective';
import { Camera25D, ParallaxLayer } from '../engine/Camera25D';
import { KineticText } from '../engine/KineticText';
import { SpatialLayer } from '../engine/SpatialLayer';
import { VignetteOverlay } from '../engine/VignetteOverlay';
import { SPRING_PRESETS, useInertFloat } from '../engine/physics';
import { FONTS } from '../styles/fonts';

/**
 * Ato 2 (00:02 - 00:06 | Frames 60-180): O Vazio Laranja e Tipografia Cinética.
 * Detetive em pixel art flutua senoidalmente no centro enquanto frases orbitam no eixo Z.
 */
export const Act02_OrangeVoid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Emenda suave com a grade laranja do Ato 1
  const entryOverlayOpacity = interpolate(frame, [0, 8], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const detectiveFloat = useInertFloat({
    amplitudeY: 15,
    amplitudeX: 6,
    amplitudeRotate: 3,
  });

  const detectivePop = spring({
    frame: frame - 2,
    fps,
    config: SPRING_PRESETS.elasticPop,
  });

  // Órbita contínua em 2 níveis de Z para as perguntas
  const orbitAngle1 = frame * 0.045;
  const orbitX1 = Math.sin(orbitAngle1) * 32;
  const orbitY1 = Math.cos(orbitAngle1 * 1.2) * 18;

  const orbitAngle2 = frame * 0.045 + Math.PI;
  const orbitX2 = Math.sin(orbitAngle2) * 38;
  const orbitY2 = Math.cos(orbitAngle2 * 1.1) * 20;

  const pill1Pop = spring({
    frame: frame - 44,
    fps,
    config: SPRING_PRESETS.bouncyOvershoot,
  });

  const pill2Pop = spring({
    frame: frame - 66,
    fps,
    config: SPRING_PRESETS.bouncyOvershoot,
  });

  return (
    <div className="relative w-full h-full overflow-hidden bg-orange-950">
      <Camera25D
        keyframes={[
          { frame: 0, zoom: 1.06, x: 0, y: 20, rotateZ: 0.8 },
          { frame: 60, zoom: 1.0, x: -12, y: 0, rotateZ: -0.5 },
          { frame: 120, zoom: 1.08, x: 10, y: -14, rotateZ: 0.4 },
        ]}
      >
        <ParallaxLayer depth={0.3} zOffset={-120}>
          <OrangeRadialVoidBg />
        </ParallaxLayer>

        {/* Título principal com overshoot na palavra MESMA */}
        <ParallaxLayer depth={0.85} zOffset={40}>
          <div className="absolute top-[155px] left-10 right-10 flex justify-center">
            <KineticText
              text="todo mundo fazendo a MESMA pergunta"
              startFrame={6}
              wordStagger={4}
              preset="elasticPop"
              variant="pop"
              font="display"
              shadow="float"
              className="text-[74px] font-black text-white leading-[1.08]"
              highlights={{
                MESMA: {
                  color: '#fde047',
                  scaleBoost: 1.24,
                  font: 'impact',
                  glow: true,
                  glowColor: 'rgba(253, 224, 71, 0.7)',
                  rotateOffset: -3,
                },
              }}
            />
          </div>
        </ParallaxLayer>

        {/* Personagem Pixel Art Central com flutuação senoidal inerte */}
        <ParallaxLayer
          depth={1.0}
          zOffset={80}
          className="flex items-center justify-center pt-28"
        >
          <SpatialLayer
            x={detectiveFloat.x}
            y={detectiveFloat.y}
            rotateZ={detectiveFloat.rotate}
            scale={0.4 + 0.6 * detectivePop}
            shadow="float"
          >
            <PixelDetective size={370} />
          </SpatialLayer>
        </ParallaxLayer>

        {/* Pergunta 1 orbitando em nível Z elevado (frente) */}
        <ParallaxLayer depth={1.25} zOffset={160}>
          <div
            className="absolute left-12 top-[650px]"
            style={{
              opacity: frame >= 44 ? Math.min(1, pill1Pop * 1.5) : 0,
              transform: `translate3d(${orbitX1}px, ${orbitY1}px, 110px) scale(${pill1Pop}) rotate(-6deg)`,
            }}
          >
            <div className="px-7 py-4 rounded-2xl bg-zinc-950/90 border-2 border-amber-400/80 drop-shadow-[0_24px_20px_rgba(0,0,0,0.6)]">
              <span
                className="text-4xl font-extrabold text-amber-300 tracking-tight"
                style={{ fontFamily: FONTS.display }}
              >
                &ldquo;Qual é o prompt?&rdquo;
              </span>
            </div>
          </div>
        </ParallaxLayer>

        {/* Pergunta 2 orbitando em nível Z distinto (direita inferior) */}
        <ParallaxLayer depth={1.15} zOffset={120}>
          <div
            className="absolute right-10 bottom-[310px]"
            style={{
              opacity: frame >= 66 ? Math.min(1, pill2Pop * 1.5) : 0,
              transform: `translate3d(${orbitX2}px, ${orbitY2}px, 75px) scale(${pill2Pop}) rotate(5deg)`,
            }}
          >
            <div className="px-7 py-4 rounded-2xl bg-white/95 border-2 border-orange-500 drop-shadow-[0_22px_20px_rgba(0,0,0,0.6)]">
              <span
                className="text-4xl font-black text-zinc-950 tracking-tight"
                style={{ fontFamily: FONTS.display }}
              >
                &ldquo;como você fez isso?&rdquo;
              </span>
            </div>
          </div>
        </ParallaxLayer>
      </Camera25D>

      <VignetteOverlay intensity={0.62} />

      {/* Dissolve da cobertura laranja vinda do Ato 1 */}
      {entryOverlayOpacity > 0 && (
        <div
          className="absolute inset-0 bg-orange-600 pointer-events-none z-50"
          style={{ opacity: entryOverlayOpacity }}
        />
      )}
    </div>
  );
};
