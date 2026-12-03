---
name: cinematic-engine-25d
description: >-
  Replicates the Sens Labs 2.5D Cinematic Engine in Remotion, React, TailwindCSS,
  CSS 3D (perspective + preserve-3d), and SVG. Use when creating, extending, or
  validating 2.5D parallax scenes, interactive 2D UI windows, isometric stages,
  kinetic typography, or JSON-driven storyboard compositions.
---

# Cinematic Engine 2.5D — Sens Labs Standard

Use this skill to scaffold, extend, or audit a deterministic 2.5D video engine
with pure DOM/CSS 3D depth (no Three.js, WebGL, or complex Canvas).

## 1. Non-Negotiable Invariants
1. **Pure CSS 3D & SVG Only:** Use `perspective` (`1000px` for `<ParallaxContainer>`, `1200px` for `<IsometricStage>`), `transform-style: preserve-3d`, and `translate3d`/`rotateX`/`rotateY`/`rotateZ`. Never use Three.js, WebGL, or `Math.random()`.
2. **Deterministic Motion:** Every animation, particle, cursor, spinner, and camera pan must derive from `useCurrentFrame()`, `spring()`, `interpolate()`, or `random(seed)` from `remotion`. Never use CSS `@keyframes` or `transition`.
3. **Inert Breathing:** No frame may be 100% static. Apply continuous sinusoidal/cosinusoidal drift (`useInertFloat`) to idle characters, props, and camera rigs.
4. **Pixel Art Integrity:** Always apply `.rendering-pixelated` (`image-rendering: pixelated; image-rendering: crisp-edges;`) and SVG `shapeRendering="crispEdges"`.
5. **Spatial Shadows:** Grounded elements use tight shadows (`drop-shadow-[0_4px_4px_rgba(0,0,0,0.85)]`); elevated Z elements scale shadow offset/blur via `computeDepthShadow(z)`.
6. **Strict Typography Split:**
   - **Code / Terminal only:** `Fira Code` (`FONTS.code`) or `JetBrains Mono` (`FONTS.mono`).
   - **UI Chrome / Comments:** `Inter` (`FONTS.ui`).
   - **Kinetic Headlines:** `Montserrat` (`FONTS.display`) and `Anton` (`FONTS.impact`).
   - **Pixel HUD:** `Silkscreen` (`FONTS.pixel`).
   - Always load Google Fonts with `subsets: ['latin', 'latin-ext']` for PT-BR accents.

## 2. Architecture & Modules
- **Engine (`src/engine/`):** `timing.ts`, `physics.ts`, `spatialMath.ts`, `ParallaxContainer.tsx`, `Camera25D.tsx`, `SpatialLayer.tsx`, `KineticText.tsx`, `GridTransition.tsx`, `IsometricStage.tsx`, `CyberpunkGrid.tsx`, `MatrixRain.tsx`, `NodeFlowGraph.tsx`, `VignetteOverlay.tsx`, `storyboardSchema.ts`.
- **Deep `-Z` Backdrops (`src/components/backgrounds/`):** `DarkAtmosphereBackground`, `SciFiGridBackground`, `AsciiPatternBackground`, and `SpatialBackdrop` (placed around `z = -780` with `compensateScaleForZ` and bleed `scale >= 1.14`).
- **Interactive 2D Windows (`src/components/windows/`):** `TerminalWindow`, `BrowserWindow`, `ExplorerFolders`, `VSCodeDracula` (official Dracula palette `#282A36` / `#21222C` / `#191A21`), supporting `isFocused`, `isLoading`, `isClicking`, `clickTarget`, `cursorState`, and `cursorPosition`.
- **Storyboard Brain (`src/data/mock_storyboard.json` + `src/compositions/StoryboardEngineRenderer.tsx`):** Zod-validated JSON array of scenes controlling duration, backdrop theme, camera `from -> to` poses, kinetic headline, UI component placement/states, and transitions via `calculateMetadata`.

## 3. Known Pitfalls to Prevent
- **Remotion + Zod:** Match `zod` to the exact version required by the installed `remotion` package. In Zod v4, `z.record(z.string(), valueSchema)` requires 2 arguments.
- **Tailwind v3 Grid & Opacity:** Extend `gridTemplateRows: { '24': 'repeat(24, minmax(0, 1fr))' }` in `tailwind.config.ts`, and only use standard Tailwind opacity steps (`/80`, `/90`, `/95` — not `/88` or `/92`).
- **Kinetic Word Overshoot:** Add proportional `marginLeft`/`marginRight` when `scaleBoost > 1` so spring overshoot never causes adjacent words to overlap.
- **Isometric Billboarding:** Reverse parent rotations in exact inverse order (`rotateZ(-rotZ) rotateX(-rotX)`).

## 4. Mandatory Verification Workflow
1. Run `npx tsc --noEmit` (must exit 0).
2. Run `npx remotion compositions src/index.ts` (verify all compositions register cleanly with expected dimensions and durations).
3. Bundle once (`npx remotion bundle src/index.ts --out-dir .remotion/bundle`) and render representative stills into `out/stills/` covering every scene and transition.
4. Visually inspect every rendered still to verify text legibility, zero edge clipping, crisp pixel art, `-Z` backdrop coverage, and cursor/UI alignment.
5. Commit changes semantically with Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`).
