"use client";

import { react, sparkle, useGo } from "@/lib/motion";
import { useState } from "react";
import { Art, Stage, type Rect } from "@/components/stage/Stage";
import { HitButton } from "@/components/stage/HitButton";
import { Scene } from "@/components/stage/Scene";
import { Toast } from "@/components/stage/Toast";
import { useToast } from "@/components/stage/useToast";
import { useStepGuard } from "@/lib/flow";
import { useProfile } from "@/lib/profile";
import { NICKNAME_SCENE } from "./scenes/sceneHtml";
import { Ambient } from "./scenes/Ambient";

const W = 1600;
const H = 720;
const SRC = "/art/nickname.webp";
const MAX = 14;
/** The prototype's plate without Dino and the explorer; patched under them while they move. */
const PLATE = "/art/scene/nickname/d75a4320.webp";

const CHIPS: { name: string; rect: Rect }[] = [
  { name: "Leo", rect: [490, 598, 597, 632, 17] },
  { name: "Max", rect: [618, 598, 725, 632, 17] },
  { name: "Neo", rect: [746, 598, 853, 632, 17] },
  { name: "Lily", rect: [875, 598, 982, 632, 17] },
  { name: "Milo", rect: [1003, 598, 1110, 632, 17] },
];

export function NicknameScreen() {
  const go = useGo();
  const ok = useStepGuard("nickname");
  const { profile, update } = useProfile();
  const [name, setName] = useState(profile.nickname);
  const [shake, setShake] = useState(0);
  const toast = useToast();
  if (!ok) return null;

  const clean = name.trim();
  const next = () => {
    if (!clean) {
      setShake((n) => n + 1);
      toast.show("Type your name first.");
      return;
    }
    update({ nickname: clean });
    go("/start/age");
  };

  return (
    <Stage w={W} h={H} backdrop={SRC} safe={[470, 20, 1290, H]}>
      <Art src={SRC} w={W} h={H} label="What's your nickname? Ask a grown-up to help you." />
      {/* Dino taps the pencil, the explorer beckons, "Type your name!" pops up; sun, birds, butterflies and flowers move */}
      <Scene
        w={W}
        h={H}
        id="nickname"
        html={NICKNAME_SCENE}
        className={clean ? "named" : ""}
        style={{ ["--npl" as string]: `url(${PLATE})` }}
      />
      <Ambient set="nicknameTitle" w={W} h={H} />

      <form
        key={shake}
        className={shake ? "shake" : ""}
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
        style={{ left: 606, top: 536, width: 332, height: 52 }}
      >
        <input
          aria-label="Your nickname"
          value={name}
          maxLength={MAX}
          autoComplete="off"
          autoCapitalize="words"
          spellCheck={false}
          enterKeyHint="next"
          placeholder="Enter your nickname"
          onChange={(e) => {
            // Dino nods along with every letter and the pencil sparkles
            if (e.target.value.length > name.length) {
              react(document.querySelector("#nickname .nkch.d"), "nod");
              sparkle(e.target, 0.5);
            }
            setName(e.target.value);
          }}
          style={{
            width: "100%",
            height: "100%",
            border: 0,
            outline: "none",
            background: "#fbfdfb",
            borderRadius: 24,
            padding: "0 14px",
            color: "#3b4852",
            fontFamily: "inherit",
            fontWeight: 700,
            fontSize: 27,
          }}
          onFocus={(e) => (e.currentTarget.style.boxShadow = "0 0 0 5px #ffd54a")}
          onBlur={(e) => (e.currentTarget.style.boxShadow = "none")}
        />
      </form>

      {CHIPS.map((c) => {
        const sel = clean.toLowerCase() === c.name.toLowerCase();
        return (
          <HitButton
            key={c.name}
            rect={c.rect}
            label={c.name}
            pressed={sel}
            art={{ src: SRC, w: W, h: H }}
            onClick={(e) => {
              setName(c.name);
              sparkle(e.currentTarget, 1);
              react(document.querySelector("#nickname .nkch.e"), "hop");
              react(document.querySelector("#nickname .nkch.d"), "giggle", 150);
            }}
            style={sel ? { boxShadow: "0 0 0 5px #ffd23f, 0 0 0 9px #fff" } : undefined}
          />
        );
      })}

      {clean ? (
        <button type="button" className="go-btn" style={{ left: 618, top: 640, width: 230, height: 46, borderRadius: 24, fontSize: 30 }} onClick={next}>
          Next
        </button>
      ) : (
        <HitButton rect={[618, 642, 848, 684, 22]} label="Next" art={{ src: SRC, w: W, h: H }} onClick={next} />
      )}
      <Toast {...toast} top={40} size={28} />
    </Stage>
  );
}
