import React from 'react';

interface IsometricStageProps {
  children: React.ReactNode;
  cameraZoom?: number;
  panX?: number;
  panY?: number;
  rotX?: number;
  rotZ?: number;
  perspective?: number;
  backgroundClassName?: string;
}

/**
 * Palco Isométrico 2.5D puramente em CSS 3D (perspective + preserve-3d).
 * Rotaciona o chão com rotateX(rotX) rotateZ(rotZ) para simulação isométrica de cima para baixo.
 */
export const IsometricStage: React.FC<IsometricStageProps> = ({
  children,
  cameraZoom = 1,
  panX = 0,
  panY = 0,
  rotX = 60,
  rotZ = -45,
  perspective = 1200,
  backgroundClassName = 'bg-neutral-950',
}) => {
  return (
    <div
      className={`absolute inset-0 flex items-center justify-center overflow-hidden ${backgroundClassName}`}
      style={{ perspective: `${perspective}px` }}
    >
      <div
        className="relative w-[1200px] h-[1200px] preserve-3d"
        style={{
          transformStyle: 'preserve-3d',
          transform: `scale(${cameraZoom}) translate3d(${panX}px, ${panY}px, 0px) rotateX(${rotX}deg) rotateZ(${rotZ}deg)`,
          transformOrigin: '50% 50%',
        }}
      >
        {children}
      </div>
    </div>
  );
};

interface BillboardCardProps {
  children: React.ReactNode;
  x?: number;
  y?: number;
  z?: number;
  rotX?: number;
  rotZ?: number;
  className?: string;
}

/**
 * Aplica rotação inversa exata (rotateZ(-rotZ) rotateX(-rotX)) ao palco pai
 * para que a tipografia e placas flutuantes fiquem 100% legíveis de frente para a câmera.
 */
export const BillboardCard: React.FC<BillboardCardProps> = ({
  children,
  x = 600,
  y = 600,
  z = 140,
  rotX = 60,
  rotZ = -45,
  className = '',
}) => {
  return (
    <div
      className={`absolute preserve-3d ${className}`}
      style={{
        left: `${x}px`,
        top: `${y}px`,
        transformStyle: 'preserve-3d',
        transform: `translate(-50%, -50%) translateZ(${z}px) rotateZ(${-rotZ}deg) rotateX(${-rotX}deg)`,
      }}
    >
      {children}
    </div>
  );
};

interface IsometricBoxProps {
  width: number;
  depth: number;
  height: number;
  x: number;
  y: number;
  z?: number;
  topColor: string;
  frontColor: string;
  sideColor: string;
  topRadius?: number;
  shadow?: string;
  children?: React.ReactNode;
}

/**
 * Prisma retangular 3D construído puramente com faces DOM em preserve-3d (zero WebGL).
 */
export const IsometricBox: React.FC<IsometricBoxProps> = ({
  width,
  depth,
  height,
  x,
  y,
  z = 0,
  topColor,
  frontColor,
  sideColor,
  topRadius = 6,
  shadow,
  children,
}) => {
  return (
    <div
      className="absolute preserve-3d"
      style={{
        left: `${x}px`,
        top: `${y}px`,
        width: `${width}px`,
        height: `${depth}px`,
        transformStyle: 'preserve-3d',
        transform: `translate(-50%, -50%) translateZ(${z}px)`,
      }}
    >
      {/* Sombra de contato na base */}
      {shadow && (
        <div
          className="absolute inset-0"
          style={{
            background: shadow,
            filter: 'blur(16px)',
            transform: 'translate3d(18px, 22px, -1px)',
            borderRadius: `${topRadius}px`,
          }}
        />
      )}

      {/* Face Superior (elevada em +height no eixo Z) */}
      <div
        className="absolute inset-0 preserve-3d"
        style={{
          background: topColor,
          borderRadius: `${topRadius}px`,
          transformStyle: 'preserve-3d',
          transform: `translateZ(${height}px)`,
        }}
      >
        {children}
      </div>

      {/* Face Frontal (Sul, voltada para +Y) */}
      <div
        className="absolute left-0 bottom-0"
        style={{
          width: `${width}px`,
          height: `${height}px`,
          background: frontColor,
          transformOrigin: 'bottom center',
          transform: `rotateX(-90deg)`,
        }}
      />

      {/* Face Lateral Direita (Leste, voltada para +X) */}
      <div
        className="absolute top-0 right-0"
        style={{
          width: `${height}px`,
          height: `${depth}px`,
          background: sideColor,
          transformOrigin: 'right center',
          transform: `rotateY(90deg)`,
        }}
      />

      {/* Face Lateral Esquerda (Oeste, voltada para -X) */}
      <div
        className="absolute top-0 left-0"
        style={{
          width: `${height}px`,
          height: `${depth}px`,
          background: sideColor,
          transformOrigin: 'left center',
          transform: `rotateY(-90deg)`,
        }}
      />
    </div>
  );
};
