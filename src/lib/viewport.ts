"use client";

import { useSyncExternalStore } from "react";

function subscribe(cb: () => void) {
  window.addEventListener("resize", cb);
  window.visualViewport?.addEventListener("resize", cb);
  window.addEventListener("orientationchange", cb);
  return () => {
    window.removeEventListener("resize", cb);
    window.visualViewport?.removeEventListener("resize", cb);
    window.removeEventListener("orientationchange", cb);
  };
}

// A string keeps the snapshot stable between renders.
const snapshot = () => {
  const vv = window.visualViewport;
  return `${Math.round(vv?.width ?? window.innerWidth)}x${Math.round(vv?.height ?? window.innerHeight)}`;
};

/** Current visible size of the screen; 0 x 0 before the page runs in the browser. */
export function useViewport() {
  const s = useSyncExternalStore(subscribe, snapshot, () => "0x0");
  const [w, h] = s.split("x").map(Number);
  return { w, h };
}
