import React, { useMemo } from 'react';
import { interpolate, random, useCurrentFrame } from 'remotion';
import { engineConfig } from '../engine/config';

/**
 * Estética "Bliss" do Windows XP: céu azul vibrante, nuvens em drift,
 * colinas gramadas em camadas e mesa realista no primeiro plano.
 */
export const BlissFieldBg: React.FC = () => {
  const frame = useCurrentFrame();
  const cloudShift1 = (frame * 0.8) % 240;
  const cloudShift2 = (frame * 0.45) % 240;
  const hillBreathing = Math.sin(frame / 24) * 5;

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Céu Azul Ensolarado */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #1d6fe8 0%, #3b93f7 38%, #8fd3fe 68%, #d7f3ff 100%)',
        }}
      />

      {/* Brilho Solar */}
      <div
        className="absolute -top-24 right-12 w-96 h-96 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255,253,220,0.85) 0%, rgba(255,245,180,0.25) 45%, transparent 72%)',
        }}
      />

      {/* Nuvens em movimento lento */}
      <div
        className="absolute top-28 left-[-140px] w-[520px] h-32 rounded-full bg-white/85 blur-[18px]"
        style={{ transform: `translateX(${cloudShift1}px)` }}
      />
      <div
        className="absolute top-52 right-[-120px] w-[460px] h-28 rounded-full bg-white/80 blur-[16px]"
        style={{ transform: `translateX(${-cloudShift2}px)` }}
      />
      <div
        className="absolute top-80 left-24 w-[620px] h-36 rounded-full bg-white/60 blur-[22px]"
        style={{ transform: `translateX(${cloudShift2 * 0.7}px)` }}
      />

      {/* Colina Distante */}
      <div
        className="absolute left-[-20%] right-[-20%] top-[44%] h-[42%] rounded-t-[100%]"
        style={{
          background:
            'linear-gradient(180deg, #65c43a 0%, #439a21 48%, #286a12 100%)',
          transform: `translateY(${hillBreathing * 0.6}px) rotate(-3deg)`,
        }}
      />

      {/* Colina Principal (Bliss) */}
      <div
        className="absolute left-[-25%] right-[-15%] top-[52%] h-[45%] rounded-t-[100%]"
        style={{
          background:
            'linear-gradient(180deg, #7be244 0%, #4eb623 36%, #2c7a12 100%)',
          transform: `translateY(${hillBreathing}px) rotate(2deg)`,
          boxShadow: '0 -12px 40px rgba(34, 197, 94, 0.25)',
        }}
      />

      {/* Mesa Realista no Primeiro Plano */}
      <div
        className="absolute left-[-8%] right-[-8%] bottom-0 h-[31%] border-t-4 border-amber-200/35"
        style={{
          background:
            'linear-gradient(180deg, #8b5a2b 0%, #6d431d 32%, #472910 100%)',
          boxShadow: 'inset 0 28px 50px rgba(0,0,0,0.35), 0 -20px 50px rgba(0,0,0,0.4)',
        }}
      />
    </div>
  );
};

/**
 * Vazio Laranja: gradiente radial vibrante no centro com vinheta escura nas bordas.
 */
export const OrangeRadialVoidBg: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 54 + Math.sin(frame / 15) * 4;

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        background: `radial-gradient(circle at 50% 48%, #fb923c 0%, #ea580c ${pulse * 0.65}%, #9a3412 ${pulse}%, #270b02 95%)`,
      }}
    >
      {/* Partículas ambientais sutis */}
      {engineConfig.features.enableHeavyParticles &&
        Array.from({ length: 16 }).map((_, idx) => {
        const px = random(`ov-x-${idx}`) * 1080;
        const py = (random(`ov-y-${idx}`) * 1920 + frame * (0.6 + (idx % 3) * 0.4)) % 1920;
        const size = 4 + (idx % 4) * 3;
        return (
          <div
            key={idx}
            className="absolute rounded-full bg-amber-200/25"
            style={{ left: px, top: 1920 - py, width: size, height: size }}
          />
        );
      })}
    </div>
  );
};

/**
 * Fundo vermelho-sangue escuro com ondas de choque para o impacto do Ato 3.
 */
export const BloodRedImpactBg: React.FC<{ impactFrame?: number }> = ({
  impactFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const dt = Math.max(0, frame - impactFrame);
  const ringScale = interpolate(dt, [0, 26], [0.2, 3.8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ringOpacity = interpolate(dt, [0, 26], [0.85, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 50% 46%, #991b1b 0%, #450a0a 58%, #180202 100%)',
      }}
    >
      {/* Onda de choque concêntrica no impacto */}
      <div
        className="absolute left-1/2 top-[44%] w-80 h-80 -ml-40 -mt-40 rounded-full border-[12px] border-red-400/70 pointer-events-none"
        style={{
          transform: `scale(${ringScale})`,
          opacity: ringOpacity,
        }}
      />
    </div>
  );
};

/**
 * Fundo desfocado com bokeh de luzes amarelas + mesa de madeira no primeiro plano.
 */
export const BokehWoodBg: React.FC<{ tableTopPct?: number }> = ({
  tableTopPct = 70,
}) => {
  const frame = useCurrentFrame();

  const bokehLights = useMemo(
    () =>
      Array.from({ length: 18 }).map((_, i) => ({
        x: random(`bk-x-${i}`) * 1080,
        y: random(`bk-y-${i}`) * 1350,
        size: 70 + random(`bk-s-${i}`) * 150,
        alpha: 0.14 + random(`bk-a-${i}`) * 0.28,
        speed: 0.4 + random(`bk-sp-${i}`) * 0.6,
      })),
    []
  );

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#120b05]">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, #42270c 0%, #1c1006 60%, #090502 100%)',
        }}
      />

      {/* Bokeh de Luzes Amarelas */}
      {engineConfig.features.enableHeavyParticles &&
        bokehLights.map((b, i) => {
        const driftY = Math.sin((frame * b.speed) / 18 + i) * 18;
        const driftX = Math.cos((frame * b.speed) / 24 + i) * 14;
        return (
          <div
            key={i}
            className="absolute rounded-full pointer-events-none"
            style={{
              left: b.x + driftX,
              top: b.y + driftY,
              width: b.size,
              height: b.size,
              background: `radial-gradient(circle, rgba(253,224,71,${b.alpha}) 0%, rgba(245,158,11,${b.alpha * 0.45}) 55%, transparent 75%)`,
              filter: 'blur(14px)',
            }}
          />
        );
      })}

      {/* Tampo da Mesa de Madeira no Primeiro Plano */}
      <div
        className="absolute left-[-6%] right-[-6%] bottom-0 border-t-[6px] border-amber-300/25"
        style={{
          top: `${tableTopPct}%`,
          background:
            'linear-gradient(180deg, #7c4a21 0%, #563114 30%, #2f1807 100%)',
          boxShadow: '0 -24px 55px rgba(0,0,0,0.85), inset 0 18px 34px rgba(255,215,150,0.12)',
        }}
      />
    </div>
  );
};

/**
 * Estante de livros escura e fortemente desfocada para os Atos 4 e 6.
 */
export const DarkBookshelfBg: React.FC = () => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame / 36) * 18;

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#09080c]">
      <div
        className="absolute inset-[-40px] flex flex-col justify-between py-12 px-8"
        style={{
          filter: 'blur(22px)',
          transform: `translateX(${driftX}px) scale(1.08)`,
        }}
      >
        {[0, 1, 2, 3, 4].map((shelf) => (
          <div key={shelf} className="relative flex flex-col">
            <div className="flex items-end gap-3 h-64 px-4">
              {Array.from({ length: 14 }).map((_, b) => {
                const h = 150 + ((shelf * 7 + b * 23) % 95);
                const colors = [
                  '#3f2718',
                  '#1e293b',
                  '#7c2d12',
                  '#14532d',
                  '#4c1d95',
                  '#78350f',
                ];
                return (
                  <div
                    key={b}
                    className="flex-1 rounded-t-sm"
                    style={{
                      height: `${h}px`,
                      backgroundColor: colors[(shelf + b) % colors.length],
                    }}
                  />
                );
              })}
            </div>
            {/* Prateleira de madeira */}
            <div className="h-7 w-full bg-[#2e1b0f] border-t border-amber-500/20" />
          </div>
        ))}
      </div>

      {/* Luz quente lateral de recorte */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 28% 45%, rgba(249,115,22,0.2) 0%, rgba(9,9,11,0.72) 55%, rgba(2,6,23,0.94) 100%)',
        }}
      />
    </div>
  );
};

/**
 * Fundo Espacial / Galáxia escura com estrelas em camadas e zoom-out lento.
 */
export const DeepSpaceBg: React.FC<{ zoomOutStart?: number }> = ({
  zoomOutStart = 0,
}) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - zoomOutStart);
  const bgScale = interpolate(local, [0, 125], [1.28, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const stars = useMemo(
    () =>
      Array.from({ length: 95 }).map((_, i) => ({
        x: random(`star-x-${i}`) * 1080,
        y: random(`star-y-${i}`) * 1920,
        size: 1.5 + random(`star-sz-${i}`) * 4,
        phase: random(`star-ph-${i}`) * 30,
        tint: i % 5 === 0 ? '#bae6fd' : i % 7 === 0 ? '#fde68a' : '#ffffff',
      })),
    []
  );

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#02030a]">
      <div
        className="absolute inset-0"
        style={{
          transform: `scale(${bgScale})`,
          transformOrigin: '50% 50%',
        }}
      >
        {/* Nebulosas sutis */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 30% 30%, rgba(56,189,248,0.18) 0%, transparent 48%), radial-gradient(circle at 75% 65%, rgba(139,92,246,0.22) 0%, transparent 52%)',
          }}
        />

        {/* Estrelas determinísticas com cintilação */}
        {engineConfig.features.enableHeavyParticles &&
          stars.map((s, i) => {
          const twinkle = 0.45 + 0.55 * Math.abs(Math.sin((frame + s.phase) / 14));
          return (
            <div
              key={i}
              className="absolute rounded-full"
              style={{
                left: s.x,
                top: s.y,
                width: s.size,
                height: s.size,
                backgroundColor: s.tint,
                opacity: twinkle,
                boxShadow: s.size > 3.5 ? `0 0 10px ${s.tint}` : undefined,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

/**
 * Palco escuro desfocado com tapete circular vermelho em perspectiva para o Ato 7A.
 */
export const RedCarpetBg: React.FC = () => {
  const frame = useCurrentFrame();
  const spotlight = 0.88 + Math.sin(frame / 16) * 0.1;

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#09090b]">
      {/* Fundo desfocado quente */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(63,63,70,0.45) 0%, rgba(15,15,20,0.92) 60%, #050507 100%)',
        }}
      />

      {/* Holofote vertical */}
      <div
        className="absolute left-1/2 -translate-x-1/2 top-0 w-[680px] h-[1350px] pointer-events-none"
        style={{
          background: `linear-gradient(180deg, rgba(255,255,255,${0.14 * spotlight}) 0%, rgba(255,255,255,0.03) 65%, transparent 100%)`,
          clipPath: 'polygon(32% 0%, 68% 0%, 100% 100%, 0% 100%)',
        }}
      />

      {/* Tapete circular vermelho em perspectiva */}
      <div
        className="absolute left-1/2 bottom-28 -translate-x-1/2 flex items-center justify-center"
        style={{ perspective: '700px' }}
      >
        <div
          className="w-[820px] h-[820px] rounded-full border-[12px] border-amber-400/50"
          style={{
            transform: 'rotateX(72deg)',
            background:
              'radial-gradient(circle, #dc2626 0%, #991b1b 68%, #450a0a 100%)',
            boxShadow: '0 30px 70px rgba(0,0,0,0.9), inset 0 0 50px rgba(0,0,0,0.45)',
          }}
        />
      </div>
    </div>
  );
};
