import React from 'react';
import { useCurrentFrame } from 'remotion';
import { IsometricBox } from '../engine/IsometricStage';
import { engineConfig } from '../engine/config';
import { FONTS } from '../styles/fonts';

export const SKILL_EDITOR_LINES = [
  { num: '01', text: '---', color: '#64748b' },
  { num: '02', text: 'name: cinematic-director', color: '#38bdf8' },
  { num: '03', text: 'fps: 30 | aspect: 9:16', color: '#a78bfa' },
  { num: '04', text: '---', color: '#64748b' },
  {
    num: '05',
    text: `# SKILL.md — ${engineConfig.branding.directorName}`,
    color: engineConfig.colors.alert,
  },
  { num: '06', text: '## 1. Camera 2.5D', color: '#facc15' },
  { num: '07', text: 'perspective: 1200px', color: '#4ade80' },
  { num: '08', text: 'springs: { damping: 12 }', color: '#4ade80' },
  { num: '09', text: '## 2. Kinetic Words', color: '#facc15' },
  { num: '10', text: 'stagger: 3 frames', color: '#38bdf8' },
  { num: '11', text: 'render: pixelated', color: '#f472b6' },
];

/**
 * Setup completo de PC em visão isométrica (mesa, teclado mecânico, mouse,
 * luminária, planta e monitor erguido com editor exibindo SKILL.md).
 */
export const IsometricPCSetup: React.FC = () => {
  const frame = useCurrentFrame();
  const cursorVisible = Math.floor(frame / 10) % 2 === 0;
  const lampPulse = 0.88 + Math.sin(frame / 18) * 0.12;

  return (
    <div className="relative w-full h-full preserve-3d">
      {/* 1. Tampo da Mesa de Madeira (Base do Setup) */}
      <IsometricBox
        x={600}
        y={600}
        z={0}
        width={920}
        depth={620}
        height={32}
        topColor="linear-gradient(135deg, #6b4423 0%, #4a2e16 55%, #3b2310 100%)"
        frontColor="#2d1a0b"
        sideColor="#221308"
        topRadius={14}
        shadow="rgba(0,0,0,0.85)"
      >
        {/* Textura sutil de madeira e brilho quente da luminária */}
        <div
          className="absolute inset-0 rounded-[14px]"
          style={{
            background: `radial-gradient(circle at 22% 28%, rgba(251,191,36,${0.28 * lampPulse}) 0%, transparent 45%)`,
          }}
        />
      </IsometricBox>

      {/* 2. Deskmat / Mousepad XL escuro */}
      <IsometricBox
        x={600}
        y={650}
        z={33}
        width={620}
        depth={270}
        height={4}
        topColor="#18181b"
        frontColor="#09090b"
        sideColor="#09090b"
        topRadius={10}
      >
        <div className="w-full h-full rounded-[10px] border border-orange-500/35" />
      </IsometricBox>

      {/* 3. Teclado Mecânico Isométrico com grade de teclas e LED laranja */}
      <IsometricBox
        x={540}
        y={655}
        z={38}
        width={330}
        depth={135}
        height={18}
        topColor="#27272a"
        frontColor="#18181b"
        sideColor="#111113"
        topRadius={8}
        shadow="rgba(0,0,0,0.55)"
      >
        <div className="w-full h-full p-2.5 grid grid-cols-12 grid-rows-4 gap-1.5">
          {Array.from({ length: 48 }).map((_, idx) => {
            const isAccent = idx === 0 || idx === 35 || idx === 41;
            const isSpace = idx >= 40 && idx <= 44;
            return (
              <div
                key={idx}
                className="rounded-[2px] border border-white/10"
                style={{
                  backgroundColor: isAccent
                    ? '#f97316'
                    : isSpace
                      ? '#3f3f46'
                      : '#52525b',
                  boxShadow: isAccent
                    ? '0 2px 0 #9a3412'
                    : '0 2px 0 #18181b',
                }}
              />
            );
          })}
        </div>
      </IsometricBox>

      {/* 4. Mouse sem fio */}
      <IsometricBox
        x={785}
        y={660}
        z={38}
        width={68}
        depth={108}
        height={20}
        topColor="linear-gradient(180deg, #3f3f46 0%, #27272a 100%)"
        frontColor="#18181b"
        sideColor="#111113"
        topRadius={28}
        shadow="rgba(0,0,0,0.5)"
      >
        <div className="mx-auto mt-3 w-2 h-6 rounded-full bg-orange-500" />
      </IsometricBox>

      {/* 5. Vaso com Planta Geométrica em Camadas Z */}
      <IsometricBox
        x={920}
        y={440}
        z={33}
        width={96}
        depth={96}
        height={78}
        topColor="#78350f"
        frontColor="#d6d3d1"
        sideColor="#a8a29e"
        topRadius={10}
        shadow="rgba(0,0,0,0.6)"
      >
        {/* Folhas da planta elevadas */}
        <div
          className="absolute inset-0 preserve-3d"
          style={{ transform: 'translateZ(26px)' }}
        >
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
            <div
              key={deg}
              className="absolute left-1/2 top-1/2 w-12 h-5 rounded-full"
              style={{
                background: idx % 2 === 0 ? '#22c55e' : '#15803d',
                transformOrigin: '0% 50%',
                transform: `translateY(-50%) rotateZ(${deg}deg) rotateX(-24deg) translateZ(${(idx % 3) * 10}px)`,
                boxShadow: '0 4px 8px rgba(0,0,0,0.35)',
              }}
            />
          ))}
        </div>
      </IsometricBox>

      {/* 6. Luminária de Mesa Articulada */}
      <IsometricBox
        x={255}
        y={425}
        z={33}
        width={92}
        depth={92}
        height={16}
        topColor="#27272a"
        frontColor="#18181b"
        sideColor="#09090b"
        topRadius={46}
        shadow="rgba(0,0,0,0.65)"
      >
        {/* Haste vertical e cúpula */}
        <div
          className="absolute left-1/2 top-1/2 w-3.5 h-3.5 bg-zinc-400"
          style={{
            transform: 'translate(-50%, -50%) translateZ(95px)',
          }}
        />
        <div
          className="absolute left-1/2 top-1/2 w-24 h-24 rounded-full border-4 border-zinc-700"
          style={{
            background:
              'radial-gradient(circle, #fef08a 10%, #f59e0b 65%, #78350f 100%)',
            transform: 'translate(-15%, -15%) translateZ(175px) rotateX(22deg)',
            boxShadow: `0 0 60px rgba(251, 191, 36, ${0.75 * lampPulse})`,
          }}
        />
      </IsometricBox>

      {/* 7. Base e Haste do Monitor */}
      <IsometricBox
        x={600}
        y={425}
        z={33}
        width={185}
        depth={130}
        height={12}
        topColor="#d4d4d8"
        frontColor="#71717a"
        sideColor="#52525b"
        topRadius={8}
        shadow="rgba(0,0,0,0.65)"
      />
      <IsometricBox
        x={600}
        y={390}
        z={45}
        width={64}
        depth={22}
        height={115}
        topColor="#e4e4e7"
        frontColor="#a1a1aa"
        sideColor="#71717a"
        topRadius={4}
      />

      {/* 8. Tela do Monitor Isométrico com Editor exibindo SKILL.md */}
      <div
        className="absolute preserve-3d"
        style={{
          left: '600px',
          top: '410px',
          width: '490px',
          height: '300px',
          transformStyle: 'preserve-3d',
          transformOrigin: '50% 100%',
          transform: 'translate(-50%, -100%) translateZ(110px) rotateX(-90deg)',
        }}
      >
        {/* Moldura do monitor */}
        <div className="w-full h-full rounded-xl bg-zinc-900 border-[6px] border-zinc-700 p-2.5 shadow-[0_24px_50px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden">
          {/* Barra de abas do Editor */}
          <div className="h-8 bg-zinc-950 rounded-t-md px-3 flex items-center justify-between border-b border-zinc-800">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            </div>
            <div
              className="px-3 py-0.5 rounded bg-zinc-800 border-t-2 border-orange-500 text-xs font-bold text-orange-300"
              style={{ fontFamily: FONTS.mono }}
            >
              SKILL.md
            </div>
            <div
              className="text-[10px] text-zinc-500"
              style={{ fontFamily: FONTS.mono }}
            >
              50 KB
            </div>
          </div>

          {/* Código do arquivo SKILL.md */}
          <div
            className="flex-1 bg-[#090d16] p-3 flex flex-col justify-between overflow-hidden rounded-b-md"
            style={{ fontFamily: FONTS.mono }}
          >
            {SKILL_EDITOR_LINES.map((line, i) => (
              <div key={line.num} className="flex items-center text-[13px] leading-tight">
                <span className="w-7 text-zinc-600 select-none">{line.num}</span>
                <span style={{ color: line.color }}>
                  {line.text}
                  {i === SKILL_EDITOR_LINES.length - 1 && cursorVisible && (
                    <span className="inline-block w-2 h-3.5 bg-orange-400 ml-1 align-middle" />
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
