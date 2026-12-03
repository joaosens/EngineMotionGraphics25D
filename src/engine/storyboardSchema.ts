import { z } from 'zod';
import { ALL_SFX_IDS } from './audioMap';

export const sfxIdSchema = z.enum(ALL_SFX_IDS);

export const sfxEventSchema = z.object({
  id: z.string().optional(),
  frame: z.number().int().nonnegative(),
  sfxId: sfxIdSchema,
  volume: z.number().min(0).max(1.5).optional(),
  durationInFrames: z.number().int().positive().optional(),
  loop: z.boolean().optional(),
  playbackRate: z.number().positive().optional(),
});

export const sceneAudioConfigSchema = z.object({
  sfxEnabled: z.boolean().default(true),
  volumeScale: z.number().min(0).max(2).default(1),
  overrides: z
    .object({
      clickSfx: sfxIdSchema.optional(),
      loadingSfx: sfxIdSchema.optional(),
      typingSfx: sfxIdSchema.optional(),
      transitionOutSfx: sfxIdSchema.optional(),
    })
    .optional(),
  extraEvents: z.array(sfxEventSchema).optional(),
});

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
  'NewsArticleCard',
  'PromptInterface',
  'CodeDiffWindow',
  'None',
]);

export const kineticHighlightSchema = z.object({
  color: z.string().optional(),
  scaleBoost: z.number().positive().optional(),
  font: z.enum(['display', 'impact', 'mono', 'code', 'pixel', 'ui']).optional(),
  glow: z.boolean().optional(),
  glowColor: z.string().optional(),
});

/**
 * Distanciamento mínimo obrigatório (em px) no eixo Z entre ui.placement.z e text.z
 * (e entre backdrop.zDepth e ui.placement.z) quando coexistem no mesmo frame.
 * Impede corte transversal (clipping 3D) durante rotações tiltX / tiltY da câmera.
 */
export const MIN_UI_TEXT_Z_GAP = 40;

export const storyboardSceneSchema = z
  .object({
  id: z.string(),
  name: z.string(),
  durationInSeconds: z.number().positive(),
  backdrop: z.object({
    theme: z
      .enum(['dracula', 'cyber', 'obsidian', 'dark-tech'])
      .default('dark-tech'),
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
    /** Plano Z da tipografia; deve manter >= MIN_UI_TEXT_Z_GAP (40px) de distância do plano ui.placement.z */
    z: z.number().default(140),
    highlights: z.record(z.string(), kineticHighlightSchema).optional(),
  }),
  ui: z.object({
    /** Identificador preferencial do componente 2D no cérebro JSON */
    type: uiComponentTypeSchema.optional(),
    /** Alias retrocompatível para `ui.type` */
    component: uiComponentTypeSchema.optional(),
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
        source: z.string().optional(),
        thumbnailImage: z.string().optional(),
        isPixelArt: z.boolean().optional(),
        category: z.string().optional(),
        publishedAt: z.string().optional(),
        summary: z.string().optional(),
        promptText: z.string().optional(),
        modelLabel: z.string().optional(),
        assistantReply: z.string().optional(),
        filePath: z.string().optional(),
        addedLines: z.array(z.string()).optional(),
        removedLines: z.array(z.string()).optional(),
        contextLines: z.array(z.string()).optional(),
      })
      .optional(),
  }),
  transitionOut: z
    .enum(['none', 'grid-orange', 'flash-white', 'cut'])
    .default('none'),
  audio: sceneAudioConfigSchema.optional(),
})
  .superRefine((scene, ctx) => {
    const resolvedUiType = scene.ui.type ?? scene.ui.component;
    if (!resolvedUiType) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['ui', 'type'],
        message: `Cena "${scene.id}" deve definir ui.type (ou ui.component).`,
      });
      return;
    }

    // Regra de profundidade: garante separação mínima entre UI e texto para evitar Z-fighting / clipping transversal
    if (resolvedUiType !== 'None' && scene.text.headline.trim().length > 0) {
      const zGap = Math.abs(scene.text.z - scene.ui.placement.z);
      if (zGap < MIN_UI_TEXT_Z_GAP) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['text', 'z'],
          message: `Colisão de profundidade na cena "${scene.id}": |text.z (${scene.text.z}) - ui.placement.z (${scene.ui.placement.z})| = ${zGap}px é menor que o mínimo obrigatório de ${MIN_UI_TEXT_Z_GAP}px.`,
        });
      }
    }

    if (resolvedUiType !== 'None') {
      const backdropGap = scene.ui.placement.z - scene.backdrop.zDepth;
      if (backdropGap < MIN_UI_TEXT_Z_GAP) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['ui', 'placement', 'z'],
          message: `UI muito próxima do fundo na cena "${scene.id}": gap atual ${backdropGap}px < ${MIN_UI_TEXT_Z_GAP}px.`,
        });
      }
    }
  });

export const storyboardAudioSchema = z.object({
  src: z.string().optional(),
  volume: z.number().min(0).max(2).default(1),
  startFromFrame: z.number().int().nonnegative().default(0),
  durationInSeconds: z.number().positive().optional(),
  enableSfx: z.boolean().optional(),
  masterVolume: z.number().min(0).max(2).optional(),
  duckAmount: z.number().min(0).max(0.85).default(0.42),
});

export const storyboardConfigSchema = z.object({
  title: z.string(),
  fps: z.number().int().positive().default(30),
  width: z.number().int().positive().default(1080),
  height: z.number().int().positive().default(1920),
  perspective: z.number().positive().default(1000),
  audio: storyboardAudioSchema.optional(),
  scenes: z.array(storyboardSceneSchema).min(1),
});

export type StoryboardScene = z.infer<typeof storyboardSceneSchema>;
export type StoryboardConfig = z.infer<typeof storyboardConfigSchema>;

export const resolveUiType = (ui: StoryboardScene['ui']) =>
  ui.type ?? ui.component ?? 'None';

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

  if (config.audio?.durationInSeconds && segments.length > 0) {
    const minAudioFrames = Math.ceil(config.audio.durationInSeconds * config.fps);
    if (minAudioFrames > cursor) {
      const extraFrames = minAudioFrames - cursor;
      const last = segments[segments.length - 1];
      last.durationInFrames += extraFrames;
      last.end += extraFrames;
      cursor = minAudioFrames;
    }
  }

  return {
    totalFrames: cursor,
    segments,
  };
};
