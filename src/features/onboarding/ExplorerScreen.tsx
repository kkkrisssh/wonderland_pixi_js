"use client";

import { celebrate, react, useGo } from "@/lib/motion";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Art, Stage, type Rect } from "@/components/stage/Stage";
import { HitButton } from "@/components/stage/HitButton";
import { Scene } from "@/components/stage/Scene";
import { Toast } from "@/components/stage/Toast";
import { Ambient } from "./scenes/Ambient";
import { useToast } from "@/components/stage/useToast";
import { useStepGuard } from "@/lib/flow";
import { type Explorer, useProfile } from "@/lib/profile";
import { say } from "@/lib/speech";

const W = 1625;
const H = 968;
const SRC = "/art/explorer.webp";
const IMG = "/art/scene/explorer/";

/** Design pixels (1625 x 968) to prototype stage units (1920 x 1080). */
const fx = (x: number) => (x * 1920) / W;
const fy = (y: number) => (y * 1080) / H;
const box = (r: Rect): CSSProperties => ({ left: fx(r[0]), top: fy(r[1]), width: fx(r[2] - r[0]), height: fy(r[3] - r[1]) });

const CARDS: {
  id: Explorer;
  k: "g" | "b";
  label: string;
  body: Rect;
  tab: Rect;
  pitch: number;
  /** animated cut-outs, in stage units relative to the card */
  fig: { body: [number, number, number, number]; arm: [number, number, number, number]; armOrigin: string; src: string; armSrc: string };
}[] = [
  {
    id: "girl",
    k: "g",
    label: "Girl explorer",
    body: [279, 241, 690, 802, 46],
    tab: [377, 189, 593, 272, 42],
    pitch: 1.5,
    fig: { body: [74, 28, 352, 575], arm: [74, 177, 136, 132], armOrigin: "87.7% 82%", src: "61082771.webp", armSrc: "7e920281.webp" },
  },
  {
    id: "boy",
    k: "b",
    label: "Boy explorer",
    body: [940, 238, 1351, 794, 46],
    tab: [1044, 189, 1259, 272, 42],
    pitch: 1.15,
    fig: { body: [52, 36, 334, 566], arm: [52, 161, 118, 125], armOrigin: "85.5% 89%", src: "92db4eee.webp", armSrc: "e42ab8d3.webp" },
  },
];

const BUTTERFLIES = ["970dc9ad", "2e728f66", "f0b47845", "4a3d1a62", "0ced2dca"];

/**
 * Choose Your Explorer: both explorers bob and wave, say "Hi!", Dino sways, the sun smiles,
 * birds cross the sky and butterflies flutter. Picking one makes it pop and wave big.
 */
export function ExplorerScreen() {
  const go = useGo();
  const ok = useStepGuard("explorer");
  const { profile, update } = useProfile();
  const [picked, setPicked] = useState<Explorer | null>(profile.explorer);
  const [hi, setHi] = useState<{ id: Explorer; n: number } | null>(null);
  const [shake, setShake] = useState(0);
  const toast = useToast();
  const hiTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(hiTimer.current), []);
  if (!ok) return null;

  const pick = (c: (typeof CARDS)[number]) => {
    setPicked(c.id);
    update({ explorer: c.id });
    setHi((h) => ({ id: c.id, n: (h?.n ?? 0) + 1 }));
    clearTimeout(hiTimer.current);
    hiTimer.current = setTimeout(() => setHi(null), 1700);
    say("Hi! Let's explore!", c.pitch);
    // the chosen explorer jumps and spins, the other one hops along, Dino giggles
    window.setTimeout(() => {
      const q = (s: string) => document.querySelector(s);
      celebrate(q(`#explorer .excard.${c.k}`), 1);
      react(q(`#explorer .excard.${c.k} .exbob`), "spin");
      react(q(`#explorer .excard.${c.k === "g" ? "b" : "g"} .exbob`), "hop", 260);
      react(q("#explorer .exdino"), "giggle", 140);
    }, 60);
  };

  const next = () => {
    if (!picked) {
      setShake((n) => n + 1);
      toast.show("Pick the girl or the boy explorer.");
      return;
    }
    go("/start/nickname");
  };

  return (
    <Stage w={W} h={H} backdrop={SRC} safe={[240, 150, 1400, H]}>
      <Art src={SRC} w={W} h={H} label="Choose your explorer! Girl or boy, with Dino in the middle." />

      <Scene w={W} h={H} id="explorer" className={picked ? "ok" : ""}>
        <div className="hz exl exsky" style={{ left: 0, top: 0, width: 1920, height: 1080 }}>
          <div className="exsun" style={{ left: 1366, top: 6, width: 200, height: 200 }}>
            <i className="exrays" />
            <i className="exglow" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={IMG + "f0bcb4ee.webp"} alt="" />
          </div>
          {["b1", "b2", "b3"].map((b) => (
            <div key={b} className={`exbird ${b}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={IMG + "66129ded.webp"} alt="" />
            </div>
          ))}
        </div>

        {CARDS.map((c) => {
          const sel = picked === c.id;
          const waving = hi?.id === c.id;
          const cls = ["hz exl excard", c.k, sel && "sel", picked && !sel && "dim", waving && "pop hi", shake && !picked && "shake"]
            .filter(Boolean)
            .join(" ");
          const [bx, by, bw, bh] = c.fig.body;
          const [ax, ay, aw, ah] = c.fig.arm;
          return (
            <div key={`${c.id}-${shake}-${waving ? hi?.n : 0}`} className={cls} style={box(c.body)}>
              <div className="hz exl exbob" style={{ left: 0, top: 0, width: "100%", height: "100%" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="hz exl exbody" src={IMG + c.fig.src} alt="" style={{ left: bx, top: by, width: bw, height: bh }} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="hz exl exarm"
                  src={IMG + c.fig.armSrc}
                  alt=""
                  style={{ left: ax, top: ay, width: aw, height: ah, transformOrigin: c.fig.armOrigin }}
                />
              </div>
            </div>
          );
        })}

        {/* the Girl / Boy name tabs stay on top of the repainted cards */}
        {CARDS.map((c) => (
          <i
            key={`tab-${c.id}`}
            className="hz exl"
            style={{
              ...box(c.tab),
              borderRadius: 42,
              zIndex: 2,
              backgroundImage: `url(${SRC})`,
              backgroundSize: "1920px 1080px",
              backgroundPosition: `${-fx(c.tab[0])}px ${-fy(c.tab[1])}px`,
            }}
          />
        ))}

        <div className="hz exl exdino" style={{ left: 788, top: 506, width: 352, height: 400 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={IMG + "295fba41.webp"} alt="" />
        </div>

        <div className="hz exl exfly" style={{ left: 0, top: 0, width: 1920, height: 1080 }}>
          <div className={`exhi g ${hi?.id === "girl" ? "now" : ""}`} key={`hg${hi?.id === "girl" ? hi.n : 0}`}>
            <span>Hi!</span>
          </div>
          <div className={`exhi b ${hi?.id === "boy" ? "now" : ""}`} key={`hb${hi?.id === "boy" ? hi.n : 0}`}>
            <span>Hi!</span>
          </div>
          {BUTTERFLIES.map((b, i) => (
            <div key={b} className={`exbf f${i + 1}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${IMG}${b}.webp`} alt="" />
            </div>
          ))}
        </div>
      </Scene>
      <Ambient set="explorerTitle" w={W} h={H} />

      {CARDS.map((c) => {
        const x1 = Math.min(c.body[0], c.tab[0]);
        const y1 = Math.min(c.body[1], c.tab[1]);
        const x2 = Math.max(c.body[2], c.tab[2]);
        const y2 = Math.max(c.body[3], c.tab[3]);
        return (
          <button
            key={c.id}
            type="button"
            className="hit bare"
            aria-pressed={picked === c.id}
            aria-label={c.label}
            onClick={() => pick(c)}
            style={{ left: x1, top: y1, width: x2 - x1, height: y2 - y1, borderRadius: 46, zIndex: 4 }}
          />
        );
      })}
      <HitButton
        rect={[614, 814, 1002, 922, 54]}
        label="Next"
        art={{ src: SRC, w: W, h: H }}
        className={picked ? "pulse-go" : ""}
        onClick={next}
      />
      <Toast {...toast} top={100} size={34} />
    </Stage>
  );
}
