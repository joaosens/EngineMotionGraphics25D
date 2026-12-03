import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DarkBookshelfBg } from '../assets/Environments';
import { PixelAvatar } from '../assets/PixelAvatar';
import { Camera25D, ParallaxLayer } from '../engine/Camera25D';
import { SpatialLayer } from '../engine/SpatialLayer';
import { VignetteOverlay } from '../engine/VignetteOverlay';
import { getSpringPreset, useInertFloat } from '../engine/physics';
import { engineConfig, hexToRgba } from '../engine/config';
import { FONTS } from '../styles/fonts';

interface CommentItem {
  user: string;
  avatarBg: string;
  text: string;
  likes: string;
  time: string;
  enterOffset: number;
}

const COMMENTS: CommentItem[] = [
  {
    user: engineConfig.branding.handle,
    avatarBg: engineConfig.colors.accent,
    text: `${engineConfig.branding.ctaKeyword} 🔥 manda o arquivo agora!`,
    likes: '482',
    time: '2m',
    enterOffset: 16,
  },
  {
    user: '@ana.design',
    avatarBg: '#a855f7',
    text: 'Essa engine 2.5D ficou absurda demais',
    likes: '219',
    time: '1m',
    enterOffset: 24,
  },
  {
    user: '@dev_creator',
    avatarBg: engineConfig.colors.diffAdd,
    text: `${engineConfig.branding.ctaKeyword} — quero testar com o ${engineConfig.branding.directorName}!`,
    likes: '164',
    time: 'agora',
    enterOffset: 32,
  },
];

/**
 * Ato 9 (00:50 - 00:54 | Frames 1500-1620): Call to Action Simulada.
 * Caixa de comentários Instagram/TikTok desliza de baixo para cima sobre fundo
 * desfocado e escurecido, e a notificação final "SKILL.md - 50 KB" salta na tela.
 */
export const Act09_SocialCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sheetSlide = spring({
    frame: frame - 4,
    fps,
    config: getSpringPreset('snappy'),
  });
  const sheetY = interpolate(sheetSlide, [0, 1], [1150, 0]);

  const badgePop = spring({
    frame: frame - 42,
    fps,
    config: getSpringPreset('bouncyOvershoot'),
  });

  const badgeFloat = useInertFloat({
    amplitudeY: 8,
    amplitudeX: 3,
    amplitudeRotate: 1.5,
  });

  return (
    <div className="relative w-full h-full overflow-hidden bg-zinc-950">
      <Camera25D
        keyframes={[
          { frame: 0, zoom: 1.05, x: 0, y: 12 },
          { frame: 120, zoom: 1.0, x: 0, y: 0 },
        ]}
      >
        {/* Fundo desfocado e escurecido */}
        <ParallaxLayer depth={0.3} zOffset={-120}>
          <div className="w-full h-full scale-105 blur-[10px]">
            <DarkBookshelfBg />
          </div>
          <div className="absolute inset-0 bg-black/68" />
        </ParallaxLayer>

        {/* Notificação Final Hero: SKILL.md - 50 KB */}
        <ParallaxLayer depth={1.15} zOffset={130}>
          <div
            className="absolute top-[195px] left-1/2"
            style={{
              opacity: frame >= 42 ? Math.min(1, badgePop * 1.6) : 0,
              transform: `translate(-50%, 0px) translate3d(${badgeFloat.x}px, ${badgeFloat.y}px, 0px) scale(${badgePop}) rotate(${badgeFloat.rotate}deg)`,
            }}
          >
            <SpatialLayer shadow="extreme">
              <div
                className="w-[880px] rounded-[34px] p-7 bg-gradient-to-r from-zinc-900 via-zinc-950 to-zinc-900 border-[3px] flex items-center justify-between gap-6"
                style={{
                  borderColor: engineConfig.colors.alert,
                  boxShadow: `0 0 65px ${hexToRgba(engineConfig.colors.alert, 0.45)}`,
                }}
              >
                <div className="flex items-center gap-6">
                  <div
                    className="w-24 h-24 rounded-2xl border flex items-center justify-center"
                    style={{
                      backgroundColor: hexToRgba(engineConfig.colors.alert, 0.15),
                      borderColor: hexToRgba(engineConfig.colors.alert, 0.5),
                    }}
                  >
                    <PixelAvatar size={74} mood="excited" shadowClass="" />
                  </div>
                  <div className="flex flex-col">
                    <span
                      className="text-sm uppercase tracking-[0.26em] font-bold"
                      style={{
                        fontFamily: FONTS.mono,
                        color: engineConfig.colors.alert,
                      }}
                    >
                      ARQUIVO PRONTO · {engineConfig.branding.brandName}
                    </span>
                    <span
                      className="text-[48px] font-black text-white tracking-tight leading-none mt-1"
                      style={{ fontFamily: FONTS.mono }}
                    >
                      {engineConfig.branding.ctaKeyword}.md - 50 KB
                    </span>
                  </div>
                </div>

                <div
                  className="px-5 py-2.5 rounded-2xl text-zinc-950 font-black text-2xl tracking-wide"
                  style={{
                    fontFamily: FONTS.display,
                    backgroundColor: engineConfig.colors.diffAdd,
                  }}
                >
                  ENVIADO
                </div>
              </div>
            </SpatialLayer>
          </div>
        </ParallaxLayer>

        {/* Caixa de Comentários Instagram / TikTok deslizando de baixo para cima */}
        <ParallaxLayer depth={1.0} zOffset={60}>
          <div
            className="absolute left-8 right-8 bottom-10 rounded-[40px] bg-zinc-900/95 border border-white/15 p-8 drop-shadow-[0_30px_35px_rgba(0,0,0,0.85)] flex flex-col gap-6"
            style={{
              fontFamily: FONTS.ui,
              transform: `translateY(${sheetY}px)`,
            }}
          >
            {/* Alça superior do drawer social */}
            <div className="mx-auto w-20 h-2 rounded-full bg-zinc-600" />

            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="text-3xl font-bold text-white">Comentários</span>
              <span className="text-xl text-zinc-400 font-medium">1.482</span>
            </div>

            {/* Lista de comentários */}
            <div className="flex flex-col gap-5">
              {COMMENTS.map((c) => {
                const cPop = spring({
                  frame: frame - c.enterOffset,
                  fps,
                  config: getSpringPreset('elasticPop'),
                });
                const cY = interpolate(cPop, [0, 1], [40, 0]);

                return (
                  <div
                    key={c.user}
                    className="flex items-start justify-between gap-4 bg-white/[0.04] rounded-2xl p-4 border border-white/5"
                    style={{
                      opacity: frame >= c.enterOffset ? Math.min(1, cPop * 1.6) : 0,
                      transform: `translateY(${cY}px)`,
                    }}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className="w-14 h-14 rounded-full flex items-center justify-center text-zinc-950 font-black text-xl shrink-0"
                        style={{ backgroundColor: c.avatarBg }}
                      >
                        {c.user[1].toUpperCase()}
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-3">
                          <span className="text-xl font-bold text-zinc-200">
                            {c.user}
                          </span>
                          <span className="text-base text-zinc-500">{c.time}</span>
                        </div>
                        <p className="text-2xl text-white font-medium leading-snug">
                          {c.text}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-center text-zinc-400 pt-1">
                      <svg
                        width="28"
                        height="28"
                        viewBox="0 0 24 24"
                        fill="#f43f5e"
                      >
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                      </svg>
                      <span className="text-sm font-semibold mt-0.5">{c.likes}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Campo simulado de input */}
            <div className="mt-2 rounded-full bg-zinc-800 border border-white/10 px-6 py-4 flex items-center justify-between">
              <span className="text-2xl text-zinc-400">
                Comente{' '}
                <strong style={{ color: engineConfig.colors.alert }}>
                  &ldquo;{engineConfig.branding.ctaKeyword}&rdquo;
                </strong>{' '}
                para receber ({engineConfig.branding.handle})...
              </span>
              <div
                className="px-5 py-2 rounded-full text-zinc-950 font-bold text-xl"
                style={{ backgroundColor: engineConfig.colors.alert }}
              >
                Enviar
              </div>
            </div>
          </div>
        </ParallaxLayer>
      </Camera25D>

      <VignetteOverlay intensity={0.5} />
    </div>
  );
};
