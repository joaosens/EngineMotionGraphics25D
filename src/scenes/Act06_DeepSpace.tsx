import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DarkBookshelfBg, DeepSpaceBg } from '../assets/Environments';
import { PixelDetective } from '../assets/PixelDetective';
import { Camera25D, ParallaxLayer } from '../engine/Camera25D';
import { KineticText } from '../engine/KineticText';
import { SpatialLayer } from '../engine/SpatialLayer';
import { VignetteOverlay } from '../engine/VignetteOverlay';
import { SPRING_PRESETS, useInertFloat } from '../engine/physics';
import { FONTS } from '../styles/fonts';

/**
 * Ato 6 (00:22 - 00:28 | Frames 660-840): Espaço Sideral.
 * Frames 0-55: Dissolve do flash branco revelando o detetive frente à estante escura.
 * Frames 55-180: Corte rápido para espaço sideral com zoom-out lento e texto flutuante.
 */
export const Act06_DeepSpace: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isSpace = frame >= 55;

  const whiteFlashFade = interpolate(frame, [0, 12], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const detectiveFloat = useInertFloat({
    amplitudeY: 14,
    amplitudeX: 5,
    amplitudeRotate: 2.8,
  });

  const detectivePop = spring({
    frame: frame - 3,
    fps,
    config: SPRING_PRESETS.snappy,
  });

  if (!isSpace) {
    return (
      <div className="relative w-full h-full overflow-hidden bg-zinc-950">
        <Camera25D
          keyframes={[
            { frame: 0, zoom: 1.12, x: 0, y: 0 },
            { frame: 55, zoom: 1.0, x: 18, y: -12, rotateZ: -0.6 },
          ]}
        >
          <ParallaxLayer depth={0.35} zOffset={-120}>
            <DarkBookshelfBg />
          </ParallaxLayer>

          <ParallaxLayer
            depth={1.0}
            zOffset={60}
            className="flex items-center justify-center pt-16"
          >
            <SpatialLayer
              x={detectiveFloat.x}
              y={detectiveFloat.y}
              rotateZ={detectiveFloat.rotate}
              scale={0.85 + 0.15 * detectivePop}
              shadow="extreme"
            >
              <PixelDetective size={380} />
            </SpatialLayer>
          </ParallaxLayer>
        </Camera25D>

        <VignetteOverlay intensity={0.62} />

        {/* Dissolve contínuo do branco vindo do mergulho no monitor do Ato 5 */}
        {whiteFlashFade > 0 && (
          <div
            className="absolute inset-0 bg-white pointer-events-none z-50"
            style={{ opacity: whiteFlashFade }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#02030a]">
      <Camera25D
        keyframes={[
          { frame: 55, zoom: 1.12, x: 0, y: 12, rotateZ: 0.7 },
          { frame: 180, zoom: 0.98, x: 0, y: -8, rotateZ: -0.4 },
        ]}
      >
        <ParallaxLayer depth={0.25} zOffset={-180}>
          <DeepSpaceBg zoomOutStart={55} />
        </ParallaxLayer>

        {/* Texto principal flutuando no espaço sideral */}
        <ParallaxLayer
          depth={1.1}
          zOffset={90}
          className="flex flex-col items-center justify-center px-12 gap-8"
        >
          <div
            className="px-5 py-1.5 rounded-full border border-sky-400/50 bg-sky-950/60 text-sky-300 text-xl tracking-[0.26em] uppercase"
            style={{ fontFamily: FONTS.mono }}
          >
            PROTOCOLO_SECRETO
          </div>

          <KineticText
            text="Mas antes de eu te ensinar, presta atenção"
            startFrame={60}
            wordStagger={4}
            preset="elasticPop"
            variant="orbitPop"
            font="display"
            shadow="extreme"
            floatInert
            className="text-[76px] font-black text-white leading-[1.12]"
            highlights={{
              presta: {
                color: '#38bdf8',
                scaleBoost: 1.14,
                glow: true,
                glowColor: 'rgba(56, 189, 248, 0.7)',
              },
              atenção: {
                color: '#fde047',
                font: 'impact',
                scaleBoost: 1.24,
                glow: true,
                glowColor: 'rgba(253, 224, 71, 0.8)',
              },
            }}
          />
        </ParallaxLayer>
      </Camera25D>

      <VignetteOverlay intensity={0.58} />
    </div>
  );
};
