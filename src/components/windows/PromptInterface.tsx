import React from 'react';
import { useCurrentFrame } from 'remotion';
import { ParallaxCursor } from '../../engine/ParallaxContainer';
import { engineConfig, hexToRgba } from '../../engine/config';
import { FONTS } from '../../styles/fonts';
import type { WindowInteractiveProps } from './types';

interface PromptInterfaceProps extends WindowInteractiveProps {
  promptText?: string;
  typingStartFrame?: number;
  charsPerFrame?: number;
  modelLabel?: string;
  assistantReply?: string;
  replyStartFrame?: number;
  contextChips?: string[];
}

/**
 * Janela 2D simulando chat de IA estilo Claude / Cursor Composer em Dark Tech,
 * com área de input arredondada na base revelando o prompt progressivamente.
 */
export const PromptInterface: React.FC<PromptInterfaceProps> = ({
  promptText = 'Crie uma cena 2.5D com paralaxe de 1000px e tema Dark Tech Ciano/Âmbar.',
  typingStartFrame = 8,
  charsPerFrame = 1.15,
  modelLabel = 'Claude Sonnet · Cursor Composer',
  assistantReply = 'Orquestrando camadas Z, springs determinísticos e componentes React 2.5D...',
  replyStartFrame = 72,
  contextChips = ['SKILL.md', 'Camera25D.tsx', 'mock_storyboard.json'],
  isFocused = true,
  isLoading = false,
  isClicking = false,
  clickTarget,
  cursorState,
  cursorPosition,
  width = 810,
  height = 510,
  className = '',
}) => {
  const frame = useCurrentFrame();

  const typedChars = Math.max(0, Math.floor((frame - typingStartFrame) * charsPerFrame));
  const revealedPrompt = promptText.slice(0, typedChars);
  const caretOn = Math.floor(frame / 9) % 2 === 0;

  const showReply = frame >= replyStartFrame;
  const replyChars = showReply
    ? Math.max(0, Math.floor((frame - replyStartFrame) * 1.4))
    : 0;
  const revealedReply = assistantReply.slice(0, replyChars);

  const sendPressed = isClicking && (clickTarget === 'send' || clickTarget === 'cta');
  const spinDeg = (frame * 16) % 360;
  const accent = engineConfig.colors.accent;
  const alert = engineConfig.colors.alert;
  const windowBgRgba = hexToRgba(engineConfig.colors.windowBg, 0.96);

  return (
    <div
      className={`relative rounded-2xl overflow-hidden border flex flex-col select-none ${
        isFocused ? '' : 'opacity-90'
      } ${className}`}
      style={{
        width,
        height,
        fontFamily: FONTS.ui,
        backgroundColor: windowBgRgba,
        borderColor: isFocused
          ? hexToRgba(accent, 0.55)
          : 'rgba(255,255,255,0.15)',
        boxShadow: isFocused
          ? `0 28px 72px rgba(0,0,0,0.9), 0 0 38px ${hexToRgba(accent, 0.18)}`
          : '0 18px 42px rgba(0,0,0,0.75)',
      }}
    >
      {/* Header Dark Tech */}
      <div className="h-12 px-5 bg-[#0e121b] border-b border-white/10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div
            className="w-7 h-7 rounded-lg border flex items-center justify-center"
            style={{
              backgroundColor: hexToRgba(accent, 0.15),
              borderColor: hexToRgba(accent, 0.5),
            }}
          >
            <span
              className="w-2.5 h-2.5 rounded-sm"
              style={{ backgroundColor: accent }}
            />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-extrabold text-white tracking-wide">
              VIBECODING AGENT
            </span>
            <span className="text-[10px] text-zinc-400">{modelLabel}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider"
            style={{
              backgroundColor: hexToRgba(alert, 0.15),
              borderColor: hexToRgba(alert, 0.45),
              color: alert,
            }}
          >
            AUTONOMOUS
          </span>
        </div>
      </div>

      {/* Área de Conversa + Contexto */}
      <div className="flex-1 p-5 flex flex-col justify-between gap-4 overflow-hidden">
        <div className="flex flex-col gap-4">
          {/* Chips de contexto (nomes de arquivo em Fira Code) */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] text-zinc-500 uppercase tracking-wider font-semibold mr-1">
              Context:
            </span>
            {contextChips.map((chip) => (
              <span
                key={chip}
                className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/10 text-xs"
                style={{ fontFamily: FONTS.code, color: accent }}
              >
                @{chip}
              </span>
            ))}
          </div>

          {/* Bolha do Agente / Status */}
          <div className="p-4 rounded-xl bg-[#0e131e] border border-white/10 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span
                className="text-[11px] font-bold uppercase tracking-widest"
                style={{ color: accent }}
              >
                AI Director · Response
              </span>
              {isLoading && (
                <span
                  className="flex items-center gap-1.5 text-[11px] font-semibold"
                  style={{ color: alert }}
                >
                  <span
                    className="inline-block w-3 h-3 rounded-full border-2 border-t-transparent"
                    style={{
                      borderColor: `${alert} ${alert} ${alert} transparent`,
                      transform: `rotate(${spinDeg}deg)`,
                    }}
                  />
                  <span>Gerando cena 2.5D...</span>
                </span>
              )}
            </div>

            <p className="text-[15px] text-zinc-200 leading-relaxed min-h-[44px]">
              {showReply
                ? revealedReply
                : 'Aguardando instrução do prompt para compor as camadas espaciais...'}
            </p>
          </div>
        </div>

        {/* Área de Input Arredondada na Parte Inferior */}
        <div
          className="rounded-2xl bg-[#0f1420] border p-4 shadow-[inset_0_2px_12px_rgba(0,0,0,0.6)] flex items-end justify-between gap-4"
          style={{ borderColor: hexToRgba(accent, 0.45) }}
        >
          <div className="flex-1 min-h-[68px] flex flex-col justify-between">
            <span className="text-[10px] uppercase tracking-[0.22em] text-zinc-500 font-semibold mb-1">
              PROMPT INPUT
            </span>
            <div className="text-[17px] text-white font-medium leading-snug">
              {revealedPrompt}
              {caretOn && (
                <span
                  className="inline-block w-[3px] h-5 ml-1 align-middle"
                  style={{
                    backgroundColor: accent,
                    boxShadow: `0 0 8px ${accent}`,
                  }}
                />
              )}
            </div>
          </div>

          <button
            type="button"
            className={`px-4 py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wider shrink-0 flex items-center gap-2 ${
              sendPressed ? 'scale-95' : ''
            }`}
            style={{
              backgroundColor: sendPressed ? alert : accent,
              color: '#09090b',
              boxShadow: sendPressed
                ? `0 0 24px ${hexToRgba(alert, 0.75)}`
                : `0 6px 18px ${hexToRgba(accent, 0.35)}`,
            }}
          >
            <span>{isLoading ? 'Running' : 'Enviar'}</span>
            <span>↵</span>
          </button>
        </div>
      </div>

      {cursorPosition && (
        <ParallaxCursor
          x={cursorPosition.x}
          y={cursorPosition.y}
          state={cursorState ?? (isLoading ? 'loading' : isClicking ? 'clicking' : 'text')}
        />
      )}
    </div>
  );
};
