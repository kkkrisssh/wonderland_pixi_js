"use client";

export function Toast({
  msg,
  on,
  good,
  top,
  size,
}: {
  msg: string;
  on: boolean;
  good?: boolean;
  top: number;
  size: number;
}) {
  return (
    <div
      className={`toast ${on ? "on" : ""} ${good ? "good" : ""}`}
      role="status"
      aria-live="polite"
      style={{ top, fontSize: size }}
    >
      {on ? msg : ""}
    </div>
  );
}
