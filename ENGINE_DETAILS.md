# ENGINE_DETAILS.md — Guia de Produção & Storyboard 2.5D (Sens Labs)

Este documento foi criado para **Produtores Visuais e Roteiristas** escolherem com precisão quais recursos, janelas 2D, fundos, movimentos de câmera, tipografias e transições incluir nos storyboards JSON (`src/data/mock_storyboard.json`), além de mostrar exatamente como cada variável de [`.env.example`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/.env.example) personaliza o vídeo final sem editar código-fonte.

---

## 1. Fluxo Rápido do Produtor (3 Passos)

1. **Personalize o visual e o arquivo de saída no `.env`:** copie [`.env.example`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/.env.example) para `.env` e ajuste cores, `@handle`, diretor, velocidade das molas e `REMOTION_APP_OUTPUT_FILENAME`.
2. **Monte as cenas no cérebro JSON:** edite [`src/data/mock_storyboard.json`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/src/data/mock_storyboard.json) escolhendo para cada cena: duração, tema de fundo (`backdrop`), movimento de câmera (`camera`), texto cinético (`text`), janela 2D (`ui`) e transição (`transitionOut`).
3. **Visualize ou renderize o `.mp4`:**
   * Preview ao vivo: `npm run dev` (selecione `StoryboardEngine` na pasta `StoryboardBrain`)
   * Renderizar Storyboard JSON: `npm run render:storyboard`
   * Renderizar Master (9 Atos): `npm run render`

---

## 2. Catálogo de Janelas & Componentes 2D (`ui.type`)

Cada cena no `mock_storyboard.json` aceita um componente principal em `ui.type` (validado em [`src/engine/storyboardSchema.ts`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/src/engine/storyboardSchema.ts)):

| `ui.type` | Melhor Uso Editorial | Props de `ui.states` | `clickTarget` Válidos | Variáveis `.env` que afetam |
| :--- | :--- | :--- | :--- | :--- |
| **`NewsArticleCard`** | Notícia de IA/Tech, breaking news, prova social de portal | `title`, `source`, `thumbnailImage`, `isPixelArt`, `category`, `publishedAt`, `summary` | `'cta'`, `'article'` | `ACCENT_COLOR`, `ALERT_COLOR`, `WINDOW_BG`, `BRAND_NAME` |
| **`PromptInterface`** | Demonstração de agente IA (Claude/Cursor), engenharia de prompt | `promptText`, `modelLabel`, `assistantReply` | `'send'`, `'cta'` | `ACCENT_COLOR`, `ALERT_COLOR`, `WINDOW_BG` |
| **`CodeDiffWindow`** | Mostrar refatoração, patch antes/depois, arquitetura vs código legado | `filePath`, `addedLines[]`, `removedLines[]`, `contextLines[]` | `'stage'` | `ACCENT_COLOR`, `ALERT_COLOR`, `WINDOW_BG`, `DIFF_ADD_COLOR`, `DIFF_REMOVE_COLOR` |
| **`VSCodeDracula`** | Walkthrough de arquivo fonte real em tema Dracula com `Fira Code` | `activeFile` | `'run-btn'`, nome da aba | `SPRING_SPEED` |
| **`TerminalWindow`** | Comandos CLI, builds, logs e execução de scripts com spinner | `title`, `activeCommand` | `'run'` | `ACCENT_COLOR`, `WINDOW_BG` |
| **`BrowserWindow`** | Preview de app web, barra HTTPS, barra de progresso de carregamento | `url`, `ctaLabel` | `'cta'`, `'reload'` | `ACCENT_COLOR`, `WINDOW_BG` |
| **`ExplorerFolders`** | Organização de pastas, seleção e abertura de módulos | `title`, `selectedId`, `hoveredId` | id do item (`'scenes'`, `'engine'`, `'skill'`, etc.) | `ALERT_COLOR`, `WINDOW_BG` |
| **`AppleMonitor`** | Gancho inicial estilizado com frase curta de alto impacto na tela | `screenText` | — | `SPRING_SPEED` |
| **`None`** | Cenas puramente tipográficas sobre o fundo `-Z` | — | — | `ACCENT_COLOR`, `ALERT_COLOR` |

> **Dica de Produção para `NewsArticleCard`:** se `thumbnailImage` for omitido, a Engine gera automaticamente uma ilustração vetorial neural em pixel art (`shapeRendering="crispEdges"`) já colorida com `REMOTION_APP_ACCENT_COLOR` e `REMOTION_APP_ALERT_COLOR`. Se você passar uma imagem em pixel art, mantenha `"isPixelArt": true` para preservar bordas duras (`image-rendering: crisp-edges`).

---

## 3. Estados Interativos & Cursor Virtual (`ui.states`)

Você pode coreografar interações dentro de qualquer janela 2D diretamente pelo JSON sem animar keyframes na mão:

| Campo em `ui.states` | Comportamento na Cena |
| :--- | :--- |
| `isFocused` (`boolean`) | Ativa borda luminosa e *glow* usando `REMOTION_APP_ACCENT_COLOR` (ou `ALERT_COLOR` no Explorer). |
| `cursorStart` / `cursorEnd` (`{ x, y }`) | Move o cursor SVG virtual suavemente da coordenada inicial até o alvo entre o frame `12` e `clickStartFrame`. |
| `cursorState` (`default \| pointer \| loading \| clicking \| text`) | Define o ícone do cursor antes do clique (`text` para caixa de prompt, `pointer` para botões). |
| `clickStartFrame` / `clickDuration` | Dispara automaticamente o estado `'clicking'` (onda circular + efeito pressionado no `clickTarget`). |
| `clickTarget` (`string`) | Identifica qual botão/pasta/aba reage visualmente ao clique (`'cta'`, `'send'`, `'stage'`, `'run'`, `'run-btn'`, `'scenes'`). |
| `loadingStartFrame` (`number`) | A partir desse frame, ativa barras de progresso (`NewsArticleCard`, `BrowserWindow`), spinners braille (`TerminalWindow`) ou resposta streaming (`PromptInterface`). |

---

## 4. Fundos Profundos no Eixo `-Z` (`backdrop`)

Todos os fundos são gerados puramente com CSS 3D e SVG (zero Three.js) e posicionados em profundidade negativa (`zDepth: -780` com compensação automática de escala para não encolher nas bordas).

| `backdrop.theme` | Atmosfera & Paleta | Ideal Para |
| :--- | :--- | :--- |
| **`dark-tech`** | Preto profundo `#05070b` com orbes e malha nas cores de `REMOTION_APP_ACCENT_COLOR` e `REMOTION_APP_ALERT_COLOR` | Notícias de IA, Vibecoding, Git Diff e Prompt Agent |
| **`dracula`** | Roxo `#bd93f9`, Ciano `#8be9fd` e Rosa `#ff79c6` | Cenas com `VSCodeDracula` e `ExplorerFolders` |
| **`cyber`** | Verde neon `#00ff9d` e Ciano `#06b6d4` | Builds CLI, pipelines e infraestrutura |
| **`obsidian`** | Laranja `#f97316` e Índigo `#6366f1` | Ganchos dramáticos e `AppleMonitor` |

Camadas combináveis dentro de `backdrop`:
* `showDarkGradient`: orbes atmosféricos em drift lento + granulação SVG anti-banding.
* `showSciFiGrid`: micro-grid + macro-grid animado + cruzetas SVG + linha de varredura.
* `showAsciiPattern`: matriz de caracteres ASCII esmaecidos em onda luminosa *(desligada automaticamente se `REMOTION_APP_ENABLE_HEAVY_PARTICLES=false`)*.

---

## 5. Câmera 3D, Paralaxe e Regra Anti Z-Fighting

O palco principal ([`ParallaxContainer.tsx`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/src/engine/ParallaxContainer.tsx)) opera com `perspective: 1000px`. Em cada cena, você define `camera.from` (frame 0) e `camera.to` (último frame da cena):

* `cameraX` / `cameraY`: pan horizontal e vertical (ex: `-40 -> 10` cria deslocamento paralaxe entre texto, janela e fundo `-Z`).
* `cameraZ`: aproximação (`+40` push-in) ou afastamento (`-40` pull-out).
* `tiltX` / `tiltY`: inclinação 3D dramática da câmera em graus (recomendado entre `-6` e `+6` para manter leitura nítida).
* `zoom`: escala de lente (`0.92 -> 1.07` cria sensação contínua de foco).

### Regra Obrigatória de Separação no Eixo Z (`MIN_UI_TEXT_Z_GAP = 40px`)
Para evitar que o texto corte transversalmente a janela 2D durante inclinações (`tiltX`/`tiltY`), [`storyboardSchema.ts`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/src/engine/storyboardSchema.ts) **bloqueia** cenas onde:
* `|text.z - ui.placement.z| < 40`
* `ui.placement.z - backdrop.zDepth < 40`

**Zonas seguras recomendadas para Produtores:**
* **Fundo (`backdrop.zDepth`):** `-780`
* **Janela 2D (`ui.placement.z`):** `55` a `115`
* **Tipografia (`text.z`):** `145` a `170`

---

## 6. Tipografia Cinética (`text`) & Fontes

Nenhuma frase entra estática: [`KineticText.tsx`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/src/engine/KineticText.tsx) fatia a `headline` palavra por palavra, aplica micro-offsets de profundidade (`translateZ(index * 0.1px)`) e margem dinâmica anti-colisão durante o *overshoot* da mola.

* **Variantes (`text.variant`):**
  * `pop`: entrada elástica equilibrada (padrão versátil).
  * `slam`: queda pesada de escala `2.4 -> 1.0` (ótimo para números, afirmações fortes e CTA).
  * `slideUp`: subida suave de baixo para cima (ótimo para contexto narrativo).
  * `orbitPop`: entrada alternada com leve rotação orgânica.
* **Fontes (`text.font` / `highlights[palavra].font`):**
  * `display` (`Montserrat 700/800/900`): headlines principais.
  * `impact` (`Anton 400`): palavras curtas gritadas em caixa alta (`VIBECODING`, `MIZAK`, `ERRADA`).
  * `mono` (`JetBrains Mono`) / `code` (`Fira Code`): tags técnicas e palavras de código (`30fps`, `JSON`, `Code`). *Nota: dentro de editores e diffs, `Fira Code` é obrigatória exclusivamente para código.*
* **Destaques (`highlights`):** mapeie qualquer palavra exata da frase para aplicar `color`, `scaleBoost` (ex: `1.18`), `glow: true` e `glowColor`.

---

## 7. Transições & Recursos Cinematográficos Avançados (Master Engine)

No JSON (`transitionOut`), você dispõe de:
* `grid-orange`: estilhaço matricial `12×24` diagonal preenchendo a tela.
* `flash-white`: clarão branco rápido para troca de universo visual.
* `cut`: corte seco imediato de alta retenção.
* `none`: encerramento limpo.

Além dos componentes do `StoryboardEngine`, a **Engine Master** (`CinematicEngine25D` — 9 Atos) disponibiliza módulos prontos em `src/engine/` e `src/assets/` caso o produtor queira criar novas cenas customizadas em TSX:

| Módulo / Asset | Recurso Visual & Físico | Exemplo na Master |
| :--- | :--- | :--- |
| [`IsometricStage.tsx`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/src/engine/IsometricStage.tsx) + [`IsometricPCSetup.tsx`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/src/assets/IsometricPCSetup.tsx) | Palco isométrico CSS 3D (`rotateX(60deg) rotateZ(-45deg)`), mesa/teclado/planta/luminária/monitor `SKILL.md`, placas `BillboardCard` frontais e zoom-in até mergulhar na tela | Ato 5 |
| [`CyberpunkGrid.tsx`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/src/engine/CyberpunkGrid.tsx) + [`MatrixRain.tsx`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/src/engine/MatrixRain.tsx) | Piso 3D infinito em `rotateX(74deg)` + chuva binária `0/1` com fade linear antes de tocar o chão | Ato 7B |
| [`NodeFlowGraph.tsx`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/src/engine/NodeFlowGraph.tsx) | Fluxo de automação com cartões quadrados (`Roteiro → Animação → Legenda → Locução → Efeito sonoro`) e linhas pontilhadas SVG com pulso de dados | Ato 8 |
| [`DeskProps.tsx`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/src/assets/DeskProps.tsx) + [`physics.ts`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/src/engine/physics.ts) | Gravidade determinística com quiques (`computeGravityBounce`), chute físico (`computeKickOut`), tremor de impacto (`computeCameraShake`) e respiração senoidal (`useInertFloat`) | Atos 2, 3 e 7A |
| [`PixelDetective.tsx`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/src/assets/PixelDetective.tsx) / [`PixelAvatar.tsx`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/src/assets/PixelAvatar.tsx) / [`PixelSmoke.tsx`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/src/assets/PixelSmoke.tsx) | Personagens e explosão de fumaça em pixel art pura (`crispEdges` + `.rendering-pixelated`) com piscada automática | Atos 2, 3, 4, 6, 7A, 9 |

---

## 8. Mapa Completo de Variáveis do `.env.example`

Todas as variáveis abaixo estão documentadas em [`.env.example`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/.env.example) e tipadas em [`src/engine/config.ts`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/src/engine/config.ts):

| Variável | Padrão (Fallback) | Onde Impacta na Engine | Quando Alterar |
| :--- | :--- | :--- | :--- |
| `ENV` | `production` | Metadado de ambiente Sens Labs | Troque para `development` em debug local |
| `DEBUG` | `false` | Flag de diagnóstico | Defina `true` para auditorias locais |
| `REMOTION_APP_ACCENT_COLOR` | `#32E6E2` | Orbes/Grid do tema `dark-tech`, borda focada das janelas 2D, filete/badge do `NewsArticleCard`, caret/botão do `PromptInterface`, hunk/statusbar do `CodeDiffWindow`, HUD e avatar do `@handle` no Ato 9 | Para trocar a identidade principal (ex: Laranja `#f97316`, Verde Neon `#00ff9d`, Roxo `#bd93f9`) |
| `REMOTION_APP_ALERT_COLOR` | `#F5A524` | Orbe secundário `dark-tech`, badges `AI & DEV BRUTALISM` / `AUTONOMOUS` / `GIT DIFF`, estado pressionado de botões, borda focada do `ExplorerFolders`, destaque do Diretor (Ato 4 / `SKILL.md`) e CTA do Ato 9 | Para ajustar a cor de contraste/alerta |
| `REMOTION_APP_WINDOW_BG` | `#0b0e14` | Cor de fundo base translúcida (`96%`) de todas as janelas 2D (`NewsArticleCard`, `PromptInterface`, `CodeDiffWindow`, `TerminalWindow`, `BrowserWindow`, `ExplorerFolders`) | Para clarear ou escurecer as janelas |
| `REMOTION_APP_DIFF_ADD_COLOR` | `#10b981` | Linhas adicionadas (`+`), borda esquerda e contador `+N` no `CodeDiffWindow`, badge `ENVIADO` e avatar no Ato 9 | Se o cliente usar outra paleta para adições de Git Diff |
| `REMOTION_APP_DIFF_REMOVE_COLOR` | `#ef4444` | Linhas removidas (`-`), borda esquerda e contador `-M` no `CodeDiffWindow` | Para ajustar o tom de deleção no Git Diff |
| `REMOTION_APP_HANDLE` | `@meowmultiversoia` | Comentário principal e texto do campo de input da CTA no Ato 9 | Sempre que publicar em outro perfil/canal |
| `REMOTION_APP_DIRECTOR_NAME` | `MIZAK` | Ato 4 (`"O nome dele é <DIRETOR>"`), cabeçalho `# SKILL.md — <DIRETOR>` no setup isométrico (Ato 5) e comentário no Ato 9 | Para assinar com o nome do criador/diretor do projeto |
| `REMOTION_APP_BRAND_NAME` | `SENS LABS` | Rodapé do `NewsArticleCard` (`SENS LABS`), fallback de `source` (`SENS LABS WIRE`) e selo da notificação no Ato 9 | Ao produzir vídeos White-Label ou para outra marca |
| `REMOTION_APP_CTA_KEYWORD` | `SKILL` | Palavra-chave nos comentários, título `<KEYWORD>.md - 50 KB` e prompt do campo `"Comente ..."` no Ato 9 | Quando a automação de ManyChat/DM usar outra palavra-chave (`ENGINE`, `PROMPT`, `PACK`) |
| `REMOTION_APP_SPRING_SPEED` | `1.0` | Multiplicador global (`0.2` a `4.0`) de `scaleSpringConfig` para `KineticText`, `GridTransition`, `NodeFlowGraph`, `StoryboardEngineRenderer` e `Act09` | Use `1.25–1.5` para cortes mais rápidos (Reels/TikTok) ou `0.75` para ritmo contemplativo |
| `REMOTION_APP_ENABLE_HEAVY_PARTICLES` | `true` | Liga/desliga `MatrixRain`, `AsciiPatternBackground`, partículas do Vazio Laranja, Bokeh do Ato 3 e Estrelas do Espaço Sideral | Defina `false` durante rascunhos para acelerar renderização de teste |
| `REMOTION_APP_OUTPUT_FILENAME` | `cinematic-engine-2.5d.mp4` | Nome do arquivo `.mp4` gerado dentro de `out/` pelo [`scripts/render.mjs`](file:///C:/Sens/Design/engines/cinematic-engine-lab-2.5d/scripts/render.mjs) | Defina o nome específico do episódio/vídeo (ex: `ep01-vibecoding-ia.mp4`) |

---

## 9. Receita Pronta para um Novo Vídeo (Copy-Paste)

### Exemplo de `.env` para Episódio de Notícias de IA
```env
ENV=production
DEBUG=false
REMOTION_APP_ACCENT_COLOR=#32E6E2
REMOTION_APP_ALERT_COLOR=#F5A524
REMOTION_APP_WINDOW_BG=#0b0e14
REMOTION_APP_DIFF_ADD_COLOR=#10b981
REMOTION_APP_DIFF_REMOVE_COLOR=#ef4444
REMOTION_APP_HANDLE=@meowmultiversoia
REMOTION_APP_DIRECTOR_NAME=MIZAK
REMOTION_APP_BRAND_NAME=SENS LABS
REMOTION_APP_CTA_KEYWORD=ENGINE
REMOTION_APP_SPRING_SPEED=1.2
REMOTION_APP_ENABLE_HEAVY_PARTICLES=true
REMOTION_APP_OUTPUT_FILENAME=ep01-ia-news-25d.mp4
```

### Comandos de Exportação
```bash
# Renderiza a composição Master (9 Atos) -> out/<REMOTION_APP_OUTPUT_FILENAME>
npm run render

# Renderiza o Storyboard JSON (mock_storyboard.json) -> out/<REMOTION_APP_OUTPUT_FILENAME>
npm run render:storyboard

# Sobrescrita pontual no PowerShell antes de renderizar
$env:REMOTION_APP_OUTPUT_FILENAME="teste-rapido.mp4"; npm run render:storyboard
```

---

## 10. Injeção de Áudio (`public/audio/voice.mp3`) e Telemetria

Para acoplar narração gerada por orquestradores externos (ex: `ContentAITech`), injete o arquivo de áudio em `public/audio/voice.mp3` e configure via `.env` ou via campo opcional `audio` no `src/data/mock_storyboard.json`:

- **Via `mock_storyboard.json`**:
  ```json
  "audio": {
    "src": "audio/voice.mp3",
    "volume": 1.0,
    "startFromFrame": 0,
    "durationInSeconds": 14.5
  }
  ```
  Quando `audio.durationInSeconds` excede a soma das cenas, `computeStoryboardTimeline` estende automaticamente a última cena para evitar corte abrupto da narração.
- **Via `.env`**:
  - `REMOTION_APP_AUDIO_SRC=audio/voice.mp3` (vazio por padrão; sem áudio injetado o render prossegue sem erro 404)
  - `REMOTION_APP_AUDIO_VOLUME=1.0`
  - `REMOTION_APP_SHOW_TELEMETRY=false` (oculta o rodapé de telemetria em renders automatizados; defina `true` para depuração visual)
