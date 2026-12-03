import React from 'react';
import { Composition, Folder } from 'remotion';
import {
  CinematicEngine25D,
  cinematicEngineSchema,
} from './compositions/CinematicEngine25D';
import { SpatialWorkspaceShowcase } from './compositions/SpatialWorkspaceShowcase';
import {
  DEFAULT_STORYBOARD,
  StoryboardEngineRenderer,
  storyboardRendererInputSchema,
} from './compositions/StoryboardEngineRenderer';
import { computeStoryboardTimeline } from './engine/storyboardSchema';
import { engineConfig } from './engine/config';
import { ACTS, VIDEO_CONFIG } from './engine/timing';
import { Act01_HookAndShatter } from './scenes/Act01_HookAndShatter';
import { Act02_OrangeVoid } from './scenes/Act02_OrangeVoid';
import { Act03_PatternBreakPhysics } from './scenes/Act03_PatternBreakPhysics';
import { Act04_DirectorFocus } from './scenes/Act04_DirectorFocus';
import { Act05_IsometricMasterpiece } from './scenes/Act05_IsometricMasterpiece';
import { Act06_DeepSpace } from './scenes/Act06_DeepSpace';
import { Act07_MatrixCyberpunk } from './scenes/Act07_MatrixCyberpunk';
import { Act08_NodeWorkflow } from './scenes/Act08_NodeWorkflow';
import { Act09_SocialCTA } from './scenes/Act09_SocialCTA';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Master">
        <Composition
          id="CinematicEngine25D"
          component={CinematicEngine25D}
          durationInFrames={VIDEO_CONFIG.durationInFrames}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          schema={cinematicEngineSchema}
          defaultProps={{
            showActHud: false,
          }}
        />
      </Folder>

      <Folder name="Acts">
        <Composition
          id="Act01-HookAndShatter"
          component={Act01_HookAndShatter}
          durationInFrames={ACTS.ACT_01.duration}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id="Act02-OrangeVoid"
          component={Act02_OrangeVoid}
          durationInFrames={ACTS.ACT_02.duration}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id="Act03-PatternBreakPhysics"
          component={Act03_PatternBreakPhysics}
          durationInFrames={ACTS.ACT_03.duration}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id="Act04-DirectorFocus"
          component={Act04_DirectorFocus}
          durationInFrames={ACTS.ACT_04.duration}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id="Act05-IsometricMasterpiece"
          component={Act05_IsometricMasterpiece}
          durationInFrames={ACTS.ACT_05.duration}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id="Act06-DeepSpace"
          component={Act06_DeepSpace}
          durationInFrames={ACTS.ACT_06.duration}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id="Act07-MatrixCyberpunk"
          component={Act07_MatrixCyberpunk}
          durationInFrames={ACTS.ACT_07.duration}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id="Act08-NodeWorkflow"
          component={Act08_NodeWorkflow}
          durationInFrames={ACTS.ACT_08.duration}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id="Act09-SocialCTA"
          component={Act09_SocialCTA}
          durationInFrames={ACTS.ACT_09.duration}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
      </Folder>

      <Folder name="SpatialLab">
        <Composition
          id="SpatialWorkspaceShowcase"
          component={SpatialWorkspaceShowcase}
          durationInFrames={240}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
      </Folder>

      <Folder name="StoryboardBrain">
        <Composition
          id="StoryboardEngine"
          component={StoryboardEngineRenderer}
          durationInFrames={computeStoryboardTimeline(DEFAULT_STORYBOARD).totalFrames}
          fps={DEFAULT_STORYBOARD.fps}
          width={DEFAULT_STORYBOARD.width}
          height={DEFAULT_STORYBOARD.height}
          schema={storyboardRendererInputSchema}
          defaultProps={{
            storyboard: DEFAULT_STORYBOARD,
            showTelemetry: engineConfig.features.showTelemetry,
          }}
          calculateMetadata={({ props }) => {
            const timeline = computeStoryboardTimeline(props.storyboard);
            return {
              durationInFrames: timeline.totalFrames,
              fps: props.storyboard.fps,
              width: props.storyboard.width,
              height: props.storyboard.height,
            };
          }}
        />
      </Folder>
    </>
  );
};
