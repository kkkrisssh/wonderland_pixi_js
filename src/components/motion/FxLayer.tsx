"use client";

import { useEffect, useRef } from "react";
import { actors, FX_EVENT, type FxDetail, react, reducedMotion, type Reaction } from "@/lib/motion";

/**
 * Screen-wide effects that every onboarding screen shares:
 * - floating pollen and fireflies that drift up, twinkle and dodge the finger or pointer;
 * - depth: the painted stage and the floating motes move at different speeds with the pointer;
 * - a soft ripple and star burst wherever the child taps;
 * - characters react when tapped or hovered (hop, spin, giggle, look) and act on their own
 *   every few seconds, so a screen never stands still;
 * - confetti and star bursts on request (see celebrate() in lib/motion);
 * - everything pauses while the tab is hidden and is off for reduced motion.
 */

type Mote = { x: number; y: number; r: number; vx: number; vy: number; ph: number; hue: number; depth: number };
type Bit = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  life: number;
  max: number;
  size: number;
  color: string;
  shape: "star" | "rect" | "dot" | "ring";
  g: number;
};

const CONFETTI = ["#ff5d8f", "#ffd23f", "#3ec7ff", "#7ee36a", "#b07bff", "#ff9a3d"];
const STAR = ["#fff6b0", "#ffd23f", "#ffffff", "#ffe27a"];

function star(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
}

export function FxLayer() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv || reducedMotion()) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const root = document.documentElement;
    let W = 0;
    let H = 0;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
    };
    resize();

    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const motes: Mote[] = Array.from({ length: Math.round(Math.min(46, (W * H) / 26000)) }, () => ({
      x: rnd(0, W),
      y: rnd(0, H),
      r: rnd(1.2, 3.4),
      vx: rnd(-0.15, 0.15),
      vy: rnd(-0.35, -0.08),
      ph: rnd(0, 6.28),
      hue: Math.random() < 0.7 ? 50 : 190,
      depth: rnd(0.6, 1.6),
    }));
    let bits: Bit[] = [];

    const burst = (x: number, y: number, n: number, kind: "sparkle" | "burst" | "confetti") => {
      if (kind === "confetti") {
        for (let i = 0; i < 70 * n; i++) {
          const a = rnd(-Math.PI * 0.95, -Math.PI * 0.05);
          const sp = rnd(5, 13);
          bits.push({
            x,
            y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            rot: rnd(0, 6.28),
            vr: rnd(-0.3, 0.3),
            life: 0,
            max: rnd(90, 150),
            size: rnd(6, 12),
            color: CONFETTI[i % CONFETTI.length],
            shape: i % 5 === 0 ? "star" : "rect",
            g: 0.22,
          });
        }
      }
      const stars = kind === "sparkle" ? 9 : kind === "burst" ? 7 : 16;
      for (let i = 0; i < stars * n; i++) {
        const a = (i / (stars * n)) * Math.PI * 2 + rnd(-0.2, 0.2);
        const sp = rnd(2, kind === "confetti" ? 8 : 5);
        bits.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          rot: rnd(0, 6.28),
          vr: rnd(-0.15, 0.15),
          life: 0,
          max: rnd(32, 55),
          size: rnd(5, kind === "confetti" ? 13 : 10),
          color: STAR[i % STAR.length],
          shape: "star",
          g: 0.05,
        });
      }
      if (kind !== "sparkle") {
        bits.push({ x, y, vx: 0, vy: 0, rot: 0, vr: 0, life: 0, max: 34, size: 10, color: "#ffffff", shape: "ring", g: 0 });
      }
    };

    // pointer: parallax target, motes dodge it, hover reactions
    let px = -999;
    let py = -999;
    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;
    let lastMove = 0;
    let hovered: Element | null = null;
    const hit = (x: number, y: number) => {
      for (const a of actors()) {
        const r = a.target.getBoundingClientRect();
        if (r.width && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return a.el;
      }
      return null;
    };
    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      tx = (px / W) * 2 - 1;
      ty = (py / H) * 2 - 1;
      const now = performance.now();
      if (now - lastMove > 160) {
        lastMove = now;
        const h = e.pointerType === "mouse" ? hit(px, py) : null;
        if (h && h !== hovered) react(h, Math.random() < 0.5 ? "look" : "giggle");
        hovered = h;
      }
    };
    const onDown = (e: PointerEvent) => {
      const h = hit(e.clientX, e.clientY);
      if (h) {
        const pick: Reaction[] = ["hop", "spin", "giggle", "cheer", "hop"];
        react(h, pick[Math.floor(Math.random() * pick.length)]);
        burst(e.clientX, e.clientY, 1, "burst");
      } else {
        burst(e.clientX, e.clientY, 0.6, "sparkle");
      }
    };
    const onFx = (e: Event) => {
      const d = (e as CustomEvent<FxDetail>).detail;
      burst(d.x, d.y, d.n ?? 1, d.kind);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener(FX_EVENT, onFx);
    window.addEventListener("resize", resize);

    // characters act on their own now and then
    let idle: number | undefined;
    const idleMoves: Reaction[] = ["hop", "giggle", "look", "nod", "look", "boing", "hop"];
    const scheduleIdle = () => {
      idle = window.setTimeout(
        () => {
          if (!document.hidden) {
            const list = actors().filter((a) => a.target.getBoundingClientRect().width > 0);
            if (list.length) react(list[Math.floor(Math.random() * list.length)].el, idleMoves[Math.floor(Math.random() * idleMoves.length)]);
          }
          scheduleIdle();
        },
        rnd(1800, 3800),
      );
    };
    scheduleIdle();

    // pause every looping animation while the tab is hidden
    const vis = () => root.classList.toggle("wl-paused", document.hidden);
    document.addEventListener("visibilitychange", vis);

    let raf = 0;
    let t = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      t += 1;
      // gentle camera drift even without a pointer
      const ax = tx + Math.sin(t / 240) * 0.25;
      const ay = ty + Math.cos(t / 310) * 0.2;
      mx += (ax - mx) * 0.05;
      my += (ay - my) * 0.05;
      root.style.setProperty("--wl-mx", mx.toFixed(3));
      root.style.setProperty("--wl-my", my.toFixed(3));

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // pollen and fireflies (in front of the stage, so they move more with the pointer)
      ctx.globalCompositeOperation = "lighter";
      for (const m of motes) {
        m.ph += 0.03;
        const dx = m.x - px;
        const dy = m.y - py;
        const d2 = dx * dx + dy * dy;
        if (d2 < 110 * 110) {
          const d = Math.sqrt(d2) || 1;
          m.vx += (dx / d) * 0.35;
          m.vy += (dy / d) * 0.35;
        }
        m.vx = m.vx * 0.96 + Math.sin(m.ph * 0.7) * 0.01;
        m.vy = m.vy * 0.96 - 0.012;
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -20) {
          m.y = H + 20;
          m.x = rnd(0, W);
        }
        if (m.x < -20) m.x = W + 20;
        if (m.x > W + 20) m.x = -20;
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(m.ph));
        const x = m.x - mx * 14 * m.depth;
        const y = m.y - my * 10 * m.depth;
        const g = ctx.createRadialGradient(x, y, 0, x, y, m.r * 4);
        g.addColorStop(0, `hsla(${m.hue},100%,92%,${0.9 * tw})`);
        g.addColorStop(0.35, `hsla(${m.hue},100%,70%,${0.35 * tw})`);
        g.addColorStop(1, `hsla(${m.hue},100%,60%,0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, m.r * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";

      // stars, confetti and ripples
      bits = bits.filter((b) => b.life < b.max);
      for (const b of bits) {
        b.life += 1;
        b.vy += b.g;
        b.vx *= b.shape === "rect" ? 0.985 : 0.95;
        b.vy *= b.shape === "rect" ? 0.985 : 0.95;
        b.x += b.vx;
        b.y += b.vy;
        b.rot += b.vr;
        const k = 1 - b.life / b.max;
        ctx.save();
        ctx.translate(b.x, b.y);
        if (b.shape === "ring") {
          ctx.globalAlpha = k * 0.85;
          ctx.strokeStyle = b.color;
          ctx.lineWidth = 4 * k + 1;
          ctx.beginPath();
          ctx.arc(0, 0, 10 + (1 - k) * 46, 0, Math.PI * 2);
          ctx.stroke();
        } else if (b.shape === "rect") {
          ctx.globalAlpha = Math.min(1, k * 2.5);
          ctx.rotate(b.rot);
          ctx.scale(1, Math.sin(b.life * 0.25 + b.size));
          ctx.fillStyle = b.color;
          ctx.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2);
        } else {
          ctx.globalAlpha = Math.min(1, k * 1.8);
          ctx.rotate(b.rot);
          ctx.fillStyle = b.color;
          ctx.shadowColor = "rgba(255,210,63,.9)";
          ctx.shadowBlur = 8;
          star(ctx, b.size * (0.6 + 0.4 * k));
        }
        ctx.restore();
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(idle);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener(FX_EVENT, onFx);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", vis);
      root.classList.remove("wl-paused");
    };
  }, []);

  return (
    <>
      <div className="wl-rays" aria-hidden />
      <canvas ref={canvas} className="wl-fx" aria-hidden />
    </>
  );
}
