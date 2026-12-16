"use client";

import { reactAll, sparkle, useGo } from "@/lib/motion";
import { useEffect, useRef, useState } from "react";
import { Art, Stage } from "@/components/stage/Stage";
import { HitButton } from "@/components/stage/HitButton";
import { Scene } from "@/components/stage/Scene";
import { useStepGuard } from "@/lib/flow";
import { prefersReducedMotion } from "@/lib/speech";
import { WELCOME_SCENE } from "./scenes/sceneHtml";

const W = 1600;
const H = 720;
const SRC = "/art/welcome.webp";
/** The prototype's plate without the friends; patched under them while they move. */
const PLATE = "/art/scene/welcome/5a88ac09.webp";

/**
 * Welcome: Champ hops, Dino sways, the explorer bobs, butterflies flutter, leaves drift and the
 * flowers sway. "Let's Go" opens the gate doors and zooms through them (as in the prototype).
 */
export function WelcomeScreen() {
  const go = useGo();
  const ok = useStepGuard("welcome");
  const [phase, setPhase] = useState<"idle" | "open" | "zoom">("idle");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const letsGo = () => {
    if (phase !== "idle") return;
    if (prefersReducedMotion()) {
      go("/start/explorer");
      return;
    }
    // the friends jump with excitement, the gate opens, then the camera rushes through it
    reactAll("cheer", 90);
    sparkle({ x: window.innerWidth / 2, y: window.innerHeight * 0.42 }, 2);
    setPhase("open");
    timers.current.push(
      setTimeout(() => setPhase("zoom"), 520),
      setTimeout(() => go("/start/explorer"), 1250),
    );
  };

  if (!ok) return null;

  const cls = phase === "open" ? "wopen" : phase === "zoom" ? "wopen wzoom" : "";

  return (
    <Stage w={W} h={H} backdrop={SRC} safe={[330, 0, 1270, H]}>
      {/* the zoom is applied to this wrapper so the art, the friends and the button move together */}
      <div className={phase === "zoom" ? "wzoom-wrap" : undefined} style={{ left: 0, top: 0, width: W, height: H }}>
        <Art src={SRC} w={W} h={H} label="Welcome to Wonderland with Champ, Dino and the explorer" />
        <Scene w={W} h={H} id="welcome" html={WELCOME_SCENE} className={cls} style={{ ["--wpl" as string]: `url(${PLATE})` }} />
        <HitButton
          rect={[552, 555, 1018, 668, 56]}
          label="Let's Go"
          art={{ src: SRC, w: W, h: H }}
          onClick={letsGo}
          disabled={phase !== "idle"}
        />
      </div>
    </Stage>
  );
}
