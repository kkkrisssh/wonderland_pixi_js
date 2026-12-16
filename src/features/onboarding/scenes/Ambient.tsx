"use client";

import { type CSSProperties } from "react";

/**
 * Living-picture layer for screens whose prototype page is a single painting
 * (Login, Age after its intro, Promise, Photo Tasks, You're All Set).
 *
 * It uses the same tricks as the prototype's animated screens:
 * - "live" pieces: a soft-edged piece of the painting itself that breathes, sways,
 *   waves or pulses on top of the original, so a character moves without a cut-out;
 * - butterflies and birds drawn in SVG, flying on the prototype's flight paths;
 * - twinkles, sun rays and a light sweep across shiny things.
 * Everything is decorative and switched off for reduced motion (see scenes.css).
 */

type Box = [number, number, number, number];
type Move = "breathe" | "bob" | "sway" | "wave" | "pulse" | "tick" | "float" | "nod" | "title";

interface Live {
  r: Box;
  m: Move;
  /** transform origin, default bottom centre */
  o?: string;
  dur?: number;
  delay?: number;
  /** strength, 1 = default */
  k?: number;
  /** a character: it reacts when tapped and acts on its own now and then */
  actor?: boolean;
}
interface Fly {
  x: number;
  y: number;
  s: number;
  c: number;
  path?: 1 | 2;
  dur?: number;
  delay?: number;
}
interface Bird {
  y: number;
  s: number;
  c: number;
  dur: number;
  delay: number;
}
interface Glint {
  x: number;
  y: number;
  s: number;
  delay: number;
}
interface Shine {
  r: Box;
  radius: number;
  delay?: number;
}

interface AmbientSet {
  src: string;
  w: number;
  h: number;
  live?: Live[];
  flies?: Fly[];
  birds?: Bird[];
  glints?: Glint[];
  shines?: Shine[];
  rays?: { x: number; y: number; d: number }[];
}

const WINGS: [string, string][] = [
  ["#ff8fc8", "#c45bd6"],
  ["#ffd75a", "#ff8a3d"],
  ["#9be7ff", "#5b8cff"],
  ["#c9a3ff", "#ff7eb6"],
  ["#ffe36b", "#ff9a3d"],
];
const BIRDS: [string, string][] = [
  ["#7fd0ff", "#3a8fd8"],
  ["#ffd36b", "#f29a2e"],
  ["#ff9ec2", "#e0568c"],
];

const SETS: Record<string, AmbientSet> = {
  nicknameTitle: {
    src: "/art/nickname.webp",
    w: 1600,
    h: 720,
    live: [{ r: [530, 20, 1080, 215], m: "title" }],
    shines: [{ r: [540, 30, 1070, 205], radius: 60, delay: 1.6 }],
  },
  explorerTitle: {
    src: "/art/explorer.webp",
    w: 1625,
    h: 968,
    live: [{ r: [490, 10, 1140, 210], m: "title" }],
    shines: [{ r: [500, 20, 1130, 200], radius: 60, delay: 1.6 }],
  },
  login: {
    src: "/art/login.webp",
    w: 1672,
    h: 941,
    live: [
      { r: [40, 420, 360, 830], m: "bob", dur: 2.6, actor: true },
      { r: [300, 330, 660, 870], m: "sway", dur: 2.9, delay: 0.4, actor: true },
      { r: [580, 360, 920, 840], m: "breathe", dur: 2.3, delay: 0.8, k: 1.3, actor: true },
      { r: [330, 520, 440, 640], m: "wave", o: "70% 90%", dur: 3.2, delay: 0.6 },
      { r: [820, 470, 905, 560], m: "wave", o: "15% 85%", dur: 3.6, delay: 1.4, k: 0.7 },
      { r: [1420, 90, 1650, 230], m: "sway", o: "30% 100%", dur: 4.2, k: 0.8 },
      { r: [400, 15, 600, 130], m: "float", dur: 3.4 },
      { r: [240, 60, 760, 365], m: "title" },
    ],
    flies: [
      { x: 120, y: 640, s: 64, c: 0, path: 1, dur: 12 },
      { x: 60, y: 460, s: 54, c: 2, path: 2, dur: 14, delay: -5 },
      { x: 1560, y: 790, s: 58, c: 3, path: 2, dur: 13, delay: -2 },
      { x: 760, y: 700, s: 48, c: 1, path: 1, dur: 15, delay: -8 },
    ],
    birds: [
      { y: 70, s: 84, c: 0, dur: 24, delay: 1 },
      { y: 140, s: 66, c: 1, dur: 29, delay: 9 },
    ],
    glints: [
      { x: 330, y: 160, s: 30, delay: 0 },
      { x: 700, y: 150, s: 24, delay: 0.9 },
      { x: 470, y: 300, s: 22, delay: 1.6 },
      { x: 520, y: 60, s: 20, delay: 2.3 },
      { x: 1520, y: 250, s: 22, delay: 1.2 },
    ],
    shines: [
      { r: [926, 561, 1577, 662], radius: 50, delay: 1 },
      { r: [250, 70, 750, 355], radius: 60, delay: 2.2 },
    ],
  },

  age: {
    src: "/art/age.webp",
    w: 1600,
    h: 720,
    live: [
      { r: [60, 190, 400, 650], m: "sway", dur: 3.1, actor: true },
      { r: [1190, 170, 1560, 620], m: "bob", dur: 2.4, delay: 0.5, k: 1.2, actor: true },
      { r: [215, 420, 375, 560], m: "pulse", o: "50% 60%", dur: 1.8, k: 0.8 },
      { r: [360, 0, 1240, 112], m: "title" },
    ],
    flies: [
      { x: 140, y: 80, s: 50, c: 1, path: 1, dur: 12 },
      { x: 1380, y: 60, s: 46, c: 3, path: 2, dur: 14, delay: -6 },
      { x: 1450, y: 560, s: 44, c: 2, path: 2, dur: 13, delay: -3 },
    ],
    birds: [{ y: 120, s: 60, c: 2, dur: 26, delay: 4 }],
    glints: [
      { x: 270, y: 450, s: 26, delay: 0 },
      { x: 330, y: 480, s: 20, delay: 0.7 },
      { x: 240, y: 500, s: 18, delay: 1.3 },
      { x: 1270, y: 60, s: 22, delay: 0.4 },
    ],
  },

  promise: {
    src: "/art/promise.webp",
    w: 1672,
    h: 941,
    live: [
      { r: [250, 240, 590, 450], m: "breathe", dur: 2.6, k: 1.2, actor: true },
      { r: [440, 300, 575, 440], m: "tick", o: "50% 50%", dur: 2.2 },
      { r: [790, 30, 1120, 440], m: "sway", dur: 3, delay: 0.3, actor: true },
      { r: [990, 200, 1115, 370], m: "pulse", o: "50% 50%", dur: 2.4, k: 0.6 },
      { r: [1180, 215, 1490, 460], m: "bob", dur: 2.5, delay: 0.7, actor: true },
      { r: [1200, 340, 1340, 450], m: "pulse", o: "50% 55%", dur: 1.2, k: 1.1 },
      { r: [1070, 5, 1510, 240], m: "float", dur: 4.2, k: 0.7 },
      { r: [150, 45, 740, 265], m: "title" },
    ],
    flies: [
      { x: 60, y: 700, s: 56, c: 0, path: 1, dur: 12 },
      { x: 1560, y: 650, s: 52, c: 2, path: 2, dur: 14, delay: -4 },
      { x: 1500, y: 300, s: 44, c: 4, path: 2, dur: 15, delay: -9 },
    ],
    birds: [{ y: 290, s: 64, c: 1, dur: 27, delay: 2 }],
    glints: [
      { x: 230, y: 110, s: 26, delay: 0 },
      { x: 740, y: 60, s: 22, delay: 0.8 },
      { x: 1060, y: 280, s: 24, delay: 1.5 },
      { x: 1250, y: 380, s: 20, delay: 2.1 },
      { x: 950, y: 600, s: 22, delay: 1.1 },
    ],
    shines: [
      { r: [1000, 205, 1110, 365], radius: 40, delay: 0.5 },
      { r: [1066, 782, 1482, 870], radius: 44, delay: 2 },
    ],
  },

  photo: {
    src: "/art/photo-tasks.webp",
    w: 1672,
    h: 941,
    live: [
      { r: [130, 100, 460, 380], m: "breathe", dur: 2.6, k: 1.2, actor: true },
      { r: [320, 190, 445, 335], m: "tick", o: "50% 50%", dur: 2.2 },
      { r: [870, 20, 1180, 390], m: "sway", dur: 3, delay: 0.3, actor: true },
      { r: [1050, 190, 1170, 340], m: "pulse", o: "50% 50%", dur: 2.4, k: 0.6 },
      { r: [1180, 70, 1490, 380], m: "bob", dur: 2.5, delay: 0.7, actor: true },
      { r: [1195, 235, 1340, 365], m: "pulse", o: "50% 55%", dur: 1.2, k: 1.1 },
      { r: [1395, 575, 1465, 645], m: "nod", o: "50% 80%", dur: 1.6 },
      { r: [245, 15, 885, 205], m: "title" },
    ],
    flies: [
      { x: 40, y: 640, s: 54, c: 3, path: 1, dur: 12 },
      { x: 1580, y: 620, s: 50, c: 1, path: 2, dur: 13, delay: -5 },
    ],
    birds: [{ y: 60, s: 66, c: 0, dur: 25, delay: 3 }],
    glints: [
      { x: 520, y: 525, s: 26, delay: 0 },
      { x: 985, y: 410, s: 24, delay: 0.6 },
      { x: 1405, y: 520, s: 26, delay: 1.2 },
      { x: 820, y: 580, s: 22, delay: 1.8 },
      { x: 250, y: 60, s: 22, delay: 2.4 },
    ],
    shines: [
      { r: [690, 495, 985, 670], radius: 30, delay: 0.4 },
      { r: [1055, 200, 1165, 330], radius: 40, delay: 1.4 },
      { r: [700, 810, 1370, 905], radius: 46, delay: 2.4 },
    ],
  },

  allset: {
    src: "/art/allset.webp",
    w: 1600,
    h: 720,
    live: [
      { r: [500, 440, 680, 660], m: "bob", dur: 2.3, actor: true },
      { r: [935, 400, 1090, 670], m: "sway", o: "40% 100%", dur: 2.8, delay: 0.4, actor: true },
      { r: [680, 355, 900, 520], m: "breathe", dur: 2.4, delay: 0.8, k: 1.3, actor: true },
      { r: [820, 405, 890, 470], m: "wave", o: "30% 90%", dur: 2.2, delay: 0.3, k: 0.8 },
      { r: [705, 180, 930, 310], m: "float", dur: 3.2 },
      { r: [585, 55, 1115, 195], m: "title" },
    ],
    flies: [
      { x: 110, y: 330, s: 50, c: 0, path: 1, dur: 12 },
      { x: 1440, y: 420, s: 46, c: 2, path: 2, dur: 14, delay: -4 },
      { x: 300, y: 560, s: 44, c: 4, path: 1, dur: 13, delay: -7 },
    ],
    birds: [
      { y: 40, s: 66, c: 0, dur: 23, delay: 1 },
      { y: 100, s: 54, c: 2, dur: 28, delay: 10 },
    ],
    glints: [
      { x: 745, y: 215, s: 24, delay: 0 },
      { x: 900, y: 205, s: 20, delay: 0.7 },
      { x: 850, y: 40, s: 24, delay: 1.3 },
      { x: 545, y: 265, s: 18, delay: 1.9 },
      { x: 1120, y: 262, s: 18, delay: 0.4 },
      { x: 795, y: 485, s: 22, delay: 2.4 },
    ],
    rays: [
      { x: 493, y: 165, d: 90 },
      { x: 605, y: 268, d: 70 },
      { x: 1055, y: 268, d: 70 },
      { x: 1165, y: 160, d: 90 },
    ],
    shines: [{ r: [622, 632, 948, 690], radius: 40, delay: 1.2 }],
  },
};

function Butterfly({ c }: { c: number }) {
  const [a, b] = WINGS[c % WINGS.length];
  return (
    <svg viewBox="0 0 60 50" aria-hidden>
      <g className="amb-wing">
        <path d="M29 24 C20 2 2 4 6 18 C8 26 20 28 29 26Z" fill={a} />
        <path d="M29 27 C18 30 8 44 18 46 C25 47 28 36 29 29Z" fill={b} />
        <circle cx="13" cy="15" r="3" fill="#fff" opacity=".7" />
      </g>
      <g className="amb-wing r">
        <path d="M31 24 C40 2 58 4 54 18 C52 26 40 28 31 26Z" fill={a} />
        <path d="M31 27 C42 30 52 44 42 46 C35 47 32 36 31 29Z" fill={b} />
        <circle cx="47" cy="15" r="3" fill="#fff" opacity=".7" />
      </g>
      <ellipse cx="30" cy="28" rx="2.6" ry="11" fill="#4a2f6b" />
      <path d="M29 18 Q25 10 22 9 M31 18 Q35 10 38 9" stroke="#4a2f6b" strokeWidth="1.4" fill="none" />
    </svg>
  );
}

function BirdSvg({ c }: { c: number }) {
  const [light, dark] = BIRDS[c % BIRDS.length];
  const id = `ambB${c}`;
  return (
    <svg viewBox="0 0 60 40" aria-hidden>
      <defs>
        <radialGradient id={id} cx=".4" cy=".35" r=".7">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
      </defs>
      <path className="amb-flap w2" d="M28 20 Q20 4 6 6 Q16 14 24 24Z" fill={dark} />
      <ellipse cx="30" cy="24" rx="15" ry="11" fill={`url(#${id})`} />
      <circle cx="42" cy="17" r="8" fill={`url(#${id})`} />
      <circle cx="44.5" cy="15.5" r="1.9" fill="#1d2140" />
      <circle cx="45.2" cy="14.8" r=".7" fill="#fff" />
      <path d="M49 17 L56 19 L49 21Z" fill="#ffb02e" />
      <ellipse cx="40.5" cy="20.5" rx="2.2" ry="1.3" fill="#ff8fa3" opacity=".7" />
      <path d="M16 25 L5 21 L8 29Z" fill={dark} />
      <path className="amb-flap" d="M30 20 Q24 2 10 2 Q18 13 26 25Z" fill={light} stroke={dark} strokeWidth="1" />
    </svg>
  );
}

export function Ambient({ set, w, h }: { set: keyof typeof SETS; w: number; h: number }) {
  const s = SETS[set];
  const k = w / 1600; // keeps sizes consistent between the 1600 and 1672 wide paintings
  return (
    <div className="amb" aria-hidden style={{ left: 0, top: 0, width: w, height: h }}>
      {s.rays?.map((r, i) => (
        <i key={`ray${i}`} className="amb-ray" style={{ left: r.x - r.d / 2, top: r.y - r.d / 2, width: r.d, height: r.d, animationDelay: `${-i * 0.7}s` }} />
      ))}
      {s.live?.map((l, i) => {
        const [x1, y1, x2, y2] = l.r;
        const st: CSSProperties = {
          left: x1,
          top: y1,
          width: x2 - x1,
          height: y2 - y1,
          backgroundImage: `url(${s.src})`,
          backgroundSize: `${s.w}px ${s.h}px`,
          backgroundPosition: `${-x1}px ${-y1}px`,
          transformOrigin: l.o ?? "50% 100%",
          ...(l.m === "title" ? {} : { animationDuration: `${l.dur ?? 2.6}s`, animationDelay: `${l.delay ?? 0}s` }),
          ["--k" as string]: l.k ?? 1,
        };
        return <i key={`live${i}`} className={`amb-live ${l.m}`} style={st} data-actor={l.actor ? "slice" : undefined} />;
      })}
      {s.shines?.map((sh, i) => {
        const [x1, y1, x2, y2] = sh.r;
        return (
          <i
            key={`shine${i}`}
            className="amb-shine"
            style={{ left: x1, top: y1, width: x2 - x1, height: y2 - y1, borderRadius: sh.radius, ["--d" as string]: `${sh.delay ?? 0}s` }}
          />
        );
      })}
      {s.glints?.map((g, i) => (
        <i key={`gl${i}`} className="amb-glint" style={{ left: g.x - g.s / 2, top: g.y - g.s / 2, width: g.s, height: g.s, animationDelay: `${g.delay}s` }} />
      ))}
      {s.flies?.map((f, i) => (
        <div
          key={`fly${i}`}
          className={`amb-fly p${f.path ?? 1}`}
          style={{ left: f.x, top: f.y, width: f.s * k, height: f.s * k * 0.84, animationDuration: `${f.dur ?? 12}s`, animationDelay: `${f.delay ?? 0}s` }}
        >
          <Butterfly c={f.c} />
        </div>
      ))}
      {s.birds?.map((b, i) => (
        <div
          key={`bird${i}`}
          className="amb-bird"
          style={{ top: b.y, width: b.s * k, height: b.s * k * 0.68, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s`, ["--far" as string]: `${w + 160}px` }}
        >
          <BirdSvg c={b.c} />
        </div>
      ))}
    </div>
  );
}
