import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { ACTS, VIDEO_CONFIG } from '../engine/timing';
import { Act01_HookAndShatter } from '../scenes/Act01_HookAndShatter';
import { Act02_OrangeVoid } from '../scenes/Act02_OrangeVoid';
import { Act03_PatternBreakPhysics } from '../scenes/Act03_PatternBreakPhysics';
import { Act04_DirectorFocus } from '../scenes/Act04_DirectorFocus';
import { Act05_IsometricMasterpiece } from '../scenes/Act05_IsometricMasterpiece';
import { Act06_DeepSpace } from '../scenes/Act06_DeepSpace';
import { Act07_MatrixCyberpunk } from '../scenes/Act07_MatrixCyberpunk';
import { Act08_NodeWorkflow } from '../scenes/Act08_NodeWorkflow';
import { Act09_SocialCTA } from '../scenes/Act09_SocialCTA';
import { FONTS } from '../styles/fonts';

export const cinematicEngineSchema = z.object({
  showActHud: z.boolean().default(false),
});

export type CinematicEngineProps = z.infer<typeof cinematicEngineSchema>;

const ACT_ENTRIES = [
  { key: 'ACT_01' as const, Component: Act01_HookAndShatter },
  { key: 'ACT_02' as const, Component: Act02_OrangeVoid },
  { key: 'ACT_03' as const, Component: Act03_PatternBreakPhysics },
  { key: 'ACT_04' as const, Component: Act04_DirectorFocus },
  { key: 'ACT_05' as const, Component: Act05_IsometricMasterpiece },
  { key: 'ACT_06' as const, Component: Act06_DeepSpace },
  { key: 'ACT_07' as const, Component: Act07_MatrixCyberpunk },
  { key: 'ACT_08' as const, Component: Act08_NodeWorkflow },
  { key: 'ACT_09' as const, Component: Act09_SocialCTA },
];

export const CinematicEngine25D: React.FC<CinematicEngineProps> = ({
  showActHud,
}) => {
  const frame = useCurrentFrame();

  const currentAct =
    ACT_ENTRIES.find(
      ({ key }) => frame >= ACTS[key].start && frame < ACTS[key].end
    ) ?? ACT_ENTRIES[ACT_ENTRIES.length - 1];

  return (
    <AbsoluteFill className="bg-black">
      {ACT_ENTRIES.map(({ key, Component }) => {
        const timing = ACTS[key];
        return (
          <Sequence
            key={key}
            from={timing.start}
            durationInFrames={timing.duration}
            name={timing.label}
          >
            <Component />
          </Sequence>
        );
      })}

      {showActHud && (
        <div
          className="absolute top-6 left-6 z-[100] px-4 py-2 rounded-xl bg-black/75 border border-white/20 text-white text-lg flex items-center gap-4"
          style={{ fontFamily: FONTS.mono }}
        >
          <span className="text-orange-400 font-bold">
            {ACTS[currentAct.key].label}
          </span>
          <span className="text-zinc-400">
            F:{String(frame).padStart(4, '0')} |{' '}
            {(frame / VIDEO_CONFIG.fps).toFixed(2)}s
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};
