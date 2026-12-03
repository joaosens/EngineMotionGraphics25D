import React, { useCallback, useMemo } from 'react';
import { Audio, Sequence, interpolate, staticFile } from 'remotion';
import {
  IMPACT_SFX_IDS,
  SFX_DEFAULT_DURATIONS_FRAMES,
  SFX_DEFAULT_VOLUMES,
  type SfxId,
  resolveSfxSrc,
} from './audioMap';
import { engineConfig } from './config';

export interface SfxEvent {
  id?: string;
  frame: number;
  sfxId: SfxId;
  volume?: number;
  durationInFrames?: number;
  loop?: boolean;
  playbackRate?: number;
}

export interface DuckingOptions {
  baseVolume?: number;
  duckAmount?: number;
  attackFrames?: number;
  holdFrames?: number;
  releaseFrames?: number;
}

export interface NormalizedSfxEvent extends SfxEvent {
  volume: number;
  durationInFrames: number;
}

/**
 * Deduplica sons idênticos no mesmo frame, aplica micro-offset de frames
 * quando o mesmo sfxId repete em menos de `minSameSfxGap` frames,
 * e aplica soft-limiter por frame para não estourar o master.
 */
export const normalizeSfxEvents = (
  events: SfxEvent[],
  minSameSfxGap = 2
): NormalizedSfxEvent[] => {
  const valid = events
    .filter((e) => Number.isFinite(e.frame))
    .map((e) => ({
      ...e,
      frame: Math.max(0, Math.round(e.frame)),
      volume: Math.max(0, Math.min(1.5, e.volume ?? SFX_DEFAULT_VOLUMES[e.sfxId])),
      durationInFrames: Math.max(
        1,
        Math.round(e.durationInFrames ?? SFX_DEFAULT_DURATIONS_FRAMES[e.sfxId])
      ),
    }))
    .sort((a, b) => a.frame - b.frame || b.volume - a.volume);

  // 1. Deduplicar mesmo sfxId no exato mesmo frame; deslocar se < minSameSfxGap
  const lastFrameBySfx = new Map<SfxId, number>();
  const resolved: NormalizedSfxEvent[] = [];

  for (const ev of valid) {
    const prevFrame = lastFrameBySfx.get(ev.sfxId);
    if (prevFrame !== undefined) {
      if (prevFrame === ev.frame) {
        // Já existe o mesmo som neste exato frame -> mantém o mais alto (já ordenado)
        continue;
      }
      if (ev.frame - prevFrame < minSameSfxGap) {
        const shiftedFrame = prevFrame + minSameSfxGap;
        ev.frame = shiftedFrame;
        ev.volume = Number((ev.volume * 0.85).toFixed(3));
      }
    }
    lastFrameBySfx.set(ev.sfxId, ev.frame);
    resolved.push(ev);
  }

  // 2. Soft-limiter polifônico por frame (máximo equivalente de master seguro)
  const countByFrame = new Map<number, number>();
  for (const ev of resolved) {
    countByFrame.set(ev.frame, (countByFrame.get(ev.frame) ?? 0) + 1);
  }

  return resolved.map((ev) => {
    const polyphony = countByFrame.get(ev.frame) ?? 1;
    if (polyphony <= 2) return ev;
    const limiterGain = Math.min(1, 2.2 / polyphony);
    return {
      ...ev,
      volume: Number((ev.volume * limiterGain).toFixed(3)),
    };
  });
};

/**
 * Calcula o volume dinâmico da narração principal com Sidechain Ducking
 * sempre que um SFX de impacto forte (heavySlam ou gridShatter) é disparado.
 */
export const computeDuckedVoiceVolume = ({
  frame,
  events,
  baseVolume = 1,
  duckAmount = 0.42,
  attackFrames = 2,
  holdFrames = 7,
  releaseFrames = 14,
}: DuckingOptions & { frame: number; events: SfxEvent[] }): number => {
  const impactFrames = events
    .filter((e) => IMPACT_SFX_IDS.has(e.sfxId))
    .map((e) => Math.max(0, Math.round(e.frame)));

  if (impactFrames.length === 0) return baseVolume;

  let maxReduction = 0;

  for (const impactFrame of impactFrames) {
    const dt = frame - impactFrame;
    if (dt < -attackFrames || dt > holdFrames + releaseFrames) continue;

    let envelope = 0;
    if (dt < 0) {
      envelope = interpolate(dt, [-attackFrames, 0], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
    } else if (dt <= holdFrames) {
      envelope = 1;
    } else {
      envelope = interpolate(
        dt,
        [holdFrames, holdFrames + releaseFrames],
        [1, 0],
        {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }
      );
    }

    if (envelope > maxReduction) {
      maxReduction = envelope;
    }
  }

  const multiplier = Math.max(0.15, 1 - duckAmount * maxReduction);
  return Number((baseVolume * multiplier).toFixed(3));
};

/**
 * Hook que retorna um callback `(frame: number) => number` compatível com `<Audio volume={...} />`,
 * aplicando Sidechain Ducking automático sobre a narração principal (`voice.mp3`).
 */
export const useDuckingVolume = (
  events: SfxEvent[],
  options: DuckingOptions = {}
) => {
  const {
    baseVolume = 1,
    duckAmount = 0.42,
    attackFrames = 2,
    holdFrames = 7,
    releaseFrames = 14,
  } = options;

  const impactEvents = useMemo(
    () => events.filter((e) => IMPACT_SFX_IDS.has(e.sfxId)),
    [events]
  );

  return useCallback(
    (frame: number) =>
      computeDuckedVoiceVolume({
        frame,
        events: impactEvents,
        baseVolume,
        duckAmount,
        attackFrames,
        holdFrames,
        releaseFrames,
      }),
    [impactEvents, baseVolume, duckAmount, attackFrames, holdFrames, releaseFrames]
  );
};

interface SFXPlayerProps {
  events: SfxEvent[];
  masterVolume?: number;
  enabled?: boolean;
  minSameSfxGap?: number;
  voiceSrc?: string;
  voiceBaseVolume?: number;
  voiceStartFromFrame?: number;
  duckAmount?: number;
}

/**
 * Player global de SFX no Remotion com deduplicação/limiter e Sidechain Ducking opcional
 * sobre a narração principal (`voiceSrc`). Usa `<Sequence layout="none">` para não afetar CSS 3D.
 */
export const SFXPlayer: React.FC<SFXPlayerProps> = ({
  events,
  masterVolume = engineConfig.audio.sfxMasterVolume,
  enabled = engineConfig.audio.enableSfx,
  minSameSfxGap = 2,
  voiceSrc,
  voiceBaseVolume = engineConfig.audio.volume,
  voiceStartFromFrame = 0,
  duckAmount = 0.42,
}) => {
  const normalizedEvents = useMemo(
    () => (enabled ? normalizeSfxEvents(events, minSameSfxGap) : []),
    [events, enabled, minSameSfxGap]
  );

  const duckedVoiceVolume = useDuckingVolume(normalizedEvents, {
    baseVolume: voiceBaseVolume,
    duckAmount,
  });

  const cleanVoiceSrc = (voiceSrc ?? '').trim().replace(/^\/+/, '');

  return (
    <>
      {cleanVoiceSrc.length > 0 && (
        <Audio
          src={staticFile(cleanVoiceSrc)}
          volume={duckedVoiceVolume}
          startFrom={voiceStartFromFrame}
        />
      )}

      {normalizedEvents.map((ev, idx) => {
        const finalVolume = Math.max(0, Math.min(1.5, ev.volume * masterVolume));
        if (finalVolume <= 0) return null;

        return (
          <Sequence
            key={ev.id ?? `${ev.sfxId}-${ev.frame}-${idx}`}
            from={ev.frame}
            durationInFrames={ev.durationInFrames}
            layout="none"
          >
            <Audio
              src={resolveSfxSrc(ev.sfxId)}
              volume={finalVolume}
              loop={ev.loop}
              playbackRate={ev.playbackRate}
            />
          </Sequence>
        );
      })}
    </>
  );
};
