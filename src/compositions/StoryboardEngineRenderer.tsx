import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { z } from 'zod';
import { AppleMonitor } from '../assets/AppleMonitor';
import { SpatialBackdrop } from '../components/backgrounds/SpatialBackdrop';
import { BrowserWindow } from '../components/windows/BrowserWindow';
import { CodeDiffWindow } from '../components/windows/CodeDiffWindow';
import { ExplorerFolders } from '../components/windows/ExplorerFolders';
import { NewsArticleCard } from '../components/windows/NewsArticleCard';
import { PromptInterface } from '../components/windows/PromptInterface';
import { TerminalWindow } from '../components/windows/TerminalWindow';
import { VSCodeDracula } from '../components/windows/VSCodeDracula';
import mockStoryboardJson from '../data/mock_storyboard.json';
import { GridTransition } from '../engine/GridTransition';
import { KineticText } from '../engine/KineticText';
import { ParallaxContainer, ParallaxItem } from '../engine/ParallaxContainer';
import { getSpringPreset } from '../engine/physics';
import { engineConfig } from '../engine/config';
import {
  type StoryboardConfig,
  type StoryboardScene,
  computeStoryboardTimeline,
  resolveUiType,
  storyboardConfigSchema,
} from '../engine/storyboardSchema';
import { FONTS } from '../styles/fonts';

export const storyboardRendererInputSchema = z.object({
  storyboard: storyboardConfigSchema,
  showTelemetry: z.boolean().default(false),
});

export type StoryboardRendererProps = z.infer<typeof storyboardRendererInputSchema>;

export const DEFAULT_STORYBOARD: StoryboardConfig =
  storyboardConfigSchema.parse(mockStoryboardJson);

const TEXT_POSITION_TOP: Record<'top' | 'center' | 'bottom', string> = {
  top: '155px',
  center: '760px',
  bottom: '1380px',
};

const StoryboardSceneRenderer: React.FC<{
  scene: StoryboardScene;
  durationInFrames: number;
  perspective: number;
}> = ({ scene, durationInFrames, perspective }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const uiEnter = spring({
    frame: frame - 4,
    fps,
    config: getSpringPreset('elasticPop'),
  });

  const states = scene.ui.states ?? {};
  const clickStart = states.clickStartFrame ?? 9999;
  const clickDuration = states.clickDuration ?? 16;
  const isClickingNow =
    states.isClicking ??
    (frame >= clickStart && frame <= clickStart + clickDuration);

  const loadingStart = states.loadingStartFrame ?? 9999;
  const isLoadingNow = states.isLoading ?? frame >= loadingStart;
  const loadProgress = isLoadingNow
    ? interpolate(
        frame,
        [loadingStart, Math.max(loadingStart + 1, durationInFrames - 15)],
        [16, 100],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      )
    : 0;

  const cursorPos =
    states.cursorStart && states.cursorEnd
      ? {
          x: interpolate(frame, [12, Math.max(18, clickStart)], [states.cursorStart.x, states.cursorEnd.x], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          y: interpolate(frame, [12, Math.max(18, clickStart)], [states.cursorStart.y, states.cursorEnd.y], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }
      : states.cursorStart;

  const uiType = resolveUiType(scene.ui);

  const cursorState = isClickingNow
    ? 'clicking'
    : isLoadingNow && uiType === 'BrowserWindow'
      ? 'loading'
      : states.cursorState ?? 'pointer';

  const renderUiComponent = () => {
    switch (uiType) {
      case 'ExplorerFolders':
        return (
          <ExplorerFolders
            title={states.title}
            selectedId={states.selectedId}
            hoveredId={states.hoveredId}
            openingId={isClickingNow ? states.clickTarget : undefined}
            isFocused={states.isFocused ?? true}
            isLoading={isLoadingNow}
            isClicking={isClickingNow}
            clickTarget={states.clickTarget}
            cursorPosition={cursorPos}
            cursorState={cursorState}
          />
        );
      case 'VSCodeDracula':
        return (
          <VSCodeDracula
            activeFile={states.activeFile}
            typingStartFrame={12}
            typingLineIndex={5}
            isFocused={states.isFocused ?? true}
            isLoading={isLoadingNow}
            isClicking={isClickingNow}
            clickTarget={states.clickTarget}
            cursorPosition={cursorPos}
            cursorState={cursorState}
          />
        );
      case 'TerminalWindow':
        return (
          <TerminalWindow
            title={states.title}
            activeCommand={states.activeCommand}
            typingStartFrame={10}
            isFocused={states.isFocused ?? true}
            isLoading={isLoadingNow}
            isClicking={isClickingNow}
            clickTarget={states.clickTarget}
            cursorPosition={cursorPos}
            cursorState={cursorState}
          />
        );
      case 'BrowserWindow':
        return (
          <BrowserWindow
            url={states.url}
            ctaLabel={states.ctaLabel}
            loadProgress={loadProgress}
            isFocused={states.isFocused ?? true}
            isLoading={isLoadingNow && !isClickingNow}
            isClicking={isClickingNow}
            clickTarget={states.clickTarget}
            cursorPosition={cursorPos}
            cursorState={cursorState}
          />
        );
      case 'AppleMonitor':
        return (
          <AppleMonitor width={860} height={540}>
            <KineticText
              text={states.screenText ?? 'Engine 2.5D'}
              startFrame={10}
              wordStagger={4}
              preset="bouncyOvershoot"
              variant="pop"
              font="display"
              shadow="extreme"
              className="text-[88px] font-black text-white leading-none"
            />
          </AppleMonitor>
        );
      case 'NewsArticleCard':
        return (
          <NewsArticleCard
            title={states.title ?? 'Agentes autônomos já renderizam vídeo 2.5D via JSON'}
            source={states.source ?? `${engineConfig.branding.brandName} WIRE`}
            thumbnailImage={states.thumbnailImage}
            isPixelArt={states.isPixelArt ?? true}
            category={states.category}
            publishedAt={states.publishedAt}
            summary={states.summary}
            isFocused={states.isFocused ?? true}
            isLoading={isLoadingNow}
            isClicking={isClickingNow}
            clickTarget={states.clickTarget}
            cursorPosition={cursorPos}
            cursorState={cursorState}
          />
        );
      case 'PromptInterface':
        return (
          <PromptInterface
            promptText={states.promptText}
            modelLabel={states.modelLabel}
            assistantReply={states.assistantReply}
            isFocused={states.isFocused ?? true}
            isLoading={isLoadingNow}
            isClicking={isClickingNow}
            clickTarget={states.clickTarget}
            cursorPosition={cursorPos}
            cursorState={cursorState}
          />
        );
      case 'CodeDiffWindow':
        return (
          <CodeDiffWindow
            filePath={states.filePath}
            addedLines={states.addedLines ?? []}
            removedLines={states.removedLines ?? []}
            contextLines={states.contextLines}
            isFocused={states.isFocused ?? true}
            isLoading={isLoadingNow}
            isClicking={isClickingNow}
            clickTarget={states.clickTarget}
            cursorPosition={cursorPos}
            cursorState={cursorState}
          />
        );
      case 'None':
      default:
        return null;
    }
  };

  // Transição de saída opcional controlada pelo JSON
  const gridOutStart = Math.max(0, durationInFrames - 28);
  const flashWhiteOpacity =
    scene.transitionOut === 'flash-white'
      ? interpolate(frame, [durationInFrames - 12, durationInFrames], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  return (
    <AbsoluteFill className="bg-[#05070d]">
      <ParallaxContainer
        perspective={perspective}
        keyframes={[
          { frame: 0, ...scene.camera.from },
          { frame: durationInFrames, ...scene.camera.to },
        ]}
      >
        <SpatialBackdrop
          theme={scene.backdrop.theme}
          zDepth={scene.backdrop.zDepth}
          showDarkGradient={scene.backdrop.showDarkGradient}
          showSciFiGrid={scene.backdrop.showSciFiGrid}
          showAsciiPattern={scene.backdrop.showAsciiPattern}
        />

        {/* Camada do Componente 2D selecionado pelo JSON (layerIndex = 1) */}
        {uiType !== 'None' && (
          <ParallaxItem
            layerIndex={1}
            layerStepZ={4}
            x={scene.ui.placement.x}
            y={scene.ui.placement.y}
            z={scene.ui.placement.z}
            rotateX={scene.ui.placement.rotateX}
            rotateY={scene.ui.placement.rotateY}
            rotateZ={scene.ui.placement.rotateZ}
            scale={scene.ui.placement.scale * (0.82 + 0.18 * uiEnter)}
            floatInert
          >
            <div className="w-full flex justify-center">{renderUiComponent()}</div>
          </ParallaxItem>
        )}

        {/* Camada de Texto Cinético (layerIndex = 2, sempre >= MIN_UI_TEXT_Z_GAP acima da UI) */}
        <ParallaxItem
          layerIndex={2}
          layerStepZ={4}
          z={scene.text.z}
          compensateScale
          autoShadow={false}
        >
          <div
            className="absolute left-14 right-14 flex flex-col items-center gap-4"
            style={{ top: TEXT_POSITION_TOP[scene.text.position] }}
          >
            {scene.text.badge && (
              <div
                className="px-5 py-1.5 rounded-full bg-white/[0.06] border border-white/20 text-zinc-200 text-base tracking-[0.24em] uppercase"
                style={{ fontFamily: FONTS.mono }}
              >
                {scene.text.badge}
              </div>
            )}
            <KineticText
              text={scene.text.headline}
              startFrame={scene.text.startFrame}
              wordStagger={3}
              preset="elasticPop"
              variant={scene.text.variant}
              font={scene.text.font}
              shadow="float"
              className="text-[54px] font-black text-white leading-[1.12]"
              highlights={scene.text.highlights}
            />
          </div>
        </ParallaxItem>
      </ParallaxContainer>

      {scene.transitionOut === 'grid-orange' && frame >= gridOutStart && (
        <GridTransition
          delayStart={gridOutStart}
          mode="shatter"
          colorClass="bg-orange-600"
          staggerStep={0.68}
          cols={12}
          rows={24}
        />
      )}

      {flashWhiteOpacity > 0 && (
        <div
          className="absolute inset-0 bg-white pointer-events-none z-50"
          style={{ opacity: flashWhiteOpacity }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * Renderizador Principal controlado por JSON (mock_storyboard.json).
 * Gerencia tempo de tela (<Sequence>) e câmera (<ParallaxContainer>) dinamicamente.
 */
export const StoryboardEngineRenderer: React.FC<StoryboardRendererProps> = ({
  storyboard,
  showTelemetry,
}) => {
  const frame = useCurrentFrame();
  const timeline = computeStoryboardTimeline(storyboard);
  const currentSegment =
    timeline.segments.find((s) => frame >= s.from && frame < s.end) ??
    timeline.segments[timeline.segments.length - 1];

  const rawAudioSrc = (storyboard.audio?.src ?? engineConfig.audio.src ?? '').trim();
  const normalizedAudioSrc = rawAudioSrc.replace(/^\/+/, '');
  const audioVolume = storyboard.audio?.volume ?? engineConfig.audio.volume;
  const audioStartFrom = storyboard.audio?.startFromFrame ?? 0;

  return (
    <AbsoluteFill className="bg-black">
      {normalizedAudioSrc.length > 0 && (
        <Audio
          src={staticFile(normalizedAudioSrc)}
          volume={audioVolume}
          startFrom={audioStartFrom}
        />
      )}

      {timeline.segments.map((seg) => (
        <Sequence
          key={seg.scene.id}
          from={seg.from}
          durationInFrames={seg.durationInFrames}
          name={seg.scene.name}
        >
          <StoryboardSceneRenderer
            scene={seg.scene}
            durationInFrames={seg.durationInFrames}
            perspective={storyboard.perspective}
          />
        </Sequence>
      ))}

      {showTelemetry && currentSegment && (
        <div
          className="absolute bottom-6 left-6 right-6 z-[100] px-5 py-2.5 rounded-xl bg-black/75 border border-white/15 text-xs text-zinc-300 flex items-center justify-between"
          style={{ fontFamily: FONTS.mono }}
        >
          <span>
            <strong style={{ color: engineConfig.colors.accent }}>
              {currentSegment.scene.name}
            </strong>{' '}
            · UI: {resolveUiType(currentSegment.scene.ui)}
          </span>
          <span>
            Z:{currentSegment.scene.ui.placement.z}px | Frame {frame}/
            {timeline.totalFrames}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};
