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
