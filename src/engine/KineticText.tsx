import React, { useMemo } from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONTS } from '../styles/fonts';
import { SFXPlayer, type SfxEvent } from './SFXPlayer';
import { engineConfig } from './config';
import { getSpringPreset, computeKickOut } from './physics';
import type { KineticWordStyle, ShadowDepth, SpringPresetName } from './types';

const SHADOW_MAP: Record<ShadowDepth, string> = {
  none: '',
  ground: 'drop-shadow-[0_4px_4px_rgba(0,0,0,0.85)]',
  mid: 'drop-shadow-[0_8px_8px_rgba(0,0,0,0.8)]',
  float: 'drop-shadow-[0_18px_18px_rgba(0,0,0,0.65)]',
  extreme: 'drop-shadow-[0_26px_24px_rgba(0,0,0,0.75)]',
};

export interface KineticTextProps {
  text: string;
  startFrame?: number;
  wordStagger?: number;
  preset?: SpringPresetName;
  variant?: 'pop' | 'slam' | 'slideUp' | 'orbitPop';
  font?: keyof typeof FONTS;
  className?: string;
  highlights?: Record<string, KineticWordStyle>;
  shadow?: ShadowDepth;
  align?: 'left' | 'center' | 'right';
  kickFrame?: number;
  kickDirection?: 1 | -1;
  floatInert?: boolean;
  wordGapClass?: string;
  enableSfx?: boolean;
  sfxVolume?: number;
}

const stripPunctuation = (word: string) =>
  word.replace(/[.,!?;:"'()]/g, '');

/**
 * Sistema de Tipografia Cinética: divide toda string em palavras isoladas (span inline-block),
 * cada uma com spring defasado, suporte a overshoot em palavras-chave e chute físico opcional.
 */
export const KineticText: React.FC<KineticTextProps> = ({
  text,
  startFrame = 0,
  wordStagger = 3,
  preset = 'elasticPop',
  variant = 'pop',
  font = 'display',
  className = 'text-6xl font-black text-white leading-tight',
  highlights = {},
  shadow = 'mid',
  align = 'center',
  kickFrame,
  kickDirection = 1,
  floatInert = false,
  wordGapClass = 'gap-x-6 gap-y-3',
  enableSfx = true,
  sfxVolume = 1,
}) => {
  const words = useMemo(() => text.split(' '), [text]);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const wordSfxEvents = useMemo<SfxEvent[]>(() => {
    if (!enableSfx) return [];
    const list: SfxEvent[] = [];
    words.forEach((word, index) => {
      const clean = stripPunctuation(word);
      const isHighlighted = Boolean(highlights[word] ?? highlights[clean]);
      const wordFrame = Math.max(0, startFrame + index * wordStagger);

      if (variant === 'slam') {
        list.push({
          id: `kt-slam-${index}-${word}`,
          frame: wordFrame,
          sfxId: 'heavySlam',
          volume: 0.8,
        });
      } else if (variant === 'pop' && isHighlighted) {
        list.push({
          id: `kt-pop-${index}-${word}`,
          frame: wordFrame,
          sfxId: 'lightPop',
          volume: 0.62,
        });
      }
    });
    return list;
  }, [words, highlights, startFrame, wordStagger, variant, enableSfx]);

  const kick =
    kickFrame !== undefined
      ? computeKickOut({ frame, kickFrame, direction: kickDirection, fps })
      : null;

  const justifyClass =
    align === 'left'
      ? 'justify-start text-left'
      : align === 'right'
        ? 'justify-end text-right'
        : 'justify-center text-center';

  const inertY = floatInert ? Math.sin(frame / 9.5) * 6 : 0;
  const inertRot = floatInert ? Math.cos(frame / 13) * 1.2 : 0;

  return (
    <>
      <SFXPlayer
        events={wordSfxEvents}
        enabled={enableSfx && engineConfig.audio.enableSfx}
        masterVolume={sfxVolume * engineConfig.audio.sfxMasterVolume}
      />
      <div
        className={`flex flex-wrap ${wordGapClass} ${justifyClass} preserve-3d ${className}`}
        style={{
          fontFamily: FONTS[font],
          transformStyle: 'preserve-3d',
          transform: kick
            ? `translate3d(${kick.x}px, ${kick.y + inertY}px, 0px) rotate(${kick.rotateZ + inertRot}deg) scale(${kick.scaleX}, ${kick.scaleY})`
            : `translate3d(0px, ${inertY}px, 0px) rotate(${inertRot}deg)`,
          opacity: kick ? kick.opacity : 1,
        }}
      >
      {words.map((word, index) => {
        const clean = stripPunctuation(word);
        const highlight = highlights[word] ?? highlights[clean];

        const wordPreset: SpringPresetName = highlight?.scaleBoost
          ? 'bouncyOvershoot'
          : preset;

        const rawSpring = spring({
          frame: frame - startFrame - index * wordStagger,
          fps,
          config: getSpringPreset(wordPreset),
        });

        const active = frame >= startFrame + index * wordStagger;
        const opacity = active ? Math.min(1, rawSpring * 1.6) : 0;

        let scale = rawSpring;
        let translateY = 0;
        let rotate = highlight?.rotateOffset ?? 0;

        if (variant === 'slam') {
          scale = active ? 2.4 - 1.4 * rawSpring : 0;
          translateY = (1 - rawSpring) * -60;
        } else if (variant === 'slideUp') {
          scale = 0.85 + 0.15 * rawSpring;
          translateY = (1 - rawSpring) * 70;
        } else if (variant === 'orbitPop') {
          scale = rawSpring;
          translateY = (1 - rawSpring) * 35;
          rotate += (1 - rawSpring) * (index % 2 === 0 ? -12 : 12);
        }

        if (highlight?.scaleBoost) {
          scale *= highlight.scaleBoost;
        }

        const wordFont = highlight?.font ? FONTS[highlight.font] : undefined;
        const displayWord = highlight?.uppercase ? word.toUpperCase() : word;
        // Margem dinâmica durante o overshoot instantâneo da mola para impedir colisão entre bounding boxes
        const overshootExcess = Math.max(0, scale - 1);
        const dynamicMarginEm =
          overshootExcess > 0.01
            ? `${(overshootExcess * 0.34).toFixed(3)}em`
            : undefined;
        const microZ = Number((index * 0.1).toFixed(2));

        return (
          <span
            key={`${word}-${index}`}
            className={`relative inline-block ${SHADOW_MAP[shadow]}`}
            style={{
              fontFamily: wordFont,
              color: highlight?.color,
              opacity,
              zIndex: index + 1,
              marginLeft: dynamicMarginEm,
              marginRight: dynamicMarginEm,
              transform: `translateY(${translateY}px) translateZ(${microZ}px) scale(${scale}) rotate(${rotate}deg)`,
              textShadow: highlight?.glow
                ? `0 0 28px ${highlight.glowColor ?? highlight.color ?? '#fde047'}`
                : undefined,
            }}
          >
            {displayWord}
          </span>
        );
      })}
      </div>
    </>
  );
};
