"use client";

import { celebrate, reactAll, useGo } from "@/lib/motion";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Art, Stage, type Rect } from "@/components/stage/Stage";
import { HitButton } from "@/components/stage/HitButton";
import { SCENE_H, SCENE_W } from "@/components/stage/Scene";
import { Toast } from "@/components/stage/Toast";
import { useToast } from "@/components/stage/useToast";
import { useStepGuard } from "@/lib/flow";
import { useProfile } from "@/lib/profile";
import { prefersReducedMotion, say } from "@/lib/speech";
import { Ambient } from "./scenes/Ambient";

const W = 1600;
const H = 720;
const SRC = "/art/age.webp";
/** The prototype's intro: Dino and the explorer arrive and the age tiles fill in (1920 x 1080). */
const INTRO = "/art/scene/age/9e69a26a.mp4";
const art = { src: SRC, w: W, h: H };

const COLS: [number, number][] = [
  [548, 695],
  [727, 873],
  [902, 1053],
];
const ROWS: [number, number][] = [
  [345, 445],
  [463, 563],
];
const TILES = [3, 4, 5, 6, 7, 8].map((age, i) => ({
  age,
  rect: [COLS[i % 3][0], ROWS[Math.floor(i / 3)][0], COLS[i % 3][1], ROWS[Math.floor(i / 3)][1], 26] as Rect,
}));
const SPARKS = ["✨", "⭐", "💛", "🌟"];

export function AgeScreen() {
  const go = useGo();
  const ok = useStepGuard("age");
  const { profile, update } = useProfile();
  const [age, setAge] = useState<number | null>(profile.age);
  const [shake, setShake] = useState(0);
  const [intro, setIntro] = useState(true);
  const [pop, setPop] = useState(0);
  const [burst, setBurst] = useState<{ n: number; x: number; y: number } | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const toast = useToast();

  // play the intro once the screen is shown; any problem simply skips it
  useEffect(() => {
    if (!ok) return;
    const v = video.current;
    if (!v || prefersReducedMotion()) {
      setIntro(false);
      return;
    }
    v.currentTime = 0;
    v.muted = false;
    v.play().catch(() => {
      v.muted = true;
      v.play().catch(() => setIntro(false));
    });
    return () => v.pause();
  }, [ok]);

  useEffect(() => {
    if (!burst) return;
    const t = setTimeout(() => setBurst(null), 950);
    return () => clearTimeout(t);
  }, [burst]);

  if (!ok) return null;

  const finishIntro = () => {
    video.current?.pause();
    setIntro(false);
  };

  const choose = (a: number, r: Rect) => {
    setAge(a);
    update({ age: a });
    setPop((n) => n + 1);
    setBurst((b) => ({ n: (b?.n ?? 0) + 1, x: (r[0] + r[2]) / 2, y: (r[1] + r[3]) / 2 }));
    say(`${a} years old!`, 1.3);
    celebrate(document.getElementById(`age-${a}`), 0.8);
    reactAll("cheer", 150);
    // the picked tile is re-made to replay its pop, which drops focus; put it back so the arrow keys keep working
    requestAnimationFrame(() => document.getElementById(`age-${a}`)?.focus({ preventScroll: true }));
  };

  const move = (i: number, dir: number) => {
    const n = (i + dir + TILES.length) % TILES.length;
    document.getElementById(`age-${TILES[n].age}`)?.focus();
    choose(TILES[n].age, TILES[n].rect);
  };

  const next = () => {
    if (age === null) {
      setShake((n) => n + 1);
      toast.show("Tap your age first: 3, 4, 5, 6, 7 or 8.");
      return;
    }
    video.current?.pause();
    go("/start/promise");
  };

  const hidden: CSSProperties | undefined = intro ? { visibility: "hidden" } : undefined;

  return (
    <Stage w={W} h={H} backdrop={SRC} safe={[350, 0, 1250, H]}>
      <Art src={SRC} w={W} h={H} label="How old are you? Let's find the right adventure for you. Ages 3 to 8." />
      {/* after the intro the friends keep the scene alive */}
      <Ambient w={W} h={H} set="age" />

      <div role="radiogroup" aria-label="Your age" style={{ left: 0, top: 0, width: W, height: H, pointerEvents: "none", ...hidden }}>
        {TILES.map((t, i) => {
          const sel = age === t.age;
          return (
            <HitButton
              key={`${t.age}-${shake}-${sel ? pop : 0}`}
              id={`age-${t.age}`}
              rect={t.rect}
              role="radio"
              label={`${t.age} years`}
              checked={sel}
              art={art}
              tabIndex={sel || (age === null && i === 0) ? 0 : -1}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                  e.preventDefault();
                  move(i, 1);
                } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                  e.preventDefault();
                  move(i, -1);
                }
              }}
              onClick={() => choose(t.age, t.rect)}
              className={[
                shake && age === null ? "shake" : "",
                age === null && !intro ? "age-glow" : "",
                sel && pop ? "age-pop" : "",
              ].join(" ")}
              style={{
                pointerEvents: "auto",
                animationDelay: age === null ? `${i * 0.2}s` : undefined,
                boxShadow: sel ? "0 0 0 6px #ffd23f, 0 0 0 11px #fff, 0 0 28px 12px rgba(255,210,63,.7)" : undefined,
                transform: sel ? "scale(1.06)" : undefined,
                zIndex: sel ? 2 : 1,
              }}
            >
              {sel && (
                <b
                  aria-hidden
                  className="age-tick"
                  style={{
                    position: "absolute",
                    right: -12,
                    top: -12,
                    width: 38,
                    height: 38,
                    borderRadius: 19,
                    background: "#2fb52f",
                    border: "4px solid #fff",
                    color: "#fff",
                    display: "grid",
                    placeItems: "center",
                    fontSize: 22,
                    lineHeight: 1,
                    boxShadow: "0 3px 6px rgba(0,0,0,.3)",
                  }}
                >
                  ✓
                </b>
              )}
            </HitButton>
          );
        })}
      </div>

      {/* a ring of stars bursts from the tile that was tapped */}
      {burst && (
        <div key={burst.n} aria-hidden style={{ left: 0, top: 0, width: W, height: H, pointerEvents: "none", zIndex: 6 }}>
          {Array.from({ length: 10 }, (_, n) => {
            const a = (n / 10) * Math.PI * 2;
            return (
              <i
                key={n}
                className="age-spark"
                style={{
                  left: burst.x - 15,
                  top: burst.y - 15,
                  ["--dx" as string]: `${Math.cos(a) * 140}px`,
                  ["--dy" as string]: `${Math.sin(a) * 90}px`,
                }}
              >
                {SPARKS[n % 4]}
              </i>
            );
          })}
        </div>
      )}

      <HitButton
        rect={[610, 655, 990, 712, 28]}
        label="Next"
        art={art}
        className={age !== null ? "pulse-go" : ""}
        onClick={next}
        style={hidden}
      />

      {/* intro video; tap anywhere to skip it */}
      <div
        className="scene-box"
        aria-hidden
        style={{
          transform: `scale(${W / SCENE_W}, ${H / SCENE_H})`,
          opacity: intro ? 1 : 0,
          transition: "opacity .45s",
          zIndex: 8,
        }}
      >
        <video
          ref={video}
          src={INTRO}
          playsInline
          preload="auto"
          onEnded={finishIntro}
          onError={finishIntro}
          style={{ position: "absolute", inset: 0, width: SCENE_W, height: SCENE_H, display: "block", objectFit: "cover" }}
        />
      </div>
      {intro && (
        <button
          type="button"
          aria-label="Skip the animation"
          onClick={finishIntro}
          style={{ left: 0, top: 0, width: W, height: H, border: 0, background: "transparent", cursor: "pointer", zIndex: 9 }}
        />
      )}
      <Toast {...toast} top={40} size={28} />
    </Stage>
  );
}
