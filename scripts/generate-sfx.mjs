import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 44100;

// PRNG determinístico (Mulberry32) para texturas sonoras reproduzíveis
function createRng(seed) {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function encodeWavMono16(samples) {
  const numSamples = samples.length;
  const dataBytes = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataBytes);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataBytes, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataBytes, 40);

  let peak = 0;
  for (let i = 0; i < numSamples; i++) {
    const abs = Math.abs(samples[i]);
    if (abs > peak) peak = abs;
  }
  const norm = peak > 0.84 ? 0.84 / peak : 1;

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i] * norm));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  return buffer;
}

function synth(durationSec, fn) {
  const count = Math.floor(durationSec * SAMPLE_RATE);
  const out = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const t = i / SAMPLE_RATE;
    out[i] = fn(t, durationSec, i);
  }
  // Fade-out suave de 6ms para evitar clicks nas bordas
  const fadeSamples = Math.min(count, Math.floor(SAMPLE_RATE * 0.006));
  for (let i = 0; i < fadeSamples; i++) {
    out[count - 1 - i] *= i / fadeSamples;
  }
  return encodeWavMono16(out);
}

const rng = createRng(20261203);

const SFX_GENERATORS = {
  // Transitions
  'grid-shatter.wav': () => {
    let phase = 0;
    return synth(0.75, (t, dur) => {
      const freq = 260 * Math.exp(-t * 4.5) + 48;
      phase += (2 * Math.PI * freq) / SAMPLE_RATE;
      const crackle = t < 0.35 ? (rng() * 2 - 1) * Math.exp(-t * 9) * 0.55 : 0;
      const clickGrid = Math.sin(t * 2 * Math.PI * 28) > 0.86 ? (rng() * 2 - 1) * Math.exp(-t * 4) * 0.35 : 0;
      const sub = Math.sin(phase) * Math.exp(-t * 3.8) * 0.75;
      return (sub + crackle + clickGrid) * (1 - t / dur);
    });
  },
  'flash-riser.wav': () => {
    let phase = 0;
    return synth(0.45, (t, dur) => {
      const progress = t / dur;
      const freq = 140 + progress * progress * 1650;
      phase += (2 * Math.PI * freq) / SAMPLE_RATE;
      const env = Math.pow(progress, 1.5);
      const air = (rng() * 2 - 1) * 0.28 * env;
      return Math.sin(phase) * 0.65 * env + air;
    });
  },
  'cut-static.wav': () =>
    synth(0.11, (t) => {
      const env = Math.exp(-t * 38);
      const burst = (rng() * 2 - 1) * 0.7;
      const snap = Math.sin(2 * Math.PI * 1450 * t) * 0.35;
      return (burst + snap) * env;
    }),

  // Physics
  'heavy-slam.wav': () => {
    let phase = 0;
    return synth(0.62, (t) => {
      const freq = 145 * Math.exp(-t * 14) + 38;
      phase += (2 * Math.PI * freq) / SAMPLE_RATE;
      const transient = (rng() * 2 - 1) * Math.exp(-t * 60) * 0.55;
      const punch = Math.sin(2 * Math.PI * 220 * t) * Math.exp(-t * 28) * 0.4;
      const sub = Math.sin(phase) * Math.exp(-t * 4.5) * 0.85;
      return sub + punch + transient;
    });
  },
  'light-pop.wav': () => {
    let phase = 0;
    return synth(0.14, (t) => {
      const freq = 420 + 520 * Math.exp(-t * 42);
      phase += (2 * Math.PI * freq) / SAMPLE_RATE;
      const thock = Math.sin(phase) * Math.exp(-t * 30);
      const air = (rng() * 2 - 1) * Math.exp(-t * 55) * 0.22;
      return thock * 0.78 + air;
    });
  },
  'object-bounce.wav': () => {
    let phase = 0;
    return synth(0.24, (t) => {
      const freq = 190 + 180 * Math.exp(-t * 32);
      phase += (2 * Math.PI * freq) / SAMPLE_RATE;
      const wood = Math.sin(phase) * Math.exp(-t * 19);
      const overtone = Math.sin(phase * 2.4) * Math.exp(-t * 34) * 0.32;
      return wood * 0.75 + overtone;
    });
  },

  // UI
  'cursor-glide.wav': () =>
    synth(0.35, (t, dur) => {
      const env = Math.sin((t / dur) * Math.PI);
      const tone = Math.sin(2 * Math.PI * (340 + t * 480) * t) * 0.25;
      const air = (rng() * 2 - 1) * 0.18;
      return (tone + air) * env;
    }),
  'mouse-click.wav': () =>
    synth(0.08, (t) => {
      const click1 = Math.sin(2 * Math.PI * 1900 * t) * Math.exp(-t * 110);
      const click2 = Math.sin(2 * Math.PI * 760 * t) * Math.exp(-t * 65);
      const noise = (rng() * 2 - 1) * Math.exp(-t * 140) * 0.35;
      return click1 * 0.5 + click2 * 0.45 + noise;
    }),
  'success-chime.wav': () =>
    synth(0.55, (t) => {
      const n1 = Math.sin(2 * Math.PI * 587.33 * t) * Math.exp(-t * 7); // D5
      const n2 =
        t > 0.08
          ? Math.sin(2 * Math.PI * 880 * (t - 0.08)) * Math.exp(-(t - 0.08) * 6)
          : 0; // A5
      const n3 =
        t > 0.16
          ? Math.sin(2 * Math.PI * 1174.66 * (t - 0.16)) * Math.exp(-(t - 0.16) * 5)
          : 0; // D6
      return n1 * 0.4 + n2 * 0.45 + n3 * 0.5;
    }),
  'processing-hum.wav': () =>
    synth(1.2, (t, dur) => {
      // Loop contínuo perfeito: múltiplos inteiros da duração (1.2s)
      const f1 = 110;
      const f2 = 165;
      const pulse = 0.72 + 0.28 * Math.sin(2 * Math.PI * (5 / dur) * t);
      const hum =
        Math.sin(2 * Math.PI * f1 * t) * 0.32 +
        Math.sin(2 * Math.PI * f2 * t) * 0.18;
      const dataTick =
        Math.sin(2 * Math.PI * (15 / dur) * t) > 0.92 ? (rng() * 2 - 1) * 0.08 : 0;
      return (hum + dataTick) * pulse;
    }),

  // Modules
  'matrix-rain-loop.wav': () =>
    synth(1.5, (t, dur) => {
      const pad =
        Math.sin(2 * Math.PI * 80 * t) * 0.28 +
        Math.sin(2 * Math.PI * 120 * t) * 0.16;
      const shimmer =
        Math.sin(2 * Math.PI * 640 * t) *
        Math.max(0, Math.sin(2 * Math.PI * (8 / dur) * t)) *
        0.12;
      const rain = (rng() * 2 - 1) * 0.07;
      return pad + shimmer + rain;
    }),
  'terminal-typing.wav': () =>
    synth(0.9, (t) => {
      const step = Math.floor(t * 11);
      const localT = t - step / 11;
      const pitch = 720 + ((step * 173) % 440);
      const key =
        Math.sin(2 * Math.PI * pitch * localT) * Math.exp(-localT * 95) * 0.48;
      const thud = (rng() * 2 - 1) * Math.exp(-localT * 110) * 0.25;
      return key + thud;
    }),
  'node-pulse.wav': () =>
    synth(0.22, (t) => {
      const env = Math.exp(-t * 16);
      const f1 = Math.sin(2 * Math.PI * 660 * t);
      const f2 = Math.sin(2 * Math.PI * 990 * t) * 0.4;
      return (f1 + f2) * env * 0.55;
    }),
};

const outDir = path.join(process.cwd(), 'public', 'sfx');
mkdirSync(outDir, { recursive: true });

for (const [filename, makeBuffer] of Object.entries(SFX_GENERATORS)) {
  const wav = makeBuffer();
  writeFileSync(path.join(outDir, filename), wav);
}

console.log(`GENERATED_SFX_FILES: ${Object.keys(SFX_GENERATORS).length} -> ${outDir}`);
