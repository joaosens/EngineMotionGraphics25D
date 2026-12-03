export const DEFAULT_PERSPECTIVE = 1000;

export interface ZProjectionOptions {
  x?: number;
  y?: number;
  z?: number;
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  scale?: number;
  perspective?: number;
  compensateScale?: boolean;
}

/**
 * Calcula o fator de escala aparente causado por translateZ(z) sob uma perspectiva dada.
 * Fórmula padrão CSS 3D: perspective / (perspective - z).
 */
export const calculatePerspectiveScale = (
  z: number,
  perspective: number = DEFAULT_PERSPECTIVE
): number => {
  const denom = Math.max(1, perspective - z);
  return perspective / denom;
};

/**
 * Calcula a escala compensatória para manter dimensões visuais originais em Z negativo/positivo.
 * Essencial para posicionar fundos em z = -800px sem encolher bordas para dentro da viewport.
 */
export const compensateScaleForZ = (
  z: number,
  perspective: number = DEFAULT_PERSPECTIVE
): number => {
  return Math.max(1, perspective - z) / perspective;
};

/**
 * Fator físico de deslocamento relativo (paralaxe) dado um plano no eixo Z.
 * Camadas mais próximas da câmera (z > 0) deslocam mais; camadas distantes (z < 0), menos.
 */
export const calculateParallaxFactor = (
  z: number,
  perspective: number = DEFAULT_PERSPECTIVE
): number => {
  return Math.max(0.05, perspective / Math.max(1, perspective - z));
};

/**
 * Retorna um drop-shadow CSS proporcional à elevação no eixo Z.
 * Z <= 0 gera sombra sutil/ancorada; Z > 0 gera sombra difusa distante.
 */
export const computeDepthShadow = (z: number): string => {
  if (z <= -200) return 'none';
  if (z <= 0) {
    return 'drop-shadow(0 8px 14px rgba(0, 0, 0, 0.72))';
  }
  const elevation = Math.min(1, z / 220);
  const offsetY = Math.round(14 + elevation * 34);
  const blur = Math.round(16 + elevation * 28);
  const alpha = (0.58 - elevation * 0.14).toFixed(2);
  return `drop-shadow(0 ${offsetY}px ${blur}px rgba(0, 0, 0, ${alpha}))`;
};

/**
 * Gera string CSS transform 3D combinando translação em X/Y/Z, rotações e escala opcionalmente compensada.
 */
export const projectZTransform = ({
  x = 0,
  y = 0,
  z = 0,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  scale = 1,
  perspective = DEFAULT_PERSPECTIVE,
  compensateScale = false,
}: ZProjectionOptions): string => {
  const effectiveScale = compensateScale
    ? scale * compensateScaleForZ(z, perspective)
    : scale;

  return `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${effectiveScale})`;
};
