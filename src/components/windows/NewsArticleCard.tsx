import React from 'react';
import { useCurrentFrame } from 'remotion';
import { ParallaxCursor } from '../../engine/ParallaxContainer';
import { engineConfig, hexToRgba } from '../../engine/config';
import { FONTS } from '../../styles/fonts';
import type { WindowInteractiveProps } from './types';

interface NewsArticleCardProps extends WindowInteractiveProps {
  title: string;
  source: string;
  thumbnailImage?: string;
  isPixelArt?: boolean;
  category?: string;
  publishedAt?: string;
  readTime?: string;
  summary?: string;
  accentColor?: string;
}

/**
 * Componente 2D Dark Tech / Developer Brutalism simulando matéria de portal de IA/Tech.
 * Suporta thumbnail normal ou pixel art (image-rendering: crisp-edges) e estados interativos.
 */
export const NewsArticleCard: React.FC<NewsArticleCardProps> = ({
  title,
  source,
  thumbnailImage,
  isPixelArt = true,
  category = 'AI & VIBECODING',
  publishedAt = 'AGORA · WIRE',
  readTime = '3 MIN READ',
  summary = 'Arquiteturas determinísticas e agentes autônomos redefinem pipelines de vídeo e UI em tempo real.',
  accentColor = engineConfig.colors.accent,
  isFocused = true,
  isLoading = false,
  isClicking = false,
  clickTarget,
  cursorState,
  cursorPosition,
  width = 800,
  height = 560,
  className = '',
}) => {
  const frame = useCurrentFrame();
  const pulseAlpha = 0.65 + Math.sin(frame / 10) * 0.35;
  const ctaPressed = isClicking && (clickTarget === 'article' || clickTarget === 'cta');
  const progressPct = isLoading ? 35 + ((frame * 4) % 60) : 0;

  const alertColor = engineConfig.colors.alert;
  const windowBgRgba = hexToRgba(engineConfig.colors.windowBg, 0.96);

  return (
    <article
      className={`relative rounded-2xl overflow-hidden border flex flex-col select-none ${
        isFocused ? '' : 'opacity-90'
      } ${className}`}
      style={{
        width,
        height,
        fontFamily: FONTS.ui,
        backgroundColor: windowBgRgba,
        borderColor: isFocused
          ? hexToRgba(accentColor, 0.55)
          : 'rgba(255,255,255,0.15)',
        boxShadow: isFocused
          ? `0 28px 70px rgba(0,0,0,0.9), 0 0 36px ${hexToRgba(accentColor, 0.16)}`
          : '0 18px 42px rgba(0,0,0,0.75)',
      }}
    >
      {/* Filete superior brutalista */}
      <div
        className="h-1.5 w-full shrink-0"
        style={{
          background: `linear-gradient(90deg, ${accentColor} 0%, ${alertColor} 65%, transparent 100%)`,
        }}
      />

      {/* Header do Portal */}
      <div className="px-6 py-3.5 bg-[#0b0e16] border-b border-white/10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{
              backgroundColor: accentColor,
              opacity: pulseAlpha,
              boxShadow: `0 0 10px ${accentColor}`,
            }}
          />
          <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-white">
            {source}
          </span>
          <span
            className="px-2 py-0.5 rounded border text-[10px] font-bold uppercase tracking-widest"
            style={{
              backgroundColor: hexToRgba(alertColor, 0.15),
              borderColor: hexToRgba(alertColor, 0.45),
              color: alertColor,
            }}
          >
            {category}
          </span>
        </div>

        <span
          className="text-[11px] text-zinc-400 tracking-wider uppercase"
          style={{ fontFamily: FONTS.mono }}
        >
          {publishedAt}
        </span>
      </div>

      {/* Barra fina de loading */}
      {isLoading && (
        <div className="h-[2px] w-full bg-white/5 shrink-0">
          <div
            className="h-full"
            style={{ width: `${progressPct}%`, backgroundColor: accentColor }}
          />
        </div>
      )}

      {/* Thumbnail + Conteúdo */}
      <div className="flex-1 p-6 flex flex-col justify-between gap-4 overflow-hidden">
        {/* Área da Thumbnail */}
        <div className="relative w-full h-56 rounded-xl overflow-hidden border border-white/15 bg-[#04060a]">
          {thumbnailImage ? (
            <img
              src={thumbnailImage}
              alt={title}
              className={`w-full h-full object-cover ${
                isPixelArt ? 'rendering-pixelated' : ''
              }`}
              style={{
                imageRendering: isPixelArt ? 'crisp-edges' : 'auto',
              }}
            />
          ) : (
            /* Thumbnail pixel-grid crisp-edges integrada para operação 100% offline */
            <svg
              viewBox="0 0 64 28"
              preserveAspectRatio="xMidYMid slice"
              shapeRendering="crispEdges"
              className="w-full h-full rendering-pixelated"
              style={{ imageRendering: 'crisp-edges' }}
            >
              <rect width="64" height="28" fill="#05080f" />
              {/* Grade pixelada */}
              {Array.from({ length: 16 }).map((_, gx) => (
                <rect
                  key={`gx-${gx}`}
                  x={gx * 4}
                  y="0"
                  width="1"
                  height="28"
                  fill="#0f172a"
                />
              ))}
              {Array.from({ length: 7 }).map((_, gy) => (
                <rect
                  key={`gy-${gy}`}
                  x="0"
                  y={gy * 4}
                  width="64"
                  height="1"
                  fill="#0f172a"
                />
              ))}
              {/* Núcleo Neural Pixel Art em Ciano Tech & Âmbar */}
              <rect x="24" y="6" width="16" height="16" fill="#0d1b2a" />
              <rect x="25" y="7" width="14" height="14" fill="#111827" />
              <rect x="27" y="9" width="10" height="10" fill={accentColor} />
              <rect x="29" y="11" width="6" height="6" fill="#05080f" />
              <rect x="31" y="13" width="2" height="2" fill={alertColor} />
              {/* Conexões pixeladas */}
              <rect x="12" y="13" width="12" height="2" fill={accentColor} />
              <rect x="40" y="13" width="12" height="2" fill={alertColor} />
              <rect x="10" y="11" width="4" height="6" fill={alertColor} />
              <rect x="50" y="11" width="4" height="6" fill={accentColor} />
            </svg>
          )}

          {/* Overlay sutil + tag técnica */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#07090f] via-transparent to-transparent" />
          <div
            className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-black/80 border text-[11px] font-bold tracking-widest uppercase"
            style={{
              fontFamily: FONTS.mono,
              borderColor: hexToRgba(accentColor, 0.5),
              color: accentColor,
            }}
          >
            BREAKING · AI_ENGINE
          </div>
        </div>

        {/* Manchete & Resumo */}
        <div className="flex flex-col gap-2">
          <h2 className="text-[28px] font-extrabold text-white leading-[1.15] tracking-tight">
            {title}
          </h2>
          <p className="text-[15px] text-zinc-400 leading-snug line-clamp-2">
            {summary}
          </p>
        </div>

        {/* Rodapé + CTA */}
        <div className="pt-3 border-t border-white/10 flex items-center justify-between">
          <span
            className="text-xs text-zinc-400 uppercase tracking-widest"
            style={{ fontFamily: FONTS.mono }}
          >
            {readTime} · {engineConfig.branding.brandName}
          </span>

          <div
            className={`px-4 py-2 rounded-lg text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 border ${
              ctaPressed ? 'scale-95' : ''
            }`}
            style={
              ctaPressed
                ? {
                    backgroundColor: alertColor,
                    color: '#09090b',
                    borderColor: alertColor,
                    boxShadow: `0 0 24px ${hexToRgba(alertColor, 0.7)}`,
                  }
                : {
                    backgroundColor: hexToRgba(accentColor, 0.15),
                    color: accentColor,
                    borderColor: hexToRgba(accentColor, 0.5),
                  }
            }
          >
            <span>Ler análise</span>
            <span>→</span>
          </div>
        </div>
      </div>

      {cursorPosition && (
        <ParallaxCursor
          x={cursorPosition.x}
          y={cursorPosition.y}
          state={cursorState ?? (isLoading ? 'loading' : isClicking ? 'clicking' : 'pointer')}
        />
      )}
    </article>
  );
};
