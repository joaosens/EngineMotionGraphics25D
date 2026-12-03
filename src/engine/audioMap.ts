import { staticFile } from 'remotion';

/**
 * Dicionário semântico de SFX da Cinematic Engine 2.5D.
 * Todos os caminhos são relativos à pasta `public/` para resolução via `staticFile()`.
 */
export const AUDIO_MAP = {
  transitions: {
    gridShatter: 'sfx/grid-shatter.wav',
    flashRiser: 'sfx/flash-riser.wav',
    cutStatic: 'sfx/cut-static.wav',
  },
  physics: {
    heavySlam: 'sfx/heavy-slam.wav',
    lightPop: 'sfx/light-pop.wav',
    objectBounce: 'sfx/object-bounce.wav',
  },
  ui: {
    cursorGlide: 'sfx/cursor-glide.wav',
    mouseClick: 'sfx/mouse-click.wav',
    successChime: 'sfx/success-chime.wav',
    processingHum: 'sfx/processing-hum.wav',
  },
  modules: {
    matrixRainLoop: 'sfx/matrix-rain-loop.wav',
    terminalTyping: 'sfx/terminal-typing.wav',
    nodePulse: 'sfx/node-pulse.wav',
  },
} as const;

export const SFX_REGISTRY = {
  ...AUDIO_MAP.transitions,
  ...AUDIO_MAP.physics,
  ...AUDIO_MAP.ui,
  ...AUDIO_MAP.modules,
} as const;

export type SfxId = keyof typeof SFX_REGISTRY;

export const ALL_SFX_IDS = Object.keys(SFX_REGISTRY) as [SfxId, ...SfxId[]];

/**
 * SFXs de impacto forte que acionam o Ducking / Sidechain automático sobre a narração principal.
 */
export const IMPACT_SFX_IDS: ReadonlySet<SfxId> = new Set<SfxId>([
  'heavySlam',
  'gridShatter',
]);

export const SFX_DEFAULT_VOLUMES: Record<SfxId, number> = {
  gridShatter: 0.78,
  flashRiser: 0.65,
  cutStatic: 0.45,
  heavySlam: 0.85,
  lightPop: 0.55,
  objectBounce: 0.52,
  cursorGlide: 0.32,
  mouseClick: 0.68,
  successChime: 0.62,
  processingHum: 0.28,
  matrixRainLoop: 0.24,
  terminalTyping: 0.36,
  nodePulse: 0.5,
};

export const SFX_DEFAULT_DURATIONS_FRAMES: Record<SfxId, number> = {
  gridShatter: 28,
  flashRiser: 16,
  cutStatic: 6,
  heavySlam: 22,
  lightPop: 8,
  objectBounce: 10,
  cursorGlide: 14,
  mouseClick: 5,
  successChime: 20,
  processingHum: 36,
  matrixRainLoop: 45,
  terminalTyping: 27,
  nodePulse: 9,
};

export const resolveSfxSrc = (sfxId: SfxId): string => {
  return staticFile(SFX_REGISTRY[sfxId]);
};
