# QA técnico — rodada 2 (modo carregado)
Data: 2026-12-03 · Servidor dev http://localhost:5510 · Playwright/Chromium · WCAG 2.1 AA (skill design:accessibility-review)
Já medido antes e não repetido: R1 13/13, npm run qa 0/0, fps, build 66.8 KB gz, movimento reduzido e sem JS.

**Resumo: 0 crítico · 3 importantes · 6 sugestões.**

## Importantes
1. **Pote viajante: dois potes translúcidos sobrepostos nos primeiros ~45 px de rolagem** (`secoes.js`, `viajante()`, troca de mãos em 0–0,05 da timeline).
   Reproduzir: 1440×900, topo da página, rolar 25 px. Pote do hero com 47% de opacidade e o clone com 53%, deslocados 40 px na vertical (aos 45 px são 64 px). Aparece "nuvola nuvola" duplicado e a palavra "Pistache" vista através do pote.
   Causa: o crossfade dura 5% de um gatilho longo, e o clone desce mais rápido que o pote do hero, que ainda tem a flutuação e o parallax de -6%.
   Correção: trocar sem crossfade (`duration: 0.001` nas duas opacidades em 0) e medir o retângulo do `img` visível (`.plano--pote`), não o de `.hero__produto`. Outra opção: parar a flutuação com `scrollY > 0`.
2. **Salto e layout shift na entrada e na saída do trecho preso** (`#ingredientes`, `trilho()`, `anticipatePin: 1`).
   Reproduzir: 1440×900, rolar com a roda até "O que vai no seu gelato?". No quadro em que vira `position: fixed` (scrollY ≈ 5880), o bloco sobe 12 a 51 px a mais que a rolagem, conforme a velocidade.
   O PerformanceObserver registra 2 layout-shifts de 0,786 cada (entrada ≈ 5843 e saída ≈ 7373), CLS 1,57. No celular o CLS é 0,001.
   Correção: tirar `anticipatePin` (com o Lenis a rolagem já roda na thread principal) e conferir de novo o CLS. Se continuar, aplicar `pinReparent: false` / `pinType: 'transform'`.
3. **Máscara de linha corta descendentes nos h2 de 2+ linhas no nível leve** (`titulos()`, `mask: 'lines'`).
   Reproduzir: 390×844 touch, "Qual é o seu gelato de hoje?". O "g" de "gelato" (1ª linha) sai cortado reto, o que não acontece no movimento reduzido. A regra `:is(h1,h2) [class*='-mask'] { padding-bottom: .14em }` não basta para a Fraunces com line-height 1.02.
   Correção: aumentar para ~.24em (com margin-bottom negativa igual) só nas máscaras de linha, ou usar `mask: 'words'` também no celular.

## Sugestões
- **Faixa presa e teclado:** não prende o foco. O Tab entra em `#trilho` (foco visível, rolagem até ele), passa para os painéis, e Space/PgDn/↓ movem a faixa. Mas no modo preso as setas ←/→ não fazem nada (`scrollLeft` 0, `overflow: visible`), e o rótulo continua "role para o lado". Trocar o `aria-label` quando houver `.trilho--preso` (ex.: "…, role a página para ver todos").
- **Painéis após redimensionar:** no celular dá para fechar todos. Girando ou alargando para ≥960, ficam 0 abertos (4 colunas de 326 px), o que quebra a regra "sempre 1 aberto". Ao entrar em `largo`, abrir o primeiro se nenhum estiver aberto.
- **Ordem de tabulação no hero (R1):** os CTAs (y 663) vêm antes do seletor (y 418), que fica acima deles na tela. Avaliar a ordem no DOM.
- **.btn--montar:** faz transição de `color` (propriedade não compostável, curta, só em hover/foco). Aceitável, mas pode virar opacity numa camada de texto.
- **Véu da .casa:** na transição, o texto creme sobre o véu misturado chega a 3,61:1 (véu com 44% de opacidade), só para textos abaixo de 82% da tela, que ainda estão invisíveis (revelação "top 82%"). Quando o texto aparece, o véu está ≤22% e o contraste é ≥7:1. Sem ação, desde que o gatilho não mude.
- **Selo/viajante a 1100 px:** OK (ver abaixo). Recomendo manter o `invalidateOnRefresh` e o `onRefreshInit` atuais.

## Verificações aprovadas
**Teclado (1440×900):** 60 paradas do "Pular" até o fecho, em ordem lógica: topo, hero, estação, montador, filtros, 18 cartões, `#trilho`, painéis, dúvidas, fecho. Todas visíveis após o foco, nenhuma coberta pelo topo fixo, todas com outline de 3 px.
- Painéis `.perfil`: o foco abre o painel e expõe o CTA e o link, sem prender.
- `.trilho__btn`: escondidos no modo preso. No celular e no reduzido, 48×48, e `aria-disabled` coerente (← true no início).
- `.btn--montar`: outline e preenchimento visíveis.

**3 níveis:**
- 1440 e 390: `scrollWidth` = largura da janela, nada fora da tela.
- 390: sem viajante e sem pin, faixa com deslize nativo (botão → `scrollLeft` 308).
- Reduzido: sem Lenis, sem clone, sem pin, sem split, botão de pausa oculto, setas visíveis.
- Os 9 h1/h2 com SplitText têm `aria-label` igual ao texto e filhos `aria-hidden` (o h2 de provas não é dividido).

**Pote viajante:** reversível. No topo, o clone tem opacidade 0 e o pote do hero 1. No fim, 1440 e 1100 dão Δx = Δy = Δlargura = 0 em relação a `.casa__pouso`, e `.casa__pote` com opacidade 1. Rolagem de ida e volta sem pulo de posição (máx. 66–77 px por passo de 40 px, coerente com o percurso). O único defeito visível é o do item 1.

**Painéis:**
- Desktop: começa com 1 aberto. Clicar de novo no aberto não fecha. Hover e foco trocam, sempre 1 aberto, e `aria-expanded` acompanha `data-aberto` em todos os casos.
- Celular: o toque fecha o aberto e abre outro, `aria-expanded` coerente.

**Contraste (texto/fundo):**
| Elemento | Contraste | WCAG |
|---|---|---|
| `.faixa` #3A2F26/#EFE2CC | ≈11:1 | ok |
| `.estacao` #4F3D0C/#FBF0CD | ≈9,6:1 (lista com opacidade .8, ≈6:1) | ok |
| `.levar` #2F3B26/#E3ECD7 | ≈10:1 | ok |
| `.casa` texto mute | 8,45:1 | ok |
| `.casa` título | 13,4:1 | ok |

**CLS celular:** 0,001. No desktop, todo o CLS vem do pin (item 2).

**Regras do modo:**
- As animações GSAP usam só transform e opacity (inclusive no véu). Exceção conhecida: `grid-template-columns` nos painéis (0,6 s, desligada no reduzido). Na R1: `filter: blur` nos cartões em foco.
- Trecho preso: 1476 px = 164vh (≤250vh) e 12,6% da página de 11 696 px (≤40%).
- Movimento contínuo >5 s: só a flutuação do hero, com botão de pausa (`aria-pressed`) e pausa fora da tela e com a aba oculta. A estação respira 2,4 s e para; a faixa do copo é scrub (não roda sozinha); o pulso do seletor só roda durante o carregamento.
