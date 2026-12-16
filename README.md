# ABCD Wonderland (frontend, onboarding)

Landscape-first learning app for children aged 3 to 8, built from the Stitch prototype export.
This first phase covers the **onboarding screens only**, frontend only (no server).

## Run

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npx next start -p 3100
npm run test:e2e     # runs the whole flow in Chrome (needs the server on :3100 and /usr/bin/google-chrome)
```

## Screens and addresses

| # | Screen | Address |
|---|--------|---------|
| 01 | Loading | `/start/loading` |
| 01b | Sign-in (Google is a dummy; it carries on as a guest) | `/start/login` |
| 02 | Terms & Conditions (+ full Terms and Privacy pop-ups) | `/start/terms` |
| 03 | Welcome to Wonderland (zoom through the gate) | `/start/welcome` |
| 04 | Choose Your Explorer | `/start/explorer` |
| 05 | What's Your Nickname? | `/start/nickname` |
| 06 | How Old Are You? | `/start/age` |
| 07 | A Promise to Grown-Ups (+ "How Photo Tasks Work" pop-up) | `/start/promise` |
| 07b | Photo Learning Tasks (not linked from 07 in the prototype) | `/start/photo-tasks` |
| 08 | You're All Set | `/start/ready` |
| - | Placeholder for what comes next | `/story` |

## How it is built

- Each screen is the painted prototype art drawn at its own pixel size (`Stage`), scaled to fill the screen
  without cutting off the important area, with real buttons, inputs and text laid over it (`HitButton`, forms, switch, dialogs).
- Progress is saved in the browser (`src/lib/profile.ts`). `src/lib/flow.ts` keeps a refresh or a typed address on the right step.
- Screens 02, 03, 05, 06 and 08 use the prototype screenshots (1600 x 720) as their art because the export holds no
  higher-resolution art for them. Swap `public/art/*.webp` when layered art arrives; the coordinates live in each screen file.
- Photo Tasks starts ON, as in the prototype. The daily limit defaults to 20 minutes and is not asked during onboarding in
  the current design.

## Animations

Every screen has a moving layer on top of its painted art. The HTML buttons sit above that layer.

- **Terms, Welcome, Nickname:** these use the prototype's own animated scenes, ported from the Stitch export. The scene CSS is in `src/app/scenes.css`, the markup is in `src/features/onboarding/scenes/sceneHtml.ts`, and the cut-out characters are in `public/art/scene/<screen>/`. A scene is drawn on the prototype's 1920x1080 stage by `src/components/stage/Scene.tsx`, then scaled onto the screen. Each moving character has a patch of the character-free background under it, so the still copy in the painting never shows twice.
- **Explorer:** the prototype's cut-out girl, boy and Dino are placed on our 04 design. They bob, wave and say "Hi!". Dino sways, the sun smiles, and birds and butterflies fly. Picking a card makes that explorer pop and wave big.
- **Age:** the prototype's intro video plays first (tap to skip). Then the tiles glow in turn. Picking one makes it pop, shows a tick and bursts stars.
- **Login, Promise, Photo Tasks, All Set:** the prototype has no animation on these screens. `scenes/Ambient.tsx` adds motion in the same style: soft-edged pieces of the painting breathe, sway or wave, butterflies and birds fly by, and there are twinkles, glows and a light sweep.
- **Loading:** clouds drift, the friends walk with step shadows, bubbles rise, and the duck rides the bar.

All motion turns off when the device asks for reduced motion.

### Motion system (added on top of the scene layers)

- **Screen transitions:** `src/components/motion/TransitionLayer.tsx` runs in `src/app/start/layout.tsx`. Clouds roll in, the page changes behind them, then the clouds part while the new screen's camera settles in with a short blur and zoom. Screens navigate with `useGo()` from `src/lib/motion.ts`.
- **Effects layer:** `src/components/motion/FxLayer.tsx` is one canvas over every screen. It draws:
  - pollen and fireflies that drift up and dodge the pointer;
  - depth parallax;
  - a ripple and stars wherever the child taps;
  - confetti on request;
  - soft god rays.

  It pauses while the tab is hidden.
- **Character acting:** `react()` and `reactAll()` in `src/lib/motion.ts` give a character a move: hop, spin, cheer, giggle, look, nod or boing. Each has anticipation, squash and stretch and a springy landing. Characters react when tapped or hovered and act on their own every few seconds. They also celebrate when the grown-up agrees to the terms, an explorer or age is picked, a name is typed, Photo Tasks is turned on and on All Set.
- **Titles and text:** painted titles jelly-bounce in and float. A light sweeps across them. The child's name on All Set bounces in letter by letter.

**Limits:** the characters come from flat paintings and single cut-outs, so they move as whole figures, using squash, stretch, tilt and jumps. They can't bend an elbow, blink or talk. For full limb animation, each character needs layered art: separate transparent PNGs (or a PSD with layers) for the head, eyes (open and closed), mouth shapes, body, each upper and lower arm, hands, legs, tail and hat, plus where each joint pivots.
