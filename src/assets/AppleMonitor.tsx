import React from 'react';

interface AppleMonitorProps {
  children: React.ReactNode;
  width?: number;
  height?: number;
}

/**
 * Monitor estilo Apple Studio Display sobre mesa realista, com moldura preta fina,
 * acabamento metálico prateado, pedestal realista e sombra de contato na mesa.
 */
export const AppleMonitor: React.FC<AppleMonitorProps> = ({
  children,
  width = 860,
  height = 540,
}) => {
  return (
    <div className="relative flex flex-col items-center select-none">
      {/* Corpo da Tela */}
      <div
        className="relative rounded-[28px] p-[20px] bg-gradient-to-b from-zinc-800 via-zinc-900 to-black border-[3px] border-zinc-400/70 drop-shadow-[0_26px_28px_rgba(0,0,0,0.75)]"
        style={{ width, height }}
      >
        {/* Reflexo metálico na borda */}
        <div className="absolute inset-0 rounded-[26px] pointer-events-none border border-white/20" />

        {/* Câmera Center Stage no topo */}
        <div className="absolute top-[7px] left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-zinc-950 border border-zinc-600 flex items-center justify-center">
          <div className="w-1 h-1 rounded-full bg-sky-500/70" />
        </div>

        {/* Display Interno */}
        <div className="relative w-full h-full rounded-[14px] overflow-hidden bg-gradient-to-br from-sky-500 via-sky-600 to-blue-800 flex items-center justify-center shadow-inner">
          {/* Reflexo sutil de vidro */}
          <div
            className="absolute inset-0 pointer-events-none z-20"
            style={{
              background:
                'linear-gradient(118deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 34%, transparent 52%)',
            }}
          />
          <div className="relative z-10 w-full h-full flex items-center justify-center p-8">
            {children}
          </div>
        </div>
      </div>

      {/* Pescoço de Alumínio */}
      <div className="w-32 h-24 bg-gradient-to-r from-zinc-400 via-zinc-100 to-zinc-400 shadow-[inset_0_8px_14px_rgba(0,0,0,0.45)] border-x border-zinc-300" />

      {/* Base de Alumínio + Sombra densa de contato na mesa */}
      <div className="relative flex flex-col items-center">
        <div className="w-64 h-4 rounded-t-md bg-gradient-to-b from-zinc-100 to-zinc-400 border-t border-white/80 drop-shadow-[0_6px_6px_rgba(0,0,0,0.85)]" />
        <div className="w-80 h-5 -mt-1 rounded-full bg-black/75 blur-[8px]" />
      </div>
    </div>
  );
};
