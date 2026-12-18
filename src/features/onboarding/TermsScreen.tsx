"use client";

import { celebrate, reactAll, useGo } from "@/lib/motion";
import { useRef, useState } from "react";
import { Art, Stage } from "@/components/stage/Stage";
import { HitButton } from "@/components/stage/HitButton";
import { Scene } from "@/components/stage/Scene";
import { Toast } from "@/components/stage/Toast";
import { useToast } from "@/components/stage/useToast";
import { useStepGuard } from "@/lib/flow";
import { useProfile } from "@/lib/profile";
import { DocDialog } from "./DocDialog";
import { type DocKey, LAST_UPDATED, TERMS_LEAD, TERMS_SECTIONS } from "./docs";
import { TERMS_SCENE } from "./scenes/sceneHtml";
import { useTermsSparkles } from "./scenes/useTermsSparkles";

const W = 1600;
const H = 720;
const SRC = "/art/terms.webp";
/** The prototype's plate without the friends; patched under them while they move. */
const PLATE = "/art/scene/terms/2a522322.webp";
const CREAM = "#fbf8f1";
const INK = "#0a1a5c";

export function TermsScreen() {
  const go = useGo();
  const ok = useStepGuard("terms");
  const { profile, update } = useProfile();
  const [agreed, setAgreed] = useState(!!profile.termsAcceptedAt);
  const [doc, setDoc] = useState<DocKey | null>(null);
  const [nudge, setNudge] = useState(0);
  const toast = useToast();
  const scene = useRef<HTMLElement>(null);
  useTermsSparkles(scene, ok);
  if (!ok) return null;

  const agree = () => {
    if (!agreed) {
      setNudge((n) => n + 1);
      toast.show("Please tick the box to agree first.");
      return;
    }
    update({ termsAcceptedAt: profile.termsAcceptedAt ?? new Date().toISOString() });
    go("/start/welcome");
  };

  return (
    <>
      <Stage w={W} h={H} backdrop={SRC} safe={[440, 90, 1160, H]}>
        <Art src={SRC} w={W} h={H} label="Terms and Conditions card held by Champ, Dino and the explorer" />
        {/* the friends pop up behind the card, breathe, blink and smile; Dino's book sparkles; birds, butterflies and the sun move */}
        <Scene w={W} h={H} id="terms" html={TERMS_SCENE} sectionRef={scene} style={{ ["--tpl" as string]: `url(${PLATE})` }} />

        {/* the terms text: real text that scrolls inside the card */}
        <div
          role="region"
          aria-label="Terms and Conditions"
          tabIndex={0}
          style={{
            left: 560,
            top: 436,
            width: 492,
            height: 118,
            background: CREAM,
            overflowY: "auto",
            padding: "2px 14px 2px 14px",
            color: INK,
            fontWeight: 700,
            fontSize: 14.5,
            lineHeight: 1.25,
            scrollbarWidth: "thin",
            scrollbarColor: "#3b4fb5 #e9e4d8",
            borderRadius: 10,
          }}
        >
          <p style={{ margin: "2px 0 6px" }}>{TERMS_LEAD}</p>
          {TERMS_SECTIONS.map((s) => (
            <div key={s.h}>
              <h4 style={{ margin: "6px 0 1px", color: "#1f3fb5", fontSize: 14.5, fontWeight: 800 }}>{s.h}</h4>
              <p style={{ margin: 0 }}>{s.p}</p>
            </div>
          ))}
          <p style={{ margin: "8px 0 2px", fontSize: 12.5, opacity: 0.75 }}>{LAST_UPDATED}</p>
        </div>

        {/* parent tick box */}
        <label
          key={nudge}
          className={`tap-zone ${nudge ? "shake" : ""}`}
          style={{
            left: 520,
            top: 553,
            width: 552,
            height: 46,
            background: "#fffaf0",
            borderRadius: 16,
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "0 16px 0 14px",
            cursor: "pointer",
            color: INK,
            fontWeight: 700,
            fontSize: 14.5,
            lineHeight: 1.15,
          }}
        >
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => {
              setAgreed(e.target.checked);
              // the friends cheer when the grown-up agrees
              if (e.target.checked) {
                celebrate(e.target, 0.7);
                reactAll("cheer", 140);
              }
            }}
            style={{ position: "absolute", opacity: 0, width: 32, height: 32, left: 14, margin: 0, cursor: "pointer" }}
          />
          <span
            aria-hidden
            style={{
              flex: "none",
              width: 30,
              height: 26,
              borderRadius: 8,
              border: "3px solid #2a45c4",
              background: agreed ? "#2a45c4" : "#fff",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              fontSize: 20,
              lineHeight: 1,
            }}
          >
            {agreed ? "✓" : ""}
          </span>
          I am a parent or guardian and agree to the Terms &amp; Conditions and Privacy Policy.
        </label>

        <HitButton rect={[622, 595, 815, 617, 6]} label="Full Terms & Conditions" onClick={() => setDoc("terms")} />
        <HitButton rect={[850, 595, 968, 617, 6]} label="Privacy Policy" onClick={() => setDoc("privacy")} />

        {agreed ? (
          <button type="button" className="go-btn" style={{ left: 568, top: 620, width: 462, height: 50, borderRadius: 26, fontSize: 31 }} onClick={agree}>
            Agree &amp; Continue
          </button>
        ) : (
          <HitButton rect={[568, 620, 1030, 670, 26]} label="Agree & Continue" disabled={false} onClick={agree} />
        )}
        <Toast {...toast} top={60} size={30} />
      </Stage>
      <DocDialog doc={doc} onClose={() => setDoc(null)} onSwitch={setDoc} />
    </>
  );
}
