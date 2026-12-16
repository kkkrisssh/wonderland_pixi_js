"use client";

import { reactAll, useGo } from "@/lib/motion";
import { useEffect, useRef } from "react";
import { Art, Stage } from "@/components/stage/Stage";
import { HitButton } from "@/components/stage/HitButton";
import { Toast } from "@/components/stage/Toast";
import { useToast } from "@/components/stage/useToast";
import { useStepGuard } from "@/lib/flow";
import { useProfile } from "@/lib/profile";
import { Ambient } from "./scenes/Ambient";

const W = 1672;
const H = 941;
const SRC = "/art/login.webp";
const art = { src: SRC, w: W, h: H };

export function LoginScreen() {
  const nav = useGo();
  const ok = useStepGuard("login");
  const { update } = useProfile();
  const toast = useToast(1600);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  // the friends say hello as the screen opens
  useEffect(() => {
    if (!ok) return;
    const t = window.setTimeout(() => reactAll("hop", 180), 1000);
    return () => window.clearTimeout(t);
  }, [ok]);
  if (!ok) return null;

  const go = (signIn: "guest" | "google") => {
    update({ signIn });
    nav("/start/terms");
  };

  return (
    <Stage w={W} h={H} backdrop={SRC} safe={[120, 0, 1620, H]}>
      <Art
        src={SRC}
        w={W}
        h={H}
        label="ABCD Wonderland. Continue your learning journey. Continue with Google, or continue as guest. Your progress is safe and can be resumed later."
      />
      {/* Frontend only for now: Google sign-in is a dummy that carries on as a guest. */}
      <HitButton
        rect={[928, 376, 1576, 473, 60]}
        label="Continue with Google"
        art={art}
        onClick={() => {
          toast.show("Google sign-in is coming soon. Continuing as a guest.");
          update({ signIn: "guest" });
          clearTimeout(timer.current);
          timer.current = setTimeout(() => nav("/start/terms"), 1500);
        }}
      />
      <HitButton rect={[926, 561, 1577, 662, 60]} label="Continue as Guest" art={art} onClick={() => go("guest")} />
      {/* the friends bob and wave, the logo twinkles, butterflies and birds fly by */}
      <Ambient set="login" w={W} h={H} />
      <Toast {...toast} top={90} size={34} />
    </Stage>
  );
}
