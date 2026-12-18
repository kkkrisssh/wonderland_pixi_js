"use client";

import { sparkle, useGo } from "@/lib/motion";
import { useEffect, useRef, useState } from "react";
import { Art, Stage, type Rect } from "@/components/stage/Stage";
import { HitButton } from "@/components/stage/HitButton";
import { useStepGuard } from "@/lib/flow";
import { useProfile } from "@/lib/profile";
import { Ambient } from "./scenes/Ambient";

const W = 1672;
const H = 941;
const PAGE = "/art/promise.webp";
const POP = "/art/promise-popup.webp";
const page = { src: PAGE, w: W, h: H };
const pop = { src: POP, w: W, h: H };

/** The art shows the switch ON; this paints the OFF look over it. */
function OffSwitch({ rect }: { rect: Rect }) {
  const [x1, y1, x2, y2] = rect;
  const k = y2 - y1 - 14;
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        left: x1,
        top: y1,
        width: x2 - x1,
        height: y2 - y1,
        borderRadius: 999,
        pointerEvents: "none",
        background: "linear-gradient(#aeb8c6,#cfd7e2)",
        border: "4px solid #fff",
        boxShadow: "inset 0 3px 6px rgba(0,0,0,.25), 0 2px 4px rgba(0,0,0,.15)",
      }}
    >
      <span
        style={{
          position: "absolute",
          left: 3,
          top: "50%",
          width: k,
          height: k,
          transform: "translateY(-50%)",
          borderRadius: "50%",
          background: "radial-gradient(circle at 40% 35%,#fff,#e9edf2 70%,#cdd5df)",
          boxShadow: "0 3px 6px rgba(0,0,0,.3)",
        }}
      />
    </div>
  );
}

export function PromiseScreen() {
  const go = useGo();
  const ok = useStepGuard("promise");
  const { profile, update } = useProfile();
  const [open, setOpen] = useState(false);
  const gotIt = useRef<HTMLButtonElement>(null);
  const cont = useRef<HTMLDivElement>(null);
  /** The button that opened the pop-up; focus goes back to it when the pop-up closes. */
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) {
      // the page is no longer inert now, so focus can return to where it was
      opener.current?.focus({ preventScroll: true });
      opener.current = null;
      return;
    }
    const t = setTimeout(() => gotIt.current?.focus(), 60);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", key);
    };
  }, [open]);

  if (!ok) return null;
  const on = profile.photoTasks;

  const finish = () => {
    update({ promiseSeen: true });
    go("/start/ready");
  };

  return (
    <Stage w={W} h={H} backdrop={PAGE} safe={[100, 0, 1570, H]}>
      <div ref={cont} inert={open} style={{ left: 0, top: 0, width: W, height: H, isolation: "isolate" }}>
        <Art
          src={PAGE}
          w={W}
          h={H}
          label="A promise to grown-ups: Photo Tasks help your child learn by finding, photographing and collecting real-world objects."
        />
        <HitButton
          rect={[198, 792, 622, 865, 36]}
          role="switch"
          label="Photo Tasks"
          checked={on}
          art={page}
          onClick={(e) => {
            update({ photoTasks: !on });
            if (!on) sparkle(e.currentTarget, 1.2);
          }}
        />
        {!on && <OffSwitch rect={[501, 799, 605, 859]} />}
        <HitButton
          rect={[658, 792, 1030, 862, 35]}
          label="See how it works"
          art={page}
          onClick={(e) => {
            opener.current = e.currentTarget;
            setOpen(true);
          }}
        />
        <HitButton
          rect={[1066, 782, 1482, 870, 44]}
          label="Continue"
          art={page}
          onClick={(e) => {
            opener.current = e.currentTarget;
            setOpen(true);
          }}
        />
        {/* the friends breathe and sway, the clock wiggles, the heart beats, the shield shines */}
        <Ambient set="promise" w={W} h={H} />
      </div>

      {/* How Photo Tasks Work */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="How Photo Tasks Work"
        // inert (not aria-hidden) so a focused button inside never ends up hidden from screen readers
        inert={!open}
        style={{
          left: 0,
          top: 0,
          width: W,
          height: H,
          zIndex: 20,
          opacity: open ? 1 : 0,
          visibility: open ? "visible" : "hidden",
          transition: open ? "opacity .28s ease" : "opacity .28s ease, visibility 0s .28s",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: open ? "scale(1)" : "scale(.72) translateY(40px)",
            transformOrigin: "50% 45%",
            transition: open ? "transform .62s cubic-bezier(.2,1.65,.35,1)" : "transform .25s ease-in",
          }}
        >
          <Art src={POP} w={W} h={H} />
          {!on && <OffSwitch rect={[515, 790, 612, 842]} />}
          <HitButton rect={[1278, 240, 1358, 320, 40]} label="Close" art={pop} onClick={() => setOpen(false)} />
          <HitButton rect={[475, 645, 780, 725, 40]} label="Back" art={pop} onClick={() => setOpen(false)} />
          <button
            ref={gotIt}
            type="button"
            className="hit"
            aria-label="Got it"
            onClick={finish}
            style={{ left: 820, top: 640, width: 380, height: 90, borderRadius: 45 }}
          >
            <i
              style={{
                borderRadius: "inherit",
                backgroundImage: `url(${POP})`,
                backgroundSize: `${W}px ${H}px`,
                backgroundPosition: `-820px -640px`,
              }}
            />
          </button>
        </div>
      </div>
    </Stage>
  );
}
