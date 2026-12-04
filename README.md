# Cinematic Engine Lab 2.5D

## Overview
A deterministic 2.5D video engine built with Remotion, React and TypeScript. It renders cinematic sequences frame‑by‑frame using pure DOM, CSS‑3D, SVG and Zod‑validated JSON storyboards, eliminating WebGL/Canvas.

## Tech Stack
- Remotion 4
- React 18
- TypeScript
- TailwindCSS 3
- CSS 3D (perspective, transform‑style)
- SVG
- Zod (schema validation)
- @remotion/google-fonts

## Architecture & Core Features
- **Master composition** (`CinematicEngine25D`) orchestrates 9 acts, 1620 frames at 30 fps.
- **IsometricStage** provides CSS‑3D isometric stage with inverse‑rotation billboards.
- **ParallaxContainer** implements deterministic cursor‑driven parallax using translateZ.
- **Physics module** supplies spring presets, inertia floats and camera shake utilities.
- **SpatialMath** handles perspective scaling, Z compensation and drop‑shadow generation.
- **StoryboardEngine** renders scenes from `mock_storyboard.json` via Zod schemas, supporting dynamic backdrops, UI windows, kinetic text and audio SFX.
- **AudioMap** registers SFX with ducking support.
- **Environment configuration** via `.env` and `engine/config.ts` for colors, branding, physics speed, feature toggles and output filename.

## Quick Setup
```bash
git clone <repo-url>
cd cinematic-engine-lab-2.5d
cp .env.example .env   # adjust as needed
npm install
npm run dev            # start Remotion studio
npm run render         # render full master video
npm run render:storyboard # render storyboard only
```