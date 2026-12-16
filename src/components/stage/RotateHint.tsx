"use client";

import { useState } from "react";

/** A gentle tip for phones held upright. It can be dismissed; screens stay usable. */
export function RotateHint() {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <div className="rotate-hint" role="note">
      <span>Turn your device sideways for the best view.</span>
      <button
        type="button"
        aria-label="Dismiss tip"
        onClick={() => setHidden(true)}
        style={{ border: 0, background: "transparent", font: "inherit", fontSize: 22, cursor: "pointer" }}
      >
        ✕
      </button>
    </div>
  );
}
