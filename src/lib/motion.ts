"use client";

/**
 * Shared motion helpers for the onboarding screens.
 *
 * - useGo(): navigate with the cloud transition (clouds close, page changes, clouds part).
 * - react(): make a character do an expressive move (hop, spin, giggle, look, cheer, nod)
 *   with anticipation, squash and stretch and a springy landing.
 * - celebrate() / sparkle(): ask the FX layer for confetti or a star burst.
 *
 * Reactions use the individual `translate`, `scale` and `rotate` CSS properties, so they
 * stack on top of each character's own looping CSS animation instead of replacing it.
 */

import { useRouter } from "next/navigation";
import { useCallback } from "react";

export const LEAVE_EVENT = "wl-leave";
export const FX_EVENT = "wl-fx";

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Navigate with the cloud wipe. `wipe: false` skips it (the screen already has its own exit). */
export function useGo() {
  const router = useRouter();
  return useCallback(
    (href: string, opts?: { wipe?: boolean }) => {
      if (reducedMotion() || opts?.wipe === false) {
        router.push(href);
        return;
      }
      window.dispatchEvent(new CustomEvent(LEAVE_EVENT));
      window.setTimeout(() => router.push(href), 520);
    },
    [router],
  );
}

export type FxKind = "confetti" | "sparkle" | "burst";
export interface FxDetail {
  kind: FxKind;
  x: number;
  y: number;
  /** amount multiplier, 1 = normal */
  n?: number;
}

function fx(detail: FxDetail) {
  if (typeof window === "undefined" || reducedMotion()) return;
  window.dispatchEvent(new CustomEvent<FxDetail>(FX_EVENT, { detail }));
}

type Where = Element | null | undefined | { x: number; y: number };
function centre(w: Where): { x: number; y: number } | null {
  if (!w) return null;
  if ("x" in w && "y" in w && !(w instanceof Element)) return w;
  const r = (w as Element).getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/** Confetti and stars bursting from an element or a screen point. */
export function celebrate(where: Where, n = 1) {
  const c = centre(where);
  if (c) fx({ kind: "confetti", ...c, n });
}

/** A small twinkle of stars. */
export function sparkle(where: Where, n = 1) {
  const c = centre(where);
  if (c) fx({ kind: "sparkle", ...c, n });
}

/* ------------------------------------------------------------------ characters */

export type Reaction = "hop" | "spin" | "giggle" | "look" | "cheer" | "nod" | "boing";

/**
 * How far a character may move. Characters that are cut-outs over a clean background
 * ("free") can jump high; ones that are slices of the painting ("slice") only squash and
 * wiggle in place, so the painted original underneath never shows.
 */
export type ActorKind = "free" | "parts" | "slice";

/** Characters on the current screen, with the element that should move. */
export const ACTOR_SELECTOR =
  "[data-actor], #terms .tch, #welcome .wch, #nickname .nkch, #explorer .exbob, #explorer .exdino";

export function actorOf(el: Element): { target: HTMLElement; kind: ActorKind } | null {
  const tagged = el.getAttribute("data-actor") as ActorKind | null;
  if (tagged) return { target: el as HTMLElement, kind: tagged };
  if (el.matches(".tch, .wch, .nkch")) {
    // the prototype characters sit on a patch of clean background (.ptch); move what is on top of it
    const t = [...el.children].find((c) => !c.classList.contains("ptch")) as HTMLElement | undefined;
    return t ? { target: t, kind: "parts" } : null;
  }
  if (el.matches(".exbob")) return { target: el as HTMLElement, kind: "free" };
  if (el.matches(".exdino")) return { target: el as HTMLElement, kind: "slice" };
  return null;
}

export function actors(): { el: Element; target: HTMLElement; kind: ActorKind }[] {
  if (typeof document === "undefined") return [];
  return [...document.querySelectorAll(ACTOR_SELECTOR)]
    .map((el) => ({ el, a: actorOf(el) }))
    .filter((x): x is { el: Element; a: { target: HTMLElement; kind: ActorKind } } => !!x.a)
    .map(({ el, a }) => ({ el, ...a }));
}

const busy = new WeakSet<Element>();

type Frame = { translate?: string; scale?: string; rotate?: string; offset?: number; easing?: string };

function frames(kind: Reaction, k: number, free: boolean): { f: Frame[]; ms: number } {
  const up = (px: number) => `0 ${(-px * k).toFixed(1)}px`;
  const sq = (x: number, y: number) => `${1 + (x - 1) * Math.min(1, k + 0.35)} ${1 + (y - 1) * Math.min(1, k + 0.35)}`;
  switch (kind) {
    case "hop":
      return {
        ms: 820,
        f: [
          { translate: up(0), scale: sq(1, 1), easing: "ease-out" },
          { translate: up(-2), scale: sq(1.1, 0.88), offset: 0.16, easing: "cubic-bezier(.2,.7,.3,1)" },
          { translate: up(70), scale: sq(0.92, 1.12), offset: 0.42, easing: "cubic-bezier(.5,0,.8,.4)" },
          { translate: up(0), scale: sq(1.14, 0.86), offset: 0.7, easing: "cubic-bezier(.2,.8,.3,1.4)" },
          { translate: up(6), scale: sq(0.97, 1.04), offset: 0.85 },
          { translate: up(0), scale: sq(1, 1) },
        ],
      };
    case "spin":
      return {
        ms: 1100,
        f: [
          { translate: up(0), scale: sq(1, 1), rotate: "0deg", easing: "ease-out" },
          { translate: up(-2), scale: sq(1.12, 0.86), rotate: "-8deg", offset: 0.14, easing: "cubic-bezier(.2,.7,.3,1)" },
          { translate: up(95), scale: sq(0.92, 1.1), rotate: free ? "200deg" : "8deg", offset: 0.45, easing: "cubic-bezier(.5,0,.6,1)" },
          { translate: up(0), scale: sq(1.16, 0.84), rotate: free ? "360deg" : "0deg", offset: 0.74, easing: "cubic-bezier(.2,.8,.3,1.4)" },
          { translate: up(5), scale: sq(0.97, 1.04), rotate: free ? "360deg" : "0deg", offset: 0.88 },
          { translate: up(0), scale: sq(1, 1), rotate: free ? "360deg" : "0deg" },
        ],
      };
    case "cheer":
      return {
        ms: 1250,
        f: [
          { translate: up(0), scale: sq(1, 1), rotate: "0deg" },
          { translate: up(-2), scale: sq(1.1, 0.88), offset: 0.1 },
          { translate: up(55), scale: sq(0.94, 1.1), rotate: "-5deg", offset: 0.27 },
          { translate: up(0), scale: sq(1.12, 0.88), rotate: "0deg", offset: 0.44 },
          { translate: up(60), scale: sq(0.94, 1.1), rotate: "5deg", offset: 0.62 },
          { translate: up(0), scale: sq(1.12, 0.88), rotate: "0deg", offset: 0.8 },
          { translate: up(0), scale: sq(1, 1), rotate: "0deg" },
        ],
      };
    case "giggle":
      return {
        ms: 760,
        f: [
          { rotate: "0deg", scale: sq(1, 1) },
          { rotate: `${-7 * k}deg`, scale: sq(1.05, 0.96), offset: 0.15 },
          { rotate: `${6 * k}deg`, scale: sq(0.97, 1.04), offset: 0.32 },
          { rotate: `${-5 * k}deg`, scale: sq(1.04, 0.97), offset: 0.5 },
          { rotate: `${4 * k}deg`, offset: 0.68 },
          { rotate: `${-2 * k}deg`, offset: 0.84 },
          { rotate: "0deg", scale: sq(1, 1) },
        ],
      };
    case "look":
      return {
        ms: 1700,
        f: [
          { rotate: "0deg", easing: "cubic-bezier(.3,0,.2,1)" },
          { rotate: `${-6 * k}deg`, offset: 0.22 },
          { rotate: `${-6 * k}deg`, offset: 0.42, easing: "cubic-bezier(.3,0,.2,1)" },
          { rotate: `${6 * k}deg`, offset: 0.66 },
          { rotate: `${6 * k}deg`, offset: 0.8, easing: "cubic-bezier(.3,0,.2,1.3)" },
          { rotate: "0deg" },
        ],
      };
    case "nod":
      return {
        ms: 520,
        f: [
          { translate: up(0), scale: sq(1, 1) },
          { translate: up(-3), scale: sq(1.05, 0.93), offset: 0.3 },
          { translate: up(14), scale: sq(0.97, 1.05), offset: 0.62 },
          { translate: up(0), scale: sq(1, 1) },
        ],
      };
    case "boing":
    default:
      return {
        ms: 700,
        f: [
          { scale: sq(1, 1) },
          { scale: sq(1.12, 0.86), offset: 0.2 },
          { scale: sq(0.9, 1.12), offset: 0.42 },
          { scale: sq(1.05, 0.95), offset: 0.62 },
          { scale: sq(0.98, 1.02), offset: 0.8 },
          { scale: sq(1, 1) },
        ],
      };
  }
}

/** Play an expressive move on a character. Slices of the painting get a gentle version. */
export function react(el: Element | null | undefined, kind: Reaction = "hop", delay = 0): void {
  if (!el || reducedMotion()) return;
  const a = actorOf(el) ?? { target: el as HTMLElement, kind: "free" as ActorKind };
  const { target } = a;
  if (busy.has(target) || typeof target.animate !== "function") return;
  let move = kind;
  let k = 1;
  if (a.kind === "parts") k = 0.45;
  if (a.kind === "slice") {
    // a slice of the painting must stay over its original: squash and wiggle, no jumping
    k = 0.4;
    if (move === "hop" || move === "cheer" || move === "spin") move = "boing";
    if (move === "nod") move = "boing";
  }
  const { f, ms } = frames(move, k, a.kind === "free");
  busy.add(target);
  if (!target.style.transformOrigin) target.style.transformOrigin = "50% 100%";
  const anim = target.animate(f as Keyframe[], { duration: ms, delay, easing: "linear", fill: "none" });
  const done = () => busy.delete(target);
  anim.onfinish = done;
  anim.oncancel = done;
}

/** Every character on the screen reacts, one after another. */
export function reactAll(kind: Reaction = "cheer", stagger = 120) {
  actors().forEach((a, i) => react(a.el, kind, i * stagger));
}
