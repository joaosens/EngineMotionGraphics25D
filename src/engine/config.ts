export interface EngineConfig {
  colors: {
    accent: string;
    alert: string;
    windowBg: string;
    diffAdd: string;
    diffRemove: string;
  };
  branding: {
    handle: string;
    directorName: string;
    brandName: string;
    ctaKeyword: string;
  };
  physics: {
    springSpeed: number;
  };
  features: {
    enableHeavyParticles: boolean;
    showTelemetry: boolean;
  };
  audio: {
    src: string;
    volume: number;
    enableSfx: boolean;
    sfxMasterVolume: number;
  };
  output: {
    filename: string;
  };
}

export type EngineEnvInput = Partial<Record<string, string | undefined>>;

const DEFAULT_CONFIG: EngineConfig = {
  colors: {
    accent: '#32E6E2',
    alert: '#F5A524',
    windowBg: '#0b0e14',
    diffAdd: '#10b981',
    diffRemove: '#ef4444',
  },
  branding: {
    handle: '@meowmultiversoia',
    directorName: 'MIZAK',
    brandName: 'SENS LABS',
    ctaKeyword: 'SKILL',
  },
  physics: {
    springSpeed: 1.0,
  },
  features: {
    enableHeavyParticles: true,
    showTelemetry: false,
  },
  audio: {
    src: '',
    volume: 1.0,
    enableSfx: true,
    sfxMasterVolume: 1.0,
  },
  output: {
    filename: 'cinematic-engine-2.5d.mp4',
  },
};

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

const normalizeHex = (raw: string | undefined, fallback: string): string => {
  const trimmed = raw?.trim();
  if (!trimmed || !HEX_COLOR_RE.test(trimmed)) return fallback;
  if (trimmed.length === 4) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return trimmed;
};

const parsePositiveNumber = (
  raw: string | undefined,
  fallback: number,
  min = 0.2,
  max = 4.0
): number => {
  if (!raw) return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.min(max, Math.max(min, parsed));
};

const parseRangeNumber = (
  raw: string | undefined,
  fallback: number,
  min = 0,
  max = 2.0
): number => {
  if (!raw) return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < min) return fallback;
  return Math.min(max, parsed);
};

const parseBoolean = (raw: string | undefined, fallback: boolean): boolean => {
  if (raw === undefined) return fallback;
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'true' || normalized === '1' || normalized === 'yes') return true;
  if (normalized === 'false' || normalized === '0' || normalized === 'no') return false;
  return fallback;
};

const parseText = (raw: string | undefined, fallback: string): string => {
  const trimmed = raw?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallback;
};

const sanitizeOutputFilename = (
  raw: string | undefined,
  fallback: string
): string => {
  const trimmed = raw?.trim();
  if (!trimmed) return fallback;
  const baseName = trimmed.split(/[\\/]/).pop()?.replace(/[^a-zA-Z0-9._-]/g, '-');
  if (!baseName) return fallback;
  return baseName.toLowerCase().endsWith('.mp4') ? baseName : `${baseName}.mp4`;
};

const readStaticRuntimeEnv = (): EngineEnvInput => {
  if (typeof process === 'undefined' || !process.env) return {};
  return {
    REMOTION_APP_ACCENT_COLOR: process.env.REMOTION_APP_ACCENT_COLOR,
    REMOTION_APP_ALERT_COLOR: process.env.REMOTION_APP_ALERT_COLOR,
    REMOTION_APP_WINDOW_BG: process.env.REMOTION_APP_WINDOW_BG,
    REMOTION_APP_DIFF_ADD_COLOR: process.env.REMOTION_APP_DIFF_ADD_COLOR,
    REMOTION_APP_DIFF_REMOVE_COLOR: process.env.REMOTION_APP_DIFF_REMOVE_COLOR,
    REMOTION_APP_HANDLE: process.env.REMOTION_APP_HANDLE,
    REMOTION_APP_DIRECTOR_NAME: process.env.REMOTION_APP_DIRECTOR_NAME,
    REMOTION_APP_BRAND_NAME: process.env.REMOTION_APP_BRAND_NAME,
    REMOTION_APP_CTA_KEYWORD: process.env.REMOTION_APP_CTA_KEYWORD,
    REMOTION_APP_SPRING_SPEED: process.env.REMOTION_APP_SPRING_SPEED,
    REMOTION_APP_ENABLE_HEAVY_PARTICLES:
      process.env.REMOTION_APP_ENABLE_HEAVY_PARTICLES,
    REMOTION_APP_SHOW_TELEMETRY: process.env.REMOTION_APP_SHOW_TELEMETRY,
    REMOTION_APP_AUDIO_SRC: process.env.REMOTION_APP_AUDIO_SRC,
    REMOTION_APP_AUDIO_VOLUME: process.env.REMOTION_APP_AUDIO_VOLUME,
    REMOTION_APP_ENABLE_SFX: process.env.REMOTION_APP_ENABLE_SFX,
    REMOTION_APP_SFX_MASTER_VOLUME: process.env.REMOTION_APP_SFX_MASTER_VOLUME,
    REMOTION_APP_OUTPUT_FILENAME: process.env.REMOTION_APP_OUTPUT_FILENAME,
  };
};

/**
 * Constrói a configuração tipada da Engine 2.5D a partir de variáveis REMOTION_APP_*
 * com fallbacks seguros caso alguma variável não esteja definida.
 */
export const createEngineConfig = (envOverride?: EngineEnvInput): EngineConfig => {
  const env = envOverride ?? readStaticRuntimeEnv();
  return {
    colors: {
      accent: normalizeHex(
        env.REMOTION_APP_ACCENT_COLOR,
        DEFAULT_CONFIG.colors.accent
      ),
      alert: normalizeHex(
        env.REMOTION_APP_ALERT_COLOR,
        DEFAULT_CONFIG.colors.alert
      ),
      windowBg: normalizeHex(
        env.REMOTION_APP_WINDOW_BG,
        DEFAULT_CONFIG.colors.windowBg
      ),
      diffAdd: normalizeHex(
        env.REMOTION_APP_DIFF_ADD_COLOR,
        DEFAULT_CONFIG.colors.diffAdd
      ),
      diffRemove: normalizeHex(
        env.REMOTION_APP_DIFF_REMOVE_COLOR,
        DEFAULT_CONFIG.colors.diffRemove
      ),
    },
    branding: {
      handle: parseText(env.REMOTION_APP_HANDLE, DEFAULT_CONFIG.branding.handle),
      directorName: parseText(
        env.REMOTION_APP_DIRECTOR_NAME,
        DEFAULT_CONFIG.branding.directorName
      ),
      brandName: parseText(
        env.REMOTION_APP_BRAND_NAME,
        DEFAULT_CONFIG.branding.brandName
      ),
      ctaKeyword: parseText(
        env.REMOTION_APP_CTA_KEYWORD,
        DEFAULT_CONFIG.branding.ctaKeyword
      ),
    },
    physics: {
      springSpeed: parsePositiveNumber(
        env.REMOTION_APP_SPRING_SPEED,
        DEFAULT_CONFIG.physics.springSpeed
      ),
    },
    features: {
      enableHeavyParticles: parseBoolean(
        env.REMOTION_APP_ENABLE_HEAVY_PARTICLES,
        DEFAULT_CONFIG.features.enableHeavyParticles
      ),
      showTelemetry: parseBoolean(
        env.REMOTION_APP_SHOW_TELEMETRY,
        DEFAULT_CONFIG.features.showTelemetry
      ),
    },
    audio: {
      src: (env.REMOTION_APP_AUDIO_SRC ?? '').trim().replace(/^\/+/, ''),
      volume: parseRangeNumber(
        env.REMOTION_APP_AUDIO_VOLUME,
        DEFAULT_CONFIG.audio.volume,
        0,
        2.0
      ),
      enableSfx: parseBoolean(
        env.REMOTION_APP_ENABLE_SFX,
        DEFAULT_CONFIG.audio.enableSfx
      ),
      sfxMasterVolume: parseRangeNumber(
        env.REMOTION_APP_SFX_MASTER_VOLUME,
        DEFAULT_CONFIG.audio.sfxMasterVolume,
        0,
        2.0
      ),
    },
    output: {
      filename: sanitizeOutputFilename(
        env.REMOTION_APP_OUTPUT_FILENAME,
        DEFAULT_CONFIG.output.filename
      ),
    },
  };
};

export const engineConfig: EngineConfig = createEngineConfig();

/**
 * Converte cor HEX (#RRGGBB) para rgba(...) para injeção segura em style={{ ... }}
 * sem depender de interpolações dinâmicas no compilador JIT do Tailwind.
 */
export const hexToRgba = (hex: string, alpha = 1): string => {
  const clean = normalizeHex(hex, '#000000').slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

/**
 * Sincroniza as CSS Custom Properties globais no :root com o engineConfig atual.
 */
export const syncEngineCssVariables = (cfg: EngineConfig = engineConfig): void => {
  if (typeof document === 'undefined' || !document.documentElement) return;
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--engine-accent', cfg.colors.accent);
  rootStyle.setProperty('--engine-alert', cfg.colors.alert);
  rootStyle.setProperty('--engine-window-bg', cfg.colors.windowBg);
  rootStyle.setProperty('--engine-diff-add', cfg.colors.diffAdd);
  rootStyle.setProperty('--engine-diff-remove', cfg.colors.diffRemove);
};
