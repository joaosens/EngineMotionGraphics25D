# CINEMATIC_ENGINE_BLUEPRINT.md

**DIRETRIZ ARQUITETURAL DE EXECUÇÃO**
**AUTOR:** Arquiteto de Software e Diretor Visual (Sens Labs)
**ALVO DE EXECUÇÃO:** Agente Neon (Vibecoding)
**STACK PERMITIDA:** Remotion, React, TailwindCSS, CSS 3D (`perspective`, `transform-style`), SVG, Framer Motion/Springs nativos do Remotion.
**PROIBIDO:** Three.js, WebGL nativo, Canvas complexo.
**REGRA DE OURO:** A estética do vídeo de referência deve ser replicada pixel a pixel. O objetivo é a recriação exata da paleta, física e ambiência do material fornecido.

---

## 1. VISÃO GERAL DA ENGINE E FILOSOFIA 2.5D

A retenção deste vídeo é construída sobre uma ilusão espacial. Ele não opera em 3D real, mas simulação isométrica e sobreposição de camadas em um espaço 2.5D. O Agente Neon deve tratar a DOM não como uma página web plana, mas como um palco de teatro com profundidade (eixo Z manipulado puramente via CSS). A física de movimento nunca é linear; toda transição de entrada, escala e posição obedece a curvas de mola (*springs*) com amortecimento (*damping*) calculado.

---

## 2. DISSECAÇÃO FRAME A FRAME: LÓGICA, ESTÉTICA E TIMING

Abaixo está o mapeamento exato dos eventos, cortes, cores e comportamentos físicos que o código precisa reproduzir:

* **00:00 - 00:01 (O Gancho e o Estilhaço):** A cena abre com um monitor da Apple exibindo o texto "Esse vídeo", posicionado sobre uma mesa realista. O fundo é um campo gramado sob um céu azul ensolarado com nuvens (estética "Bliss" do Windows XP). O texto tem uma sombra projetada forte. Aos 00:01, a cena não sofre um corte seco, mas uma transição de matriz: a tela estilhaça através de uma grade de quadrados laranjas que escalam de 0 a 1 em um atraso sequencial (*stagger*), preenchendo a tela e revelando o próximo ato.
* **00:02 - 00:05 (O Vazio Laranja e Tipografia Cinética):** O ambiente muda para um gradiente radial laranja (centro vibrante, bordas escurecidas em vinheta). Um personagem em pixel art (um detetive de sobretudo e chapéu) flutua no centro, movendo-se suavemente para cima e para baixo usando uma onda senoidal (física inerte). O texto ("todo mundo fazendo a MESMA pergunta", "Qual é o prompt?", "como você fez isso?") entra com animações de mola densas. As palavras surgem separadamente (stagger). A palavra "MESMA" sofre um leve *overshoot* de escala, e as perguntas orbitam o detetive em diferentes níveis do eixo Z, projetando sombras no fundo.
* **00:06 - 00:09 (A Quebra de Padrão e Queda Física):** Corte seco para um fundo vermelho-sangue escuro com gradiente. O texto "PERGUNTA ERRADA" bate com força no centro. O impacto arremessa o detetive para trás e para baixo, girando no eixo X, deixando uma fumaça de impacto em pixel art. Logo em seguida, o cenário muda: uma mesa de madeira surge no primeiro plano, com o fundo desfocado (bokeh de luzes amarelas). Um avatar quadrado laranja sobe de trás da mesa. Elementos 3D lixo (livros, cartuchos VHS) caem do topo da tela com física de gravidade, quicando ao colidir com o limite invisível da mesa.
* **00:10 - 00:13 (O Palco em Foco):** O fundo altera para uma estante de livros escura e fortemente desfocada. O avatar laranja ganha destaque. A tipografia ("Sabe o que você precisa? De um DIRETOR", "O nome dele é MIZAK") preenche o espaço lateral.
* **00:14 - 00:21 (A Masterpiece Isométrica):** Transição para a peça central da engine. Um setup de PC (mesa, teclado mecânico, mouse, luminária, planta e monitor) é renderizado em visão isométrica de cima para baixo. O CSS rotaciona todo o contêiner (eixos X e Z). O monitor exibe um editor de código com o arquivo `SKILL.md`. As frases ("E ele escreveu como editar um vídeo perfeito dentro de um arquivo de skill") surgem como placas flutuantes no espaço 3D, mas sofrem rotação inversa (*billboarding*) para ficarem 100% legíveis de frente para a câmera. A câmera executa um zoom-in lento e contínuo até mergulhar dentro da tela do monitor, preenchendo a viewport de branco.
* **00:22 - 00:27 (Espaço Sideral):** Volta ao detetive, fundo de estante. Corte rápido para um fundo espacial/galáxia escuro com estrelas, onde o texto "Mas antes de eu te ensinar, presta atenção" flutua com leve zoom out do fundo sideral.
* **00:28 - 00:41 (Matrix e a Grade Cyberpunk):** O detetive e o avatar laranja estão sobre um tapete circular vermelho, fundo desfocado. Surgem textos como "PROMPT mágico" e "CURSO", que são fisicamente chutados para fora da tela (translação rápida em X e rotação Z). Aos 00:32, o chão se transforma: uma grade tridimensional (CSS Grid com `rotateX`) aparece em verde neon/ciano escuro. Números binários (0 e 1) chovem na tela como no filme Matrix, com um gradiente linear que os faz sumir antes de tocar o chão. Surge a tipografia "SKILL", "50 kilobytes", "editor e DESIGNER".
* **00:42 - 00:49 (Sistema de Nós e Rotas):** Ícones quadrados de interface (Roteiro, Animação, Legenda, Locução, Efeito sonoro) pulam na tela. Linhas pontilhadas se desenham conectando-os, evidenciando o fluxo de automação.
* **00:50 - 00:53 (Call to Action Simulada):** Uma interface simulando a caixa de comentários do Instagram/TikTok desliza de baixo para cima sobre o fundo desfocado. O ambiente é escurecido com um overlay translúcido. A notificação final "SKILL.md - 50 KB" salta na tela com física de mola forte, selando o loop.

---

## 3. AS REGRAS CORE DO RENDERIZADOR

Agente Neon, sua implementação em React/Tailwind deve obedecer a estas invariáveis matemáticas e visuais:

1.  **Imagens e Aliasing:** Todo asset em pixel art (detetive, avatar, fumaça) deve renderizar com bordas duras. Use a classe Tailwind `rendering-pixelated` ou `style={{ imageRendering: 'pixelated' }}`. É proibido qualquer *blur* automático do navegador nessas imagens.
2.  **Sombras Espaciais:** A profundidade 2.5D é ditada puramente por `drop-shadow`. Sombras de objetos encostados no chão são densas e opacas (ex: `drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]`). Sombras de objetos flutuando (textos) são difusas e distantes (ex: `drop-shadow-[0_20px_20px_rgba(0,0,0,0.5)]`).
3.  **Kinetic Typography:** Nenhuma frase entra inteira. As `strings` precisam ser fatiadas em arrays de palavras. Cada palavra é um nó de React envolvido em um `span` `inline-block`, com uma animação de escala e translação controlada por um `spring` atrasado sequencialmente.
4.  **Respiração Inerte:** Qualquer cena sem ação principal ativa (como os fundos e os personagens parados) deve possuir flutuação senoidal (Seno e Cosseno vinculados ao `useCurrentFrame()`) em translação Y e rotação Z minúsculas. Nenhum frame da engine pode ficar 100% estático.

---

## 4. GUIA DE TRADUÇÃO TÉCNICA (REMOTION + REACT + TAILWINDCSS)

*Implemente os módulos abaixo sem acoplamento entre si. A fundação de código deve ser pragmática e isolada por cena.*

### 4.1. Transição de Matriz (Grid Dissolve)
Uma tela dividida em células, onde a opacidade e escala de cada célula é mapeada matematicamente pelo índice em relação ao tempo.

```tsx
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const GridTransition = ({ delayStart }: { delayStart: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const COLS = 12;
  const ROWS = 24;

  return (
    <div className="absolute inset-0 grid grid-cols-12 grid-rows-24 z-50">
      {Array.from({ length: COLS * ROWS }).map((_, i) => {
        const x = i % COLS;
        const y = Math.floor(i / COLS);
        const staggerDelay = (x + y) * 1.5; // Ajuste a varredura
        
        const scale = spring({
          frame: frame - delayStart - staggerDelay,
          fps,
          config: { damping: 20, stiffness: 200 },
        });

        return (
          <div 
            key={i} 
            className="bg-orange-600 origin-center" 
            style={{ 
              transform: `scale(${scale})`, 
              opacity: scale 
            }} 
          />
        );
      })}
    </div>
  );
};
```

### 4.2. Engine Isométrica e Billboarding (Ato 4)
O coração visual do palco 3D feito exclusivamente com CSS e manipulado no Remotion.

```tsx
export const IsometricStage = ({ children, cameraZoom = 1 }: any) => {
  return (
    // O Espaço Mundial e Câmera
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden bg-neutral-900" 
         style={{ perspective: '1200px' }}>
      
      // O Chão Isométrico
      <div className="relative w-[1200px] h-[1200px]" 
           style={{ 
             transformStyle: 'preserve-3d',
             transform: `scale(${cameraZoom}) rotateX(60deg) rotateZ(-45deg)` 
           }}>
           
          {/* Objeto no Chão (Teclado, Mesa) */}
          <div className="absolute top-1/2 left-1/2 w-64 h-32 bg-gray-800 rounded-md" 
               style={{ transform: 'translate(-50%, -50%) translateZ(0px)', boxShadow: '20px 20px 30px rgba(0,0,0,0.7)' }}>
          </div>

          {/* Objeto Billboarding (Frente para Câmera) - Onde entra a Tipografia */}
          <div className="absolute top-1/2 left-1/4"
               style={{ 
                 // Inverte a rotação do contêiner pai para encarar a câmera
                 transform: 'translateZ(100px) rotateZ(45deg) rotateX(-60deg)' 
               }}>
              {children}
          </div>
      </div>
    </div>
  );
};
```

### 4.3. Flutuação Orgânica (Respiração Inerte)
Física para manter os personagens vivos enquanto o código roda. O cálculo dispensa springs e usa tempo absoluto contínuo.

```tsx
const frame = useCurrentFrame();
// Ondulação de 15px de altura, ciclo completo a cada 40 frames
const floatY = Math.sin(frame / 6.36) * 15; 
// Rotação leve descompassada da translação
const floatRotate = Math.cos(frame / 8) * 3; 

<img 
  src={pixelArtAsset} 
  className="rendering-pixelated drop-shadow-[0_15px_15px_rgba(0,0,0,0.5)]"
  style={{ transform: `translateY(${floatY}px) rotate(${floatRotate}deg)` }} 
/>
```

### 4.4. Kinetic Typography System
O Agente deve processar textos longos convertendo-os em um mapa de `KineticWord`s isoladas.

```tsx
export const KineticText = ({ text, startFrame }: { text: string, startFrame: number }) => {
  const words = text.split(' ');
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div className="flex flex-wrap gap-4 text-6xl font-black text-white leading-tight">
      {words.map((word, index) => {
        const popIn = spring({
          frame: frame - startFrame - (index * 3), // 3 frames de atraso por palavra
          fps,
          config: { damping: 12, stiffness: 180, mass: 0.8 },
        });
        
        return (
          <span 
            key={index} 
            className="inline-block drop-shadow-[0_8px_8px_rgba(0,0,0,0.8)]"
            style={{ transform: `scale(${popIn})` }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};
```