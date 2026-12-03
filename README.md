# Cinematic Engine Lab 2.5D — Sens Labs

Engine de renderização cinematográfica **2.5D determinística** construída em **Remotion + React + TypeScript + TailwindCSS + CSS 3D + SVG**, sem uso de Three.js, WebGL ou `<canvas>` complexo.

O projeto reúne três pilares integrados:
1. **Master Engine (9 Atos · 54s · `1080×1920 @ 30fps`)** — replicação frame-a-frame de câmera dinâmica, estilhaço matricial, pixel art nítida, física gravitacional, palco isométrico com *billboarding*, chuva Matrix, grade cyberpunk 3D, grafo de automação e CTA social.
2. **Isolamento Espacial & Janelas 2D (`perspective: 1000px`)** — sistema de camadas no eixo Z (`translateZ`) com compensação de perspectiva, fundos em CSS/SVG puro em `-Z` e 4 janelas 2D interativas (`TerminalWindow`, `BrowserWindow`, `ExplorerFolders`, `VSCodeDracula`).
3. **Cérebro JSON (`mock_storyboard.json` + `StoryboardEngineRenderer`)** — orquestração dinâmica de cenas, tempos, câmera, texto cinético e estados de UI diretamente por JSON validado com Zod.

---

## Princípios & Invariantes da Engine

| Regra | Implementação |
| :--- | :--- |
| **Zero Three.js / WebGL** | Toda profundidade é construída com DOM, CSS 3D (`perspective`, `transform-style: preserve-3d`, `translate3d`, `rotateX/Y/Z`) e SVG puro. |
| **Determinismo Total** | Proibido `Math.random()` e CSS `@keyframes`/`transition`. Toda animação é dirigida por `useCurrentFrame()`, `spring()`, `interpolate()` e `random(seed)` do Remotion. |
| **Respiração Inerte** | Nenhum frame é 100% estático; `useInertFloat()` aplica ondulação senoidal contínua em Y/X e rotação. |
| **Pixel Art Nítida** | Sprites SVG usam `shapeRendering="crispEdges"` combinados com `.rendering-pixelated` (`image-rendering: pixelated; crisp-edges`). |
| **Sombras Espaciais** | Elementos ancorados usam `drop-shadow` denso (`ground`); elementos elevados usam difusão escalada por altura no eixo Z (`computeDepthShadow`). |
| **Tipografia Estrita** | `Fira Code` é usada **exclusivamente** em blocos de código/terminal; UI chrome usa `Inter`; manchetes cinéticas usam `Montserrat` e `Anton`. |

---

## Estrutura do Repositório

```text
cinematic-engine-lab-2.5d/
├── src/
│   ├── assets/                     # Sprites pixel art, props 2.5D, setup isométrico e cenários
│   │   ├── AppleMonitor.tsx
│   │   ├── DeskProps.tsx           # Livros, VHS e disquete com física gravitacional
│   │   ├── Environments.tsx        # Bliss, Vazio Laranja, Bokeh, Estante, Espaço, Tapete Vermelho
│   │   ├── IsometricPCSetup.tsx    # Mesa, teclado mecânico, planta, luminária e monitor SKILL.md
│   │   ├── NodeIcons.tsx
│   │   ├── PixelAvatar.tsx         # Avatar Mizak (crispEdges)
│   │   ├── PixelDetective.tsx      # Detetive pixel art (crispEdges)
│   │   └── PixelSmoke.tsx
│   ├── components/
│   │   ├── backgrounds/            # Fundos profundos -Z em CSS/SVG puro
│   │   │   ├── AsciiPatternBackground.tsx
│   │   │   ├── DarkAtmosphereBackground.tsx
│   │   │   ├── SciFiGridBackground.tsx
│   │   │   └── SpatialBackdrop.tsx
│   │   └── windows/                # Janelas 2D interativas em React + TailwindCSS
│   │       ├── BrowserWindow.tsx
│   │       ├── ExplorerFolders.tsx
│   │       ├── TerminalWindow.tsx
│   │       ├── VSCodeDracula.tsx   # Tema Dracula oficial + Fira Code no editor
│   │       └── types.ts
│   ├── compositions/
│   │   ├── CinematicEngine25D.tsx       # Composição Master (9 Atos · 1620 frames)
│   │   ├── SpatialWorkspaceShowcase.tsx # Showcase de camadas Z com perspective: 1000px
│   │   └── StoryboardEngineRenderer.tsx # Renderizador dinâmico guiado por JSON
│   ├── data/
│   │   └── mock_storyboard.json         # Cérebro JSON de cenas, câmera, textos e UI
│   ├── engine/
│   │   ├── Camera25D.tsx           # Rig de câmera 2.5D e ParallaxLayer
│   │   ├── CyberpunkGrid.tsx       # Grade 3D neon em rotateX
│   │   ├── GridTransition.tsx      # Estilhaço matricial 12x24
│   │   ├── IsometricStage.tsx      # Palco isométrico + IsometricBox + BillboardCard
│   │   ├── KineticText.tsx         # Tipografia cinética palavra-a-palavra com springs
│   │   ├── MatrixRain.tsx          # Chuva binária determinística com fade antes do chão
│   │   ├── NodeFlowGraph.tsx       # Nós em spring + conectores SVG pontilhados
│   │   ├── ParallaxContainer.tsx   # Isolamento espacial (perspective: 1000px) + ParallaxCursor
│   │   ├── SpatialLayer.tsx
│   │   ├── VignetteOverlay.tsx
│   │   ├── physics.ts              # Springs, gravidade/quiques, kick-out e camera shake
│   │   ├── spatialMath.ts          # Projeção Z, compensateScaleForZ e sombras proporcionais
│   │   ├── storyboardSchema.ts     # Schema Zod v4 + computeStoryboardTimeline
│   │   ├── timing.ts
│   │   └── types.ts
│   ├── scenes/                     # Atos 1 a 9 isolados e desacoplados
│   ├── styles/
│   │   ├── fonts.ts                # @remotion/google-fonts com subsets latin/latin-ext
│   │   └── global.css
│   ├── Root.tsx
│   └── index.ts
├── remotion.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Sistema Tipográfico

Todas as fontes são pré-carregadas via `@remotion/google-fonts` com `subsets: ['latin', 'latin-ext']` para suporte completo à acentuação em português:

| Família | Chave (`FONTS`) | Aplicação |
| :--- | :--- | :--- |
| **Montserrat** (`700/800/900`) | `display` | Tipografia cinética principal e títulos de cena |
| **Anton** (`400`) | `impact` | Manchetes brutais de impacto (`PERGUNTA ERRADA`, `MIZAK`, `SKILL`) |
| **Fira Code** (`400–700`) | `code` | **Exclusiva** para código no `VSCodeDracula` e comandos/logs no `TerminalWindow` |
| **JetBrains Mono** (`400/600/700`) | `mono` | Badges técnicos, chuva Matrix, editor isométrico `SKILL.md` e telemetria |
| **Inter** (`400–700`) | `ui` | Chrome de janelas (abas, explorer, URLs, statusbar) e CTA social |
| **Silkscreen** (`400/700`) | `pixel` | Tags HUD retrô |

---

## Cérebro JSON (`mock_storyboard.json` + `StoryboardEngineRenderer`)

A composição **`StoryboardEngine`** lê [mock_storyboard.json](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/src/data/mock_storyboard.json), valida sua estrutura via [storyboardSchema.ts](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/src/engine/storyboardSchema.ts) e calcula dinamicamente `durationInFrames`, `fps`, `width` e `height` no `calculateMetadata` de [Root.tsx](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/src/Root.tsx).

Cada objeto em `scenes[]` controla:
- **`durationInSeconds`**: duração exata da cena na timeline.
- **`backdrop`**: tema (`dracula` | `cyber` | `obsidian`), visibilidade de gradiente, grid Sci-Fi, padrão ASCII e profundidade `zDepth`.
- **`camera`**: interpolação de pose `from -> to` (`cameraX`, `cameraY`, `cameraZ`, `tiltX`, `tiltY`, `zoom`).
- **`text`**: badge opcional, `headline` com `KineticText`, variante (`pop`, `slam`, `slideUp`, `orbitPop`), posição e `highlights` por palavra.
- **`ui`**: escolha do componente (`ExplorerFolders`, `VSCodeDracula`, `TerminalWindow`, `BrowserWindow`, `AppleMonitor`, `None`), posicionamento 3D (`x`, `y`, `z`, `rotateX/Y/Z`, `scale`) e estados interativos (`clickStartFrame`, `clickTarget`, `loadingStartFrame`, `cursorStart -> cursorEnd`).
- **`transitionOut`**: transição de saída (`none`, `grid-orange`, `flash-white`, `cut`).

---

## Composições Disponíveis no Remotion

| Pasta | ID | Resolução | FPS | Duração | Descrição |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `Master` | `CinematicEngine25D` | `1080×1920` | `30` | `1620f (54s)` | Sequência completa dos 9 Atos |
| `Acts` | `Act01-HookAndShatter` .. `Act09-SocialCTA` | `1080×1920` | `30` | `60f–420f` | Previews isolados por Ato |
| `SpatialLab` | `SpatialWorkspaceShowcase` | `1080×1920` | `30` | `240f (8s)` | Palco `perspective: 1000px` com as 4 janelas 2D em camadas Z |
| `StoryboardBrain` | `StoryboardEngine` | Dinâmico | `30` | Dinâmico (`540f / 18s`) | Renderizador principal dirigido por `mock_storyboard.json` |

---

## Como Executar

### 1. Instalação e Validação
```bash
npm install
npm run typecheck
npx remotion compositions src/index.ts
```

### 2. Preview Interativo (Remotion Studio)
```bash
npm run dev
```

### 3. Renderização de Vídeo e Stills
```bash
# Vídeo completo da Engine Master (54s)
npm run render

# Vídeo dirigido pelo cérebro JSON
npx remotion render src/index.ts StoryboardEngine out/storyboard-engine.mp4

# Still de verificação de um frame específico
npx remotion still src/index.ts StoryboardEngine out/stills/check.png --frame=255
```

---

## Versionamento

O repositório segue estritamente **Conventional Commits** (`feat:`, `fix:`, `docs:`, `chore:`), mantendo cada evolução isolada e rastreável para rollback imediato.
