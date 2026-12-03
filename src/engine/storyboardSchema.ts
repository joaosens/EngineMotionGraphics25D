import { z } from 'zod';

export const cameraPoseSchema = z.object({
  cameraX: z.number().default(0),
  cameraY: z.number().default(0),
  cameraZ: z.number().default(0),
  tiltX: z.number().default(0),
  tiltY: z.number().default(0),
  zoom: z.number().positive().default(1),
});

export const uiComponentTypeSchema = z.enum([
  'ExplorerFolders',
  'VSCodeDracula',
  'TerminalWindow',
  'BrowserWindow',
  'AppleMonitor',
  'None',
]);

export const kineticHighlightSchema = z.object({
  color: z.string().optional(),
  scaleBoost: z.number().positive().optional(),
  font: z.enum(['display', 'impact', 'mono', 'code', 'pixel', 'ui']).optional(),
  glow: z.boolean().optional(),
  glowColor: z.string().optional(),
});

export const storyboardSceneSchema = z.object({
  id: z.string(),
  name: z.string(),
  durationInSeconds: z.number().positive(),
  backdrop: z.object({
    theme: z.enum(['dracula', 'cyber', 'obsidian']).default('dracula'),
    showDarkGradient: z.boolean().default(true),
    showSciFiGrid: z.boolean().default(true),
    showAsciiPattern: z.boolean().default(true),
    zDepth: z.number().default(-780),
  }),
  camera: z.object({
    from: cameraPoseSchema,
    to: cameraPoseSchema,
  }),
  text: z.object({
    badge: z.string().optional(),
    headline: z.string(),
    startFrame: z.number().int().nonnegative().default(6),
    variant: z.enum(['pop', 'slam', 'slideUp', 'orbitPop']).default('pop'),
    font: z.enum(['display', 'impact', 'mono']).default('display'),
    position: z.enum(['top', 'center', 'bottom']).default('top'),
    highlights: z.record(z.string(), kineticHighlightSchema).optional(),
  }),
  ui: z.object({
    component: uiComponentTypeSchema,
    placement: z
      .object({
        x: z.number().default(0),
        y: z.number().default(460),
        z: z.number().default(60),
        rotateX: z.number().default(0),
        rotateY: z.number().default(0),
        rotateZ: z.number().default(0),
        scale: z.number().positive().default(1),
      })
      .default({
        x: 0,
        y: 460,
        z: 60,
        rotateX: 0,
        rotateY: 0,
        rotateZ: 0,
        scale: 1,
      }),
    states: z
      .object({
        isFocused: z.boolean().optional(),
        isLoading: z.boolean().optional(),
        loadingStartFrame: z.number().int().nonnegative().optional(),
        isClicking: z.boolean().optional(),
        clickStartFrame: z.number().int().nonnegative().optional(),
        clickDuration: z.number().int().positive().optional(),
        clickTarget: z.string().optional(),
        cursorState: z
          .enum(['default', 'pointer', 'loading', 'clicking', 'text'])
          .optional(),
        cursorStart: z.object({ x: z.number(), y: z.number() }).optional(),
        cursorEnd: z.object({ x: z.number(), y: z.number() }).optional(),
        title: z.string().optional(),
        url: z.string().optional(),
        activeFile: z.string().optional(),
        activeCommand: z.string().optional(),
        selectedId: z.string().optional(),
        hoveredId: z.string().optional(),
        ctaLabel: z.string().optional(),
        screenText: z.string().optional(),
      })
      .optional(),
  }),
  transitionOut: z
    .enum(['none', 'grid-orange', 'flash-white', 'cut'])
    .default('none'),
});

export const storyboardConfigSchema = z.object({
  title: z.string(),
  fps: z.number().int().positive().default(30),
  width: z.number().int().positive().default(1080),
  height: z.number().int().positive().default(1920),
  perspective: z.number().positive().default(1000),
  scenes: z.array(storyboardSceneSchema).min(1),
});

export type StoryboardScene = z.infer<typeof storyboardSceneSchema>;
export type StoryboardConfig = z.infer<typeof storyboardConfigSchema>;

export interface StoryboardTimelineSegment {
  scene: StoryboardScene;
  from: number;
  durationInFrames: number;
  end: number;
}

export const computeStoryboardTimeline = (config: StoryboardConfig) => {
  let cursor = 0;
  const segments: StoryboardTimelineSegment[] = config.scenes.map((scene) => {
    const durationInFrames = Math.max(
      1,
      Math.round(scene.durationInSeconds * config.fps)
    );
    const from = cursor;
    const end = from + durationInFrames;
    cursor = end;
    return { scene, from, durationInFrames, end };
  });

  return {
    totalFrames: cursor,
    segments,
  };
};
