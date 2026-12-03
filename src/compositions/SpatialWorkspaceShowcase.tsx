import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SpatialBackdrop } from '../components/backgrounds/SpatialBackdrop';
import { BrowserWindow } from '../components/windows/BrowserWindow';
import { ExplorerFolders } from '../components/windows/ExplorerFolders';
import { TerminalWindow } from '../components/windows/TerminalWindow';
import { VSCodeDracula } from '../components/windows/VSCodeDracula';
import { ParallaxContainer, ParallaxItem } from '../engine/ParallaxContainer';
import { SPRING_PRESETS } from '../engine/physics';
import { FONTS } from '../styles/fonts';

/**
 * Showcase dedicado do Sistema de Isolamento Espacial 2.5D:
 * - <ParallaxContainer perspective={1000}>
 * - Fundo profundo em z = -780 (DarkAtmosphere + SciFiGrid + AsciiPattern)
 * - 4 Janelas 2D puras (Explorer, Browser, VSCode Dracula, Terminal) em planos Z distintos
 * - Estados interativos vivos: loading, clicking, hover, digitação em Fira Code
 */
export const SpatialWorkspaceShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const explorerPop = spring({ frame: frame - 4, fps, config: SPRING_PRESETS.snappy });
  const browserPop = spring({ frame: frame - 14, fps, config: SPRING_PRESETS.snappy });
  const vscodePop = spring({ frame: frame - 24, fps, config: SPRING_PRESETS.elasticPop });
  const terminalPop = spring({ frame: frame - 34, fps, config: SPRING_PRESETS.elasticPop });

  // Demonstração de estados interativos ao longo da linha do tempo
  const explorerClicking = frame >= 60 && frame <= 78;
  const browserLoading = frame >= 82 && frame <= 155;
  const browserLoadPct = interpolate(frame, [82, 155], [18, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const browserClicking = frame >= 156 && frame <= 172;
  const vscodeClicking = frame >= 110 && frame <= 126;
  const terminalLoading = frame >= 150;

  const cursorExplorerX = interpolate(frame, [20, 60], [220, 390], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cursorExplorerY = interpolate(frame, [20, 60], [120, 210], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const cursorBrowserX = interpolate(frame, [80, 156], [420, 645], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cursorBrowserY = interpolate(frame, [80, 156], [200, 415], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill className="bg-[#05070d]">
      <ParallaxContainer
        perspective={1000}
        keyframes={[
          { frame: 0, cameraX: -35, cameraY: 20, tiltX: 3, tiltY: -4, zoom: 0.96 },
          { frame: 90, cameraX: 28, cameraY: -10, tiltX: -1.5, tiltY: 4.5, zoom: 1.02 },
          { frame: 170, cameraX: -18, cameraY: -24, tiltX: 2, tiltY: -3.5, zoom: 1.05 },
          { frame: 240, cameraX: 0, cameraY: 0, tiltX: 1, tiltY: 1.5, zoom: 1.0 },
        ]}
      >
        {/* Camada de Fundo Profunda em -Z (z = -780px) */}
        <SpatialBackdrop
          theme="dracula"
          zDepth={-780}
          showDarkGradient
          showSciFiGrid
          showAsciiPattern
        />

        {/* Cabeçalho de telemetria espacial */}
        <ParallaxItem z={-260} y={70} autoShadow={false}>
          <div className="w-full flex flex-col items-center gap-2">
            <span
              className="px-4 py-1 rounded-full bg-white/[0.06] border border-[#bd93f9]/40 text-[#bd93f9] text-sm tracking-[0.22em] uppercase"
              style={{ fontFamily: FONTS.ui }}
            >
              ISOLAMENTO ESPACIAL · PERSPECTIVE 1000PX
            </span>
            <h1
              className="text-4xl font-extrabold text-white tracking-tight"
              style={{ fontFamily: FONTS.display }}
            >
              Camadas 2D em Profundidade Z
            </h1>
          </div>
        </ParallaxItem>

        {/* Plano Z = -120: Explorer Folders (Topo Esquerda) */}
        <ParallaxItem
          z={-120}
          x={-95}
          y={195}
          rotateY={5}
          rotateX={-2}
          scale={0.82 + 0.18 * explorerPop}
          floatInert
          floatPhase={0}
          zIndex={10}
        >
          <div className="w-full flex justify-center">
            <ExplorerFolders
              width={720}
              height={415}
              isFocused={frame >= 40 && frame < 95}
              selectedId={frame >= 65 ? 'scenes' : 'engine'}
              hoveredId="scenes"
              openingId={frame >= 68 && frame <= 85 ? 'scenes' : undefined}
              isClicking={explorerClicking}
              clickTarget="scenes"
              isLoading={frame >= 72 && frame <= 105}
              cursorPosition={
                frame >= 20 && frame <= 95
                  ? { x: cursorExplorerX, y: cursorExplorerY }
                  : undefined
              }
              cursorState={explorerClicking ? 'clicking' : 'pointer'}
            />
          </div>
        </ParallaxItem>

        {/* Plano Z = -20: Browser Window (Centro Direita) */}
        <ParallaxItem
          z={-20}
          x={90}
          y={530}
          rotateY={-5}
          rotateX={1.5}
          scale={0.84 + 0.16 * browserPop}
          floatInert
          floatPhase={18}
          zIndex={20}
        >
          <div className="w-full flex justify-center">
            <BrowserWindow
              width={760}
              height={440}
              isFocused={frame >= 82 && frame < 180}
              isLoading={browserLoading}
              loadProgress={browserLoadPct}
              isClicking={browserClicking}
              clickTarget="cta"
              cursorPosition={
                frame >= 82 && frame <= 185
                  ? { x: cursorBrowserX, y: cursorBrowserY }
                  : undefined
              }
              cursorState={
                browserClicking
                  ? 'clicking'
                  : browserLoading
                    ? 'loading'
                    : 'pointer'
              }
            />
          </div>
        </ParallaxItem>

        {/* Plano Z = +65: VS Code Tema Dracula (Centro Esquerda) */}
        <ParallaxItem
          z={65}
          x={-45}
          y={910}
          rotateY={3.5}
          rotateX={-1}
          scale={0.85 + 0.15 * vscodePop}
          floatInert
          floatPhase={34}
          zIndex={30}
        >
          <div className="w-full flex justify-center">
            <VSCodeDracula
              width={850}
              height={485}
              isFocused={frame >= 95 && frame < 165}
              activeLine={6}
              typingStartFrame={35}
              typingLineIndex={5}
              charsPerFrame={0.9}
              isLoading={frame >= 115 && frame <= 165}
              isClicking={vscodeClicking}
              clickTarget="run-btn"
              cursorPosition={
                frame >= 100 && frame <= 150 ? { x: 795, y: 20 } : undefined
              }
              cursorState={vscodeClicking ? 'clicking' : 'pointer'}
            />
          </div>
        </ParallaxItem>

        {/* Plano Z = +145: Terminal Window (Base Direita, mais próxima da câmera) */}
        <ParallaxItem
          z={145}
          x={60}
          y={1370}
          rotateY={-3}
          rotateX={2.5}
          scale={0.86 + 0.14 * terminalPop}
          floatInert
          floatPhase={48}
          zIndex={40}
        >
          <div className="w-full flex justify-center">
            <TerminalWindow
              width={750}
              height={395}
              isFocused={frame >= 140}
              typingStartFrame={45}
              charsPerFrame={1.0}
              isLoading={terminalLoading}
              isClicking={frame >= 145 && frame <= 156}
              clickTarget="run"
              cursorPosition={frame >= 135 ? { x: 706, y: 22 } : undefined}
              cursorState={
                frame >= 145 && frame <= 156
                  ? 'clicking'
                  : terminalLoading
                    ? 'loading'
                    : 'pointer'
              }
            />
          </div>
        </ParallaxItem>
      </ParallaxContainer>
    </AbsoluteFill>
  );
};
