"use client";

import { type RefObject, useEffect } from "react";
import { prefersReducedMotion } from "@/lib/speech";

// Character boxes in prototype design units (810 x 444), as in the Stitch export.
const BOX = {
  dino: [332, 63, 480, 237],
  champ: [225, 145, 353, 278],
  ellie: [466, 119, 596, 255],
} as const;
const KX = 1920 / 810;
const KY = 1080 / 444;

/**
 * Terms screen: the three friends pop up behind the card with a burst of sparkles,
 * then Dino's open book keeps twinkling (ported from the prototype script).
 */
export function useTermsSparkles(ref: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    const T = ref.current;
    if (!active || !T || prefersReducedMotion()) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const loops: ReturnType<typeof setInterval>[] = [];

    const spark = (host: Element, box: readonly number[], x: number, y: number, cls: string, dx: number, dy: number) => {
      const s = document.createElement("i");
      s.className = "tsp" + (cls ? " " + cls : "");
      s.style.left = (x - box[0]) * KX + "px";
      s.style.top = (y - box[1]) * KY + "px";
      s.style.setProperty("--dx", dx + "px");
      s.style.setProperty("--dy", dy + "px");
      const k = 0.6 + Math.random() * 0.7;
      s.style.width = s.style.height = (cls ? 9 : 22) * k + "px";
      host.appendChild(s);
      setTimeout(() => s.remove(), 2000);
    };
    const burst = (who: keyof typeof BOX, cx: number, cy: number, n: number) => {
      const host = T.querySelector(`.tch-${who} .tcb`);
      if (!host) return;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const d = 60 + Math.random() * 90;
        spark(host, BOX[who], cx + (Math.random() - 0.5) * 30, cy + (Math.random() - 0.5) * 16, "", Math.cos(a) * d, Math.sin(a) * d * 0.8 - 30);
      }
    };

    T.classList.remove("tgo");
    void T.offsetWidth;
    T.classList.add("tgo");
    timers.push(
      setTimeout(() => burst("dino", 400, 80, 14), 850),
      setTimeout(() => burst("champ", 285, 150, 9), 1150),
      setTimeout(() => burst("ellie", 535, 125, 9), 1350),
      setTimeout(() => {
        const dino = T.querySelector(".tch-dino .tcb");
        if (!dino) return;
        // golden sparks rising from the open book
        loops.push(
          setInterval(() => {
            const L = Math.random() < 0.5;
            spark(dino, BOX.dino, L ? 358 + Math.random() * 22 : 452 + Math.random() * 24, 172 + Math.random() * 22, "", (L ? -1 : 1) * (20 + Math.random() * 40), -30 - Math.random() * 45);
          }, 260),
        );
        // tiny twinkles around the magnifying glass
        loops.push(
          setInterval(() => {
            const a = Math.random() * Math.PI * 2;
            const r = 8 + Math.random() * 7;
            spark(dino, BOX.dino, 355 + Math.cos(a) * r, 159 + Math.sin(a) * r, "dot", 0, 0);
          }, 170),
        );
      }, 1200),
    );
    return () => {
      timers.forEach(clearTimeout);
      loops.forEach(clearInterval);
      T.querySelectorAll(".tsp").forEach((e) => e.remove());
    };
  }, [ref, active]);
}
