"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LEAVE_EVENT, reducedMotion } from "@/lib/motion";

/**
 * Cloud wipe between screens. Two banks of fluffy clouds roll in from the sides, the page
 * changes behind them, then they part again while the new screen's "camera" settles in.
 * It lives in the /start layout, so it stays mounted while the pages change.
 */
export function TransitionLayer() {
  const path = usePathname();
  const [state, setState] = useState<"shut" | "open" | "closing">("shut");
  const first = useRef(true);
  const safety = useRef<number | undefined>(undefined);

  // a page has arrived (or the app just loaded): part the clouds
  useEffect(() => {
    const quick = reducedMotion();
    const t = window.setTimeout(
      () => {
        setState("open");
        if (!quick) {
          const root = document.documentElement;
          root.classList.remove("wl-arrive");
          void root.offsetWidth;
          root.classList.add("wl-arrive");
          window.setTimeout(() => root.classList.remove("wl-arrive"), 1400);
        }
      },
      quick ? 0 : first.current ? 250 : 140,
    );
    first.current = false;
    window.clearTimeout(safety.current);
    return () => window.clearTimeout(t);
  }, [path]);

  // a screen is leaving: roll the clouds in
  useEffect(() => {
    const leave = () => {
      setState("closing");
      window.clearTimeout(safety.current);
      // never leave the clouds shut if the navigation did not happen
      safety.current = window.setTimeout(() => setState("open"), 3000);
    };
    window.addEventListener(LEAVE_EVENT, leave);
    return () => window.removeEventListener(LEAVE_EVENT, leave);
  }, []);

  return (
    <div className={`wl-clouds ${state}`} aria-hidden>
      <div className="wl-cl l">
        <i className="puff p1" />
        <i className="puff p2" />
        <i className="puff p3" />
        <i className="puff p4" />
      </div>
      <div className="wl-cl r">
        <i className="puff p1" />
        <i className="puff p2" />
        <i className="puff p3" />
        <i className="puff p4" />
      </div>
      <div className="wl-cl-stars">
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} style={{ left: `${8 + ((i * 37) % 84)}%`, top: `${12 + ((i * 53) % 74)}%`, animationDelay: `${i * 0.13}s` }} />
        ))}
      </div>
    </div>
  );
}
