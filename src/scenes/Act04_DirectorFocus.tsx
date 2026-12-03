import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DarkBookshelfBg } from '../assets/Environments';
import { PixelAvatar } from '../assets/PixelAvatar';
import { Camera25D, ParallaxLayer } from '../engine/Camera25D';
import { KineticText } from '../engine/KineticText';
import { SpatialLayer } from '../engine/SpatialLayer';
import { VignetteOverlay } from '../engine/VignetteOverlay';
import { SPRING_PRESETS, getSpringPreset, useInertFloat } from '../engine/physics';
import { engineConfig } from '../engine/config';
import { FONTS } from '../styles/fonts';

/**
 * Ato 4 (00:10 - 00:14 | Frames 300-420): O Palco em Foco.
 * Estante de livros escura desfocada, Avatar Laranja em destaque e tipografia lateral
 * apresentando o Diretor MIZAK.
 */
export const Act04_DirectorFocus: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const avatarFloat = useInertFloat({
    amplitudeY: 14,
    amplitudeX: 5,
    amplitudeRotate: 2.5,
  });

  const avatarFocus = spring({
    frame: frame - 4,
    fps,
    config: SPRING_PRESETS.snappy,
  });

  const showSecondBlock = frame >= 60;
  const block1Opacity = interpolate(frame, [52, 62], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div className="relative w-full h-full overflow-hidden bg-zinc-950">
      <Camera25D
        keyframes={[
          { frame: 0, zoom: 1.0, x: 40, y: 0, rotateZ: -0.8 },
          { frame: 60, zoom: 1.06, x: -20, y: -12, rotateZ: 0.4 },
          { frame: 120, zoom: 1.12, x: -45, y: -18, rotateZ: 0.8 },
        ]}
      >
        <ParallaxLayer depth={0.3} zOffset={-120}>
          <DarkBookshelfBg />
        </ParallaxLayer>

        {/* Brilho de destaque atrás do Avatar */}
        <ParallaxLayer depth={0.6} zOffset={-20}>
          <div
            className="absolute left-[140px] top-[690px] w-[420px] h-[420px] rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(249,115,22,0.42) 0%, rgba(249,115,22,0.08) 55%, transparent 75%)',
              filter: 'blur(26px)',
            }}
          />
        </ParallaxLayer>

        {/* Avatar Laranja em destaque à esquerda */}
        <ParallaxLayer depth={1.0} zOffset={60}>
          <div
            className="absolute left-[95px] top-[760px]"
            style={{
              transform: `scale(${0.75 + 0.25 * avatarFocus})`,
            }}
          >
            <SpatialLayer
              x={avatarFloat.x}
              y={avatarFloat.y}
              rotateZ={avatarFloat.rotate}
              shadow="extreme"
            >
              <PixelAvatar size={360} mood="excited" />
            </SpatialLayer>
          </div>
        </ParallaxLayer>

        {/* Bloco 1 de Tipografia Lateral: Sabe o que você precisa? De um DIRETOR */}
        {block1Opacity > 0 && (
          <ParallaxLayer depth={1.15} zOffset={110}>
            <div
              className="absolute left-[490px] right-10 top-[540px] flex flex-col gap-6"
              style={{ opacity: block1Opacity }}
            >
              <KineticText
                text="Sabe o que você precisa?"
                startFrame={4}
                wordStagger={3}
                preset="elasticPop"
                variant="slideUp"
                align="left"
                font="display"
                shadow="float"
                className="text-[54px] font-bold text-zinc-200 leading-tight"
              />
              <KineticText
                text="De um DIRETOR"
                startFrame={26}
                wordStagger={4}
                preset="bouncyOvershoot"
                variant="pop"
                align="left"
                font="display"
                shadow="extreme"
                className="text-[66px] font-black text-white leading-none"
                highlights={{
                  DIRETOR: {
                    color: '#f97316',
                    font: 'impact',
                    scaleBoost: 1.25,
                    glow: true,
                    glowColor: 'rgba(249, 115, 22, 0.7)',
                  },
                }}
              />
            </div>
          </ParallaxLayer>
        )}

        {/* Bloco 2 de Tipografia Lateral: O nome dele é <DIRECTOR> */}
        {showSecondBlock && (() => {
          const director = engineConfig.branding.directorName;
          return (
            <ParallaxLayer depth={1.2} zOffset={130}>
              <div className="absolute left-[490px] right-10 top-[560px] flex flex-col gap-5">
                <div
                  className="text-2xl uppercase tracking-[0.28em] font-bold"
                  style={{
                    fontFamily: FONTS.mono,
                    color: engineConfig.colors.alert,
                  }}
                >
                  // DIRECTOR_ID
                </div>
                <KineticText
                  text={`O nome dele é ${director}`}
                  startFrame={56}
                  wordStagger={3}
                  preset="bouncyOvershoot"
                  variant="pop"
                  align="left"
                  font="display"
                  shadow="extreme"
                  className="text-[62px] font-black text-white leading-tight"
                  highlights={{
                    [director]: {
                      color: '#fde047',
                      font: 'impact',
                      scaleBoost: 1.38,
                      glow: true,
                      glowColor: 'rgba(253, 224, 71, 0.85)',
                      rotateOffset: -2,
                    },
                  }}
                />
              </div>
            </ParallaxLayer>
          );
        })()}
      </Camera25D>

      <VignetteOverlay intensity={0.68} />
    </div>
  );
};
