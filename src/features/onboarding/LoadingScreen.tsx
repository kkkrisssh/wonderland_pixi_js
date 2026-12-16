"use client";

import { useGo } from "@/lib/motion";
import { useEffect, useRef, useState } from "react";
import { Stage, Art } from "@/components/stage/Stage";
import { prefersReducedMotion } from "@/lib/speech";
import { useProfile } from "@/lib/profile";

const W = 810;
const H = 446;
const BAR = { x: 277, y: 127, w: 236, h: 6 };
const NEXT_SCREENS = [
  "/art/login.webp",
  "/art/terms.webp",
  "/art/welcome.webp",
  "/art/explorer.webp",
  "/art/nickname.webp",
  "/art/age.webp",
  "/art/promise.webp",
  "/art/promise-popup.webp",
  "/art/allset.webp",
];
const MIN_MS = 3200;

/** Loading: the cast walks off while a duck rides the bar. The bar follows real image loading. */
export function LoadingScreen() {
  const go = useGo();
  const { profile } = useProfile();
  const [p, setP] = useState(0);
  const skip = useRef(false);

  useEffect(() => {
    skip.current = false;
    let loaded = 0;
    let raf = 0;
    const t0 = performance.now();
    NEXT_SCREENS.forEach((src) => {
      const img = new Image();
      const done = () => {
        loaded += 1;
      };
      img.onload = done;
      img.onerror = done;
      img.src = src;
    });
    const step = (now: number) => {
      const time = Math.min(1, (now - t0) / MIN_MS);
      const real = loaded / NEXT_SCREENS.length;
      const value = Math.min(time, real);
      setP(value);
      if (value >= 1) {
        setTimeout(() => go(profile.onboardingDone ? "/story" : "/start/login"), 450);
        return;
      }
      if (!skip.current) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      skip.current = true;
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const calm = typeof window !== "undefined" && prefersReducedMotion();
  const walk = calm ? "none" : undefined;

  return (
    <Stage w={W} h={H} backdrop="/art/splash/sky.png" label="Loading">
      <style>{`
        @keyframes spCloud{to{transform:translateX(-50%)}}
        @keyframes spWalk{0%,100%{transform:translateY(0) rotate(-1.6deg)}25%{transform:translateY(-7px) rotate(0)}50%{transform:translateY(0) rotate(1.6deg)}75%{transform:translateY(-7px) rotate(0)}}
        @keyframes spShadow{0%,100%{transform:scaleX(1);opacity:.32}25%,75%{transform:scaleX(.82);opacity:.2}50%{transform:scaleX(1);opacity:.32}}
        @keyframes spBub{0%{transform:translateY(0) scale(.4);opacity:0}15%{opacity:.9}100%{transform:translateY(-120px) scale(1);opacity:0}}
        @keyframes spDuck{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-3px) rotate(4deg)}}
      `}</style>
      <Art src="/art/splash/sky.png" w={W} h={H} />
      <div style={{ left: 0, top: 0, width: W, height: H, overflow: "hidden", pointerEvents: "none" }} aria-hidden>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1620 * 2,
            height: H,
            display: "flex",
            animation: walk ?? "spCloud 120s linear infinite",
          }}
        >
          {[0, 1].map((i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src="/art/splash/clouds.png" alt="" width={1620} height={H} style={{ flex: "none" }} />
          ))}
        </div>
      </div>
      {/* loading bar */}
      <div
        role="progressbar"
        aria-label="Loading"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(p * 100)}
        style={{
          left: BAR.x,
          top: BAR.y,
          width: BAR.w,
          height: BAR.h,
          borderRadius: 3,
          background: "rgba(255,255,255,.55)",
          boxShadow: "inset 0 0 0 1px rgba(255,255,255,.8)",
        }}
      >
        <i
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `max(7px, ${p * 100}%)`,
            borderRadius: 3,
            background: "linear-gradient(#5fe3f2,#11b6d6 60%,#0a9cc0)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,.55)",
            overflow: "hidden",
          }}
        >
          {!calm && <span className="sp-shine" />}
        </i>
      </div>
      {/* the duck rides the bar */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/art/splash/duck.png"
        alt=""
        width={26}
        height={21}
        aria-hidden
        style={{
          left: BAR.x + p * (BAR.w - 22) - 2,
          top: BAR.y - 17,
          animation: calm ? "none" : "spDuck .6s ease-in-out infinite",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/art/splash/hill.png" alt="" width={W} height={H} aria-hidden style={{ left: 0, top: 0 }} />
      {/* footprints of the walk: soft shadows that squash with each step */}
      {[
        { x: 150, y: 424, w: 130, d: "0s" },
        { x: 340, y: 424, w: 120, d: "-.17s" },
        { x: 510, y: 424, w: 130, d: "-.35s" },
      ].map((s, i) => (
        <i
          key={`sh${i}`}
          aria-hidden
          style={{
            left: s.x,
            top: s.y,
            width: s.w,
            height: 12,
            borderRadius: "50%",
            background: "radial-gradient(closest-side, rgba(30,70,20,.55), rgba(30,70,20,0))",
            animation: calm ? "none" : `spShadow .52s ease-in-out ${s.d} infinite`,
          }}
        />
      ))}
      {/* little dust puffs kicked up by each step */}
      {!calm &&
        [
          { x: 150, d: "0s" },
          { x: 205, d: "-.26s" },
          { x: 345, d: "-.17s" },
          { x: 400, d: "-.43s" },
          { x: 515, d: "-.35s" },
          { x: 575, d: "-.09s" },
        ].map((p, i) => <i key={`dust${i}`} aria-hidden className="sp-dust" style={{ left: p.x, top: 418, animationDelay: p.d }} />)}
      {/* sparkly bubbles drifting up from the meadow */}
      {!calm &&
        [90, 230, 420, 610, 700, 770].map((x, i) => (
          <i
            key={`bub${i}`}
            aria-hidden
            style={{
              left: x,
              top: 330 + (i % 3) * 18,
              width: 10 + (i % 3) * 4,
              height: 10 + (i % 3) * 4,
              borderRadius: "50%",
              background: "radial-gradient(circle at 35% 30%, #fff, rgba(190,240,255,.55) 45%, rgba(120,200,255,.15) 70%)",
              boxShadow: "inset 0 0 0 1px rgba(255,255,255,.7)",
              animation: `spBub ${3 + (i % 3)}s ease-out ${i * 0.7}s infinite`,
            }}
          />
        ))}
      {[
        { src: "dino", x: 118, y: 192, w: 187, h: 240, d: "0s" },
        { src: "boy", x: 309, y: 179, w: 178, h: 254, d: "-.17s" },
        { src: "beaver", x: 474, y: 253, w: 198, h: 180, d: "-.35s" },
      ].map((c) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={c.src}
          src={`/art/splash/${c.src}.png`}
          alt={c.src === "dino" ? "Dino, the explorer and Champ walking off on an adventure" : ""}
          aria-hidden={c.src === "dino" ? undefined : true}
          data-actor="free"
          width={c.w}
          height={c.h}
          style={{
            left: c.x,
            top: c.y,
            transformOrigin: "50% 100%",
            animation: calm ? "none" : `spWalk .52s ease-in-out ${c.d} infinite`,
          }}
        />
      ))}
      <button
        type="button"
        aria-label="Start"
        onClick={() => go(profile.onboardingDone ? "/story" : "/start/login")}
        style={{ left: 0, top: 0, width: W, height: H, background: "transparent", border: 0, cursor: "pointer" }}
      />
    </Stage>
  );
}
