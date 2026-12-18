"use client";

import { celebrate, reactAll, useGo } from "@/lib/motion";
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
const SRC = "/art/photo-tasks.webp";
const art = { src: SRC, w: W, h: H };

/**
 * Photo Learning Tasks (screen 07b). The prototype does not link to it from the
 * Promise screen, so it is not in the main flow yet; it opens at /start/photo-tasks
 * once the Promise has been seen (see the "photo-tasks" guard in lib/flow.ts).
 * Frontend only: no camera is opened.
 */
export function PhotoTasksScreen() {
  const go = useGo();
  const { update } = useProfile();
  const toast = useToast(1500);
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  // like every other step: a fresh visitor goes to their furthest step, a finished child to /story
  const ok = useStepGuard("photo-tasks");
  if (!ok) return null;

  return (
    <Stage w={W} h={H} backdrop={SRC} safe={[100, 0, 1570, H]}>
      <Art
        src={SRC}
        w={W}
        h={H}
        label="Photo Learning Tasks: turn everyday discoveries into learning fun. Find, snap, collect. Camera access is optional and parent-controlled."
      />
      <HitButton
        rect={[303, 810, 675, 912, 50]}
        label="Not now"
        art={art}
        onClick={() => {
          update({ photoTasks: false });
          go("/start/ready");
        }}
      />
      <HitButton
        rect={[695, 805, 1382, 915, 54]}
        label="Enable Photo Tasks"
        art={art}
        className="pulse-go"
        onClick={() => {
          update({ photoTasks: true });
          celebrate({ x: window.innerWidth / 2, y: window.innerHeight * 0.8 }, 1.2);
          reactAll("cheer", 140);
          toast.show("Photo Tasks on!", true);
          clearTimeout(t.current);
          t.current = setTimeout(() => go("/start/ready"), 1100);
        }}
      />
      {/* the friends breathe and sway, the clock wiggles, the heart beats, the phone and shelf twinkle */}
      <Ambient set="photo" w={W} h={H} />
      <Toast {...toast} top={120} size={36} />
    </Stage>
  );
}
