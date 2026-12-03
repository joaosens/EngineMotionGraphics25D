import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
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
import { SFXPlayer, type SfxEvent, useDuckingVolume } from '../engine/SFXPlayer';
import { Audio, staticFile } from 'remotion';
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

const buildSceneUiAndTransitionSfx = (
  scene: StoryboardScene,
  durationInFrames: number
): SfxEvent[] => {
  const events: SfxEvent[] = [];
  const states = scene.ui.states ?? {};
  const uiType = resolveUiType(scene.ui);
  const overrides = scene.audio?.overrides;
  const clickStart = states.clickStartFrame;
  const loadingStart = states.loadingStartFrame;

  // 1. Interação de Cursor: cursorGlide -> mouseClick exatamente em clickStartFrame
  if (states.cursorStart && states.cursorEnd) {
    events.push({
      id: `${scene.id}-cursor-glide`,
      frame: 12,
      sfxId: 'cursorGlide',
      volume: 0.34,
    });
  }

  if (clickStart !== undefined && clickStart < durationInFrames) {
    events.push({
      id: `${scene.id}-click`,
      frame: clickStart,
      sfxId: overrides?.clickSfx ?? 'mouseClick',
      volume: 0.7,
    });
  }

  // 2. Janelas de digitação (TerminalWindow / PromptInterface): terminalTyping antes do loading
  if (uiType === 'TerminalWindow' || uiType === 'PromptInterface') {
    const typingStart = 10;
    const typingEnd =
      loadingStart !== undefined
        ? Math.min(durationInFrames, loadingStart)
        : clickStart !== undefined
          ? Math.min(durationInFrames, clickStart)
          : Math.min(durationInFrames, 65);
    const typingDur = typingEnd - typingStart;
    if (typingDur >= 6) {
      events.push({
        id: `${scene.id}-typing`,
        frame: typingStart,
        sfxId: overrides?.typingSfx ?? 'terminalTyping',
        volume: 0.36,
        durationInFrames: typingDur,
        loop: true,
      });
    }
  }

  // 3. Estado de loading: processingHum em loop até o fim do loading/cena
  if (loadingStart !== undefined && loadingStart < durationInFrames) {
    events.push({
      id: `${scene.id}-processing`,
      frame: loadingStart,
      sfxId: overrides?.loadingSfx ?? 'processingHum',
      volume: 0.3,
      durationInFrames: Math.max(8, durationInFrames - loadingStart),
      loop: true,
    });
  }

  // 4. Transições de saída (grid-orange dispara gridShatter dentro do GridTransition)
  if (scene.transitionOut === 'flash-white') {
    events.push({
      id: `${scene.id}-flash-riser`,
      frame: Math.max(0, durationInFrames - 14),
      sfxId: overrides?.transitionOutSfx ?? 'flashRiser',
      volume: 0.65,
      durationInFrames: 14,
    });
  } else if (scene.transitionOut === 'cut') {
    events.push({
      id: `${scene.id}-cut-static`,
      frame: Math.max(0, durationInFrames - 3),
      sfxId: overrides?.transitionOutSfx ?? 'cutStatic',
      volume: 0.42,
      durationInFrames: 4,
    });
  }

  // 5. Eventos extras injetados por cena (via JSON/Groq)
  if (scene.audio?.extraEvents) {
    for (const extra of scene.audio.extraEvents) {
      events.push(extra);
    }
  }

  return events;
};

const StoryboardSceneRenderer: React.FC<{
  scene: StoryboardScene;
  durationInFrames: number;
  perspective: number;
  globalSfxEnabled: boolean;
  globalMasterVolume: number;
}> = ({
  scene,
  durationInFrames,
  perspective,
  globalSfxEnabled,
  globalMasterVolume,
}) => {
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

  const sceneSfxEvents = useMemo(
    () => buildSceneUiAndTransitionSfx(scene, durationInFrames),
    [scene, durationInFrames]
  );

  const sceneSfxEnabled =
    globalSfxEnabled && (scene.audio?.sfxEnabled ?? true);
  const sceneMasterVolume =
    globalMasterVolume * (scene.audio?.volumeScale ?? 1);

  return (
    <AbsoluteFill className="bg-[#05070d]">
      <SFXPlayer
        events={sceneSfxEvents}
        enabled={sceneSfxEnabled}
        masterVolume={sceneMasterVolume}
      />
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
              enableSfx={sceneSfxEnabled}
              sfxVolume={scene.audio?.volumeScale ?? 1}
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
          enableSfx={sceneSfxEnabled}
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
  const globalSfxEnabled =
    storyboard.audio?.enableSfx ?? engineConfig.audio.enableSfx;
  const globalMasterVolume =
    storyboard.audio?.masterVolume ?? engineConfig.audio.sfxMasterVolume;
  const duckAmount = storyboard.audio?.duckAmount ?? 0.42;

  // Eventos de impacto em timeline global para guiar o Sidechain Ducking da narração
  const globalImpactEventsForDucking = useMemo<SfxEvent[]>(() => {
    const list: SfxEvent[] = [];
    for (const seg of timeline.segments) {
      if (seg.scene.text.variant === 'slam') {
        const words = seg.scene.text.headline.split(' ');
        words.forEach((_, idx) => {
          list.push({
            frame: seg.from + seg.scene.text.startFrame + idx * 3,
            sfxId: 'heavySlam',
          });
        });
      }
      if (seg.scene.transitionOut === 'grid-orange') {
        list.push({
          frame: seg.from + Math.max(0, seg.durationInFrames - 28),
          sfxId: 'gridShatter',
        });
      }
    }
    return list;
  }, [timeline.segments]);

  const duckedVoiceVolume = useDuckingVolume(globalImpactEventsForDucking, {
    baseVolume: audioVolume,
    duckAmount,
  });

  return (
    <AbsoluteFill className="bg-black">
      {normalizedAudioSrc.length > 0 && (
        <Audio
          src={staticFile(normalizedAudioSrc)}
          volume={duckedVoiceVolume}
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
            globalSfxEnabled={globalSfxEnabled}
            globalMasterVolume={globalMasterVolume}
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
