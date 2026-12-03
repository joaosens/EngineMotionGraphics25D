import type { VirtualCursorState } from '../../engine/ParallaxContainer';

export type CursorState = VirtualCursorState;

export interface WindowInteractiveProps {
  isFocused?: boolean;
  isLoading?: boolean;
  isClicking?: boolean;
  clickTarget?: string;
  cursorState?: CursorState;
  cursorPosition?: { x: number; y: number };
  width?: number;
  height?: number;
  className?: string;
}
