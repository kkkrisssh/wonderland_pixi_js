"use client";

import { useEffect } from "react";
import { celebrate, reactAll, useGo } from "@/lib/motion";
import { Art, Stage } from "@/components/stage/Stage";
import { HitButton } from "@/components/stage/HitButton";
import { useStepGuard } from "@/lib/flow";
import { useProfile } from "@/lib/profile";
import { Ambient } from "./scenes/Ambient";

const W = 1600;
const H = 720;
const SRC = "/art/allset.webp";

export function ReadyScreen() {
  const go = useGo();
  const ok = useStepGuard("ready");
  const { profile, update } = useProfile();

  // confetti cannons from both corners as the screen opens, then again every few seconds
  useEffect(() => {
    if (!ok) return;
    const fire = () => {
      celebrate({ x: window.innerWidth * 0.08, y: window.innerHeight * 0.95 }, 1);
      celebrate({ x: window.innerWidth * 0.92, y: window.innerHeight * 0.95 }, 1);
      reactAll("cheer", 160);
    };
    const first = window.setTimeout(fire, 900);
    const again = window.setInterval(fire, 6500);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(again);
    };
  }, [ok]);

  if (!ok) return null;
  const name = profile.nickname.trim() || "kid";

  return (
    <Stage w={W} h={H} backdrop={SRC} safe={[400, 20, 1200, H]}>
      <Art src={SRC} w={W} h={H} label="You're all set! A world of fun and learning is waiting for you." />
      {/* the child's own name on the welcome board */}
      <div
        style={{
          left: 706,
          top: 538,
          width: 186,
          height: 56,
          borderRadius: 22,
          background: "radial-gradient(ellipse at 50% 45%, #fdf3e2 0%, #f8e8cf 100%)",
          display: "grid",
          placeItems: "center",
          color: "#21190f",
          fontWeight: 800,
          fontSize: name.length > 9 ? 30 : 40,
          lineHeight: 1,
          overflow: "hidden",
          whiteSpace: "nowrap",
        }}
        aria-label={`Welcome, ${name}`}
      >
        <span className="sr-only">{name}</span>
        <span aria-hidden className="wl-letters">
          {[...name].map((ch, i) => (
            <b key={i} style={{ animationDelay: `${1.1 + i * 0.08}s` }}>
              {ch === " " ? " " : ch}
            </b>
          ))}
        </span>
      </div>
      <HitButton
        rect={[622, 632, 948, 690, 40]}
        label="Get Started"
        art={{ src: SRC, w: W, h: H }}
        onClick={() => {
          update({ onboardingDone: true });
          go("/story");
        }}
        className="pulse-go"
      />
      {/* the friends cheer, lanterns glow, the logo twinkles, butterflies and birds fly by */}
      <Ambient set="allset" w={W} h={H} />
    </Stage>
  );
}
