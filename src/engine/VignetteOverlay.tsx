import React from 'react';

interface VignetteOverlayProps {
  intensity?: number;
  color?: string;
}

/**
 * Vinheta radial cinematográfica para direcionar foco ao centro do palco 2.5D.
 */
export const VignetteOverlay: React.FC<VignetteOverlayProps> = ({
  intensity = 0.65,
  color = '0, 0, 0',
}) => {
  return (
    <div
      className="absolute inset-0 pointer-events-none z-40"
      style={{
        background: `radial-gradient(circle at 50% 48%, transparent 38%, rgba(${color}, ${intensity * 0.45}) 72%, rgba(${color}, ${intensity}) 100%)`,
      }}
    />
  );
};
