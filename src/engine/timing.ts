export const VIDEO_CONFIG = {
  width: 1080,
  height: 1920,
  fps: 30,
  durationInFrames: 1620, // 54 seconds
} as const;

export const ACTS = {
  ACT_01: { start: 0, duration: 60, end: 60, label: '00:00 - Gancho & Estilhaço' },
  ACT_02: { start: 60, duration: 120, end: 180, label: '00:02 - Vazio Laranja & Órbita' },
  ACT_03: { start: 180, duration: 120, end: 300, label: '00:06 - Quebra de Padrão & Física' },
  ACT_04: { start: 300, duration: 120, end: 420, label: '00:10 - Palco em Foco (Mizak)' },
  ACT_05: { start: 420, duration: 240, end: 660, label: '00:14 - Masterpiece Isométrica' },
  ACT_06: { start: 660, duration: 180, end: 840, label: '00:22 - Espaço Sideral' },
  ACT_07: { start: 840, duration: 420, end: 1260, label: '00:28 - Chute & Matrix Cyberpunk' },
  ACT_08: { start: 1260, duration: 240, end: 1500, label: '00:42 - Sistema de Nós & Rotas' },
  ACT_09: { start: 1500, duration: 120, end: 1620, label: '00:50 - CTA Social & SKILL.md' },
} as const;

export type ActKey = keyof typeof ACTS;
