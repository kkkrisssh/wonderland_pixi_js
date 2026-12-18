"use client";

import { type ReactNode, type Ref } from "react";
import { useViewport } from "@/lib/viewport";
import { RotateHint } from "./RotateHint";

export type Rect = [number, number, number, number, number?];

interface StageProps {
  /** Size of the painted art in its own pixels. Everything inside uses these units. */
  w: number;
  h: number;
  /** Image used for the soft blurred backdrop behind the stage. */
  backdrop: string;
  /** Area that must always be fully visible [x1, y1, x2, y2]. Defaults to the whole art. */
  safe?: [number, number, number, number];
  label?: string;
  innerRef?: Ref<HTMLDivElement>;
  children: ReactNode;
}

/**
 * Fills the screen with the painted art (cropping its edges) but never so
 * large that the safe area is cut off. Falls back to a blurred copy of the art
 * on the sides when the screen shape does not match.
 */
export function Stage({ w, h, backdrop, safe, label, innerRef, children }: StageProps) {
  const vp = useViewport();
  const [sx1, sy1, sx2, sy2] = safe ?? [0, 0, w, h];
  const cover = Math.max(vp.w / w, vp.h / h);
  const fitSafe = Math.min(vp.w / (sx2 - sx1), vp.h / (sy2 - sy1));
  const scale = Math.min(cover, fitSafe);
  const measured = vp.w > 0 && vp.h > 0;

  return (
    <main className="stage-root" aria-label={label}>
      <div className="stage-backdrop" style={{ backgroundImage: `url(${backdrop})` }} aria-hidden />
      <div
        ref={innerRef}
        className="stage"
        style={{
          width: w,
          height: h,
          transform: `translate(-50%,-50%) scale(${scale})`,
          visibility: measured ? "visible" : "hidden",
          // lets controls grow their touch area to 44 screen pixels (see .hit::before in globals.css)
          ["--stage-scale" as string]: measured ? scale : 1,
        }}
      >
        {children}
      </div>
      <RotateHint />
    </main>
  );
}

/** The painted picture. Real text and controls sit on top of it. */
export function Art({
  src,
  w,
  h,
  label,
  className,
}: {
  src: string;
  w: number;
  h: number;
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={`art ${className ?? ""}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ backgroundImage: `url(${src})`, backgroundSize: `${w}px ${h}px` }}
    />
  );
}
