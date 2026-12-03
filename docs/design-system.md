# Design system — Nuvola (DEMO) · Direção A "Vitrine em cor plena" + acabamento editorial da B

## Conceito
A vitrine da gelateria vira a página: cada sabor pinta a cena inteira na sua cor pastel e o pote é o protagonista. Em volta, um acabamento editorial (serifa macia, numeração, fios finos) dá o tom de casa autoral. Referências de princípio (David, 2026-12-03): Dondoli (clássicos/frutas/especiais com ingredientes), La Cremeria de Cádiz (origem e sazonalidade), Messina (tamanho, limite de sabores, preço e pedido claros). Identidade e assets próprios.

## Tokens (site/css/style.css :root)
- Tinta `--ink #2A231E` · creme `--cream #FBF7F1` · papel `--paper #FFFDF9` · fio `--rule #E6DDD1` · mudo `--mute #6E6259` (AA 5,6:1 sobre creme) · cacau `--night #2B201B` (seção escura).
- Por sabor (dados em js/sabores.js): `bg` (fundo pastel), `scoop` (gelato), `bits`, `deep` (texto/CTA na cena; ≥ 7:1 sobre o `bg`).
- Tipografia: Fraunces (display, SOFT 100, opsz) + DM Sans (texto). Escala: display `clamp(40px,5.4vw,84px)`, h2 `clamp(34px,4.2vw,64px)`, h3 24px, corpo 17px/1.55, legenda 13px caixa-alta +.14em.
- Espaço: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 72 · 120 (`--s1…--s9`); margens laterais `clamp(20px,4vw,56px)`.
- Raios: 12 (chips), 28 (cartões), 999 (pílulas). Sombra única `--shadow: 0 20px 40px -24px #2A231E33`.

## Layout por seção
1. **Hero (R1)** — desktop: texto à esquerda, pote à direita, nome gigante do sabor atrás (aria-hidden), seletor numerado com nome na base. Mobile: pote 190 px no topo, título 2–3 linhas, sabor ativo, CTA e seletor 3×2 com nomes, tudo em 360×800.
2. **Monte seu pote** (calmo, papel) — 3 passos + escolha de tamanho (500 ml/2 sabores · 1 L/3 sabores) + sabores escolhidos + CTA com a mensagem pronta. Aviso de demonstração.
3. **Sabores** (denso, creme) — cabeçalho editorial, pílulas de filtro (Todos · Clássicos · Frutas · Especiais · Veganos · Zero açúcar · Da estação), grade 4/3/2 colunas, cartões na cor do sabor com o pote saltando pelo topo, número 01–18, selos. Toque abre o detalhe (dialog: gaveta inferior no celular, painel lateral no desktop).
4. **Feito aqui** (escuro cacau, calmo) — origem e sazonalidade + 3 números.
5. **Quem provou** (creme) — nota 4,9 (demo) + 3 depoimentos fictícios.
6. **FAQ + CTA final** — `<details>` nativo; faixa final na cor do sabor ativo; rodapé com aviso DEMO.

## Estados
Botões: hover sobe 2 px; foco `outline 3px` na cor `deep`/`ink` com offset 3 px; ativo escala .98. Links: sublinhado com offset 4 px. Pílulas: `aria-pressed`, preenchida em tinta quando ativa. Chips do seletor: `aria-checked`, preenchido na cor `deep` quando exibido; `data-pendente` = anel girando; `data-erro` = risco + aviso.

## Movimento
- Tokens: `--dur-1 .2s` (micro), `--dur-2 .45s` (troca), `--dur-3 .7s` (revelação), stagger 90 ms, `--ease cubic-bezier(.2,.7,.1,1)`.
- Base: entrada do hero ≤ 1,1 s (título → pote → subtítulo/CTA → seletor); `data-reveal` por seção; microinterações com hover e foco.
- Só transform/opacity, com exceções pedidas pelo David na rodada 1: `filter: blur(3px) brightness(.9)` nos outros cartões do mesmo grupo ao destacar um (hover só em `hover:hover` + `pointer:fine`; mesmo destaque no foco de teclado; 250 ms) e `drop-shadow` estático no pote do hero. Sem bibliotecas. Movimento reduzido: troca direta, sem entrada, conteúdo completo.

### Efeito principal: Troca de sabor que muda a cena (R1)
- Função: mostrar que cada sabor tem identidade própria e levar o visitante direto ao pedido do sabor que ele escolheu.
- Gatilho: clique/toque ou setas no seletor (radiogroup).
- Quadros (rodada 1, pedido do David — referência: efeito de tênis do 21st.dev / Growth Supplements): início = cena A estável → 0–380 ms = pote A sai para a esquerda girando (-16°, escala .86, some no fim), ingredientes A saem, palavra gigante sobe → 160–920 ms = pote B entra da direita (+14°, escala .9) com assentamento elástico, fundo B em opacity, ingredientes B entram em cascata, selo de preço gira para -12° a partir de 380 ms → fim ≈ 920 ms = cena B completa. Exceção registrada: passa dos 600 ms da ficha original por pedido explícito do David; dados e CTA trocam já no início.
- Camadas: movem fundo (2 camadas em opacity), pote (2 imgs), palavra gigante, 3 ingredientes flutuantes (sprite `assets/img/ingredientes.svg`), selo inclinado de preço, mini-potes no seletor; estáveis: navegação, título h1, CTA (posição), seletor.
- Interrupção: a última seleção vence (contador de pedido); a imagem anterior fica até a nova estar decodificada; erro mantém a cena exibida e marca `data-erro` + aviso em `role=status`.
- Versões: desktop (palavra gigante, entrada com leve escala) · toque (sem palavra gigante, pote menor, seletor 3×2) · reduzido (troca direta).
- Propriedades animadas: transform, opacity. Cor do texto troca sem animação.
- Flutuação contínua (rodada 1): pote (4,2 s), sombra e ingredientes (5 s, defasados) em transform; parallax leve pelo ponteiro só em desktop com ponteiro fino. Botão de pausa (WCAG 2.2.2), pausa fora da tela e com a aba oculta; some com movimento reduzido.
- Asset: pote SVG por sabor (~2,5 KB, gerado de js/sabores.js); Doce de leite usa a foto do David recortada (`pote-doce-de-leite.webp`, ~50 KB, `scripts/recortar-foto.mjs`), só nele, por decisão dele · alternativa leve: o mesmo · pôster de falha: a cena anterior inteira.
- Validação: quadros 0/150/300/600 ms; casos atrasada, quebrada, três toques rápidos e rápidos terminando em quebrada (qa-e-evidencias.md).

## Evitar
Cores saturadas; fotos de banco; bandeira italiana; "melhor sorvete da cidade"; animar `height`/`background-color`; parallax no celular.
