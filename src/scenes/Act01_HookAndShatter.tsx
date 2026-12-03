import React from 'react';
import { AppleMonitor } from '../assets/AppleMonitor';
import { BlissFieldBg } from '../assets/Environments';
import { Camera25D, ParallaxLayer } from '../engine/Camera25D';
import { GridTransition } from '../engine/GridTransition';
import { KineticText } from '../engine/KineticText';
import { SpatialLayer } from '../engine/SpatialLayer';
import { VignetteOverlay } from '../engine/VignetteOverlay';
import { useInertFloat } from '../engine/physics';

/**
 * Ato 1 (00:00 - 00:02 | Frames 0-60): O Gancho e o Estilhaço.
 * Monitor Apple sobre mesa realista frente ao campo Bliss com "Esse vídeo",
 * seguido por estilhaço em matriz 12x24 laranja.
 */
export const Act01_HookAndShatter: React.FC = () => {
  const monitorFloat = useInertFloat({
    amplitudeY: 6,
    amplitudeX: 3,
    amplitudeRotate: 0.6,
  });

  return (
    <div className="relative w-full h-full overflow-hidden bg-sky-600">
      <Camera25D
        keyframes={[
          { frame: 0, zoom: 1.0, x: -16, y: 12, rotateZ: -0.8 },
          { frame: 32, zoom: 1.12, x: 0, y: -10, rotateZ: 0.3 },
          { frame: 60, zoom: 1.24, x: 14, y: -24, rotateZ: 1.0 },
        ]}
      >
        <ParallaxLayer depth={0.4} zOffset={-80}>
          <BlissFieldBg />
        </ParallaxLayer>

        <ParallaxLayer
          depth={1.0}
          zOffset={40}
          className="flex items-center justify-center pt-20"
        >
          <SpatialLayer
            x={monitorFloat.x}
            y={monitorFloat.y}
            rotateZ={monitorFloat.rotate}
            shadow="extreme"
          >
            <AppleMonitor width={890} height={560}>
              <div className="flex flex-col items-center justify-center w-full h-full">
                <KineticText
                  text="Esse vídeo"
                  startFrame={4}
                  wordStagger={5}
                  preset="bouncyOvershoot"
                  variant="pop"
                  font="display"
                  shadow="extreme"
                  className="text-[108px] font-black text-white tracking-tight leading-none"
                  highlights={{
                    vídeo: {
                      color: '#fde047',
                      scaleBoost: 1.08,
                      glow: true,
                      glowColor: 'rgba(253, 224, 71, 0.5)',
                    },
                  }}
                />
              </div>
            </AppleMonitor>
          </SpatialLayer>
        </ParallaxLayer>
      </Camera25D>

      <VignetteOverlay intensity={0.35} />

      {/* Aos ~00:01 (frame 28), estilhaço de matriz 12x24 preenche 100% da tela em laranja */}
      <GridTransition
        delayStart={28}
        mode="shatter"
        colorClass="bg-orange-600"
        staggerStep={0.72}
        cols={12}
        rows={24}
      />
    </div>
  );
};
