"use client";

import { type CSSProperties, type ReactNode } from "react";
import type { Rect } from "./Stage";

interface HitButtonProps {
  rect: Rect;
  label: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  /** Re-draws this piece of the painted art so it can press down like a real button. */
  art?: { src: string; w: number; h: number };
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  role?: string;
  checked?: boolean;
  pressed?: boolean;
  children?: ReactNode;
  onKeyDown?: React.KeyboardEventHandler<HTMLButtonElement>;
  tabIndex?: number;
  id?: string;
}

export function HitButton({
  rect,
  label,
  onClick,
  art,
  disabled,
  className,
  style,
  role,
  checked,
  pressed,
  children,
  onKeyDown,
  tabIndex,
  id,
}: HitButtonProps) {
  const [x1, y1, x2, y2, r = 24] = rect;
  return (
    <button
      id={id}
      type="button"
      role={role}
      aria-label={label}
      aria-checked={checked}
      aria-pressed={pressed}
      aria-disabled={disabled || undefined}
      tabIndex={tabIndex}
      onKeyDown={onKeyDown}
      className={`hit ${art ? "" : "bare"} ${className ?? ""}`}
      onClick={disabled ? undefined : onClick}
      style={{
        left: x1,
        top: y1,
        width: x2 - x1,
        height: y2 - y1,
        borderRadius: r,
        ...style,
      }}
    >
      {art && (
        <i
          style={{
            borderRadius: "inherit",
            backgroundImage: `url(${art.src})`,
            backgroundSize: `${art.w}px ${art.h}px`,
            backgroundPosition: `${-x1}px ${-y1}px`,
          }}
        />
      )}
      {children}
    </button>
  );
}
