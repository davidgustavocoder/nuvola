# Roteiro de movimento — Nuvola (DEMO) · modo carregado (rodada 2)

Base: Vite + GSAP (ScrollTrigger, SplitText, CustomEase) + Lenis. Código em `site/js/motion/`.
Curva-assinatura `assinatura` = `M0,0 C0.2,0.9 0.32,1 1,1` (sai rápido, assenta devagar, como uma colherada pousando).
Durações-base: curta 0,35 s · média 0,7 s · longa 1,2 s.
Níveis: **completo** (≥ 1024 px, mouse, aparelho forte) · **leve** (celular/fraco: distâncias menores, sem palavra gigante, sem ponteiro) · **estático** (movimento reduzido: tudo visível, troca direta, sem Lenis).

Hierarquia: momento-assinatura = **hero** (abertura + passagem de vitrine). Fortes (não vizinhos): pote viajando até "Feito aqui" e faixa horizontal "O que vai no seu gelato?". O resto é apoio.

| # | Prompt do David | Técnica | Status |
|---|---|---|---|
| 1 | Abertura em camadas do hero | timeline: pote desce (`yPercent -78`, 1,3 s) · palavra sobe por máscara · recorte de fundo e de frente · selo · descrição por último. Área de compra visível desde o 1º quadro | **feito (protótipo)** |
| 2 | R1 como passagem de vitrine | atual inclina e sai por um lado; novo chega do lado oposto com 0,12 s de sobreposição; cor, ingredientes, sabor, preço e CTA num ponto único (0,42 s); a direção segue a ordem do seletor; a última escolha vence (`progress(1)`) | **feito (protótipo)** |
| 8 | Cena em 3 planos | fundo (palavra + ingrediente discreto) · pote · frente (recorte maior sobre a base); rolagem: +30 % / +18 % / −6 % / −48 %; ponteiro: −14/10/16/30 px; flutuação pequena, pausável, parada fora da tela | **feito (protótipo)** |
| 3 + 10 | Pote conduz hero → "Feito aqui" + faixa bege do copo | `.viajante` (clone do pote ativo) com scrub do topo até o selo; vertical linear com a rolagem (fica no quadro), lateral e escala com `power1.inOut`, inclina −14° ao cruzar a faixa; troca de mãos hero → viajante → selo em 5 % do trecho. A faixa (`.faixa`, tipografia espaçada do rótulo do copo) corre −28 % e um véu com a cor do sabor some até 55 % da tela (pastel → cacau). Celular: sem viajante, pote do selo entra curto (dois enquadramentos) | **feito** |
| 4 | Entradas em blocos (Monte seu pote) | título (máscara) → figura 500 ml / 1 L → 3 itens (tamanho, sabores, WhatsApp) com stagger 0,09; o montador nunca some | **feito** |
| 5 | Revelação tipográfica | SplitText `mask`: h1 por letra (0,012 s; palavras no celular); h2 por palavra (linhas no celular); `aria` automático mantém um título semântico; `autoSplit` preserva o espaço final | **feito** |
| 6 | Cascata do catálogo | `ScrollTrigger.batch` nos `.cartao__btn` (lote que entra junto sobe junto); filtro: fade de 0,35 s só nos visíveis + `refresh` | **feito** |
| 7 | Vitrine editorial da estação | Maracujá (dez–mar): forma de nuvem própria + pote com defasagem de posição (40/90 px) e tempo (0,22 s); respira 2 ciclos (< 5 s) e para | **feito** |
| 9 | "O que vai no seu gelato?" | desktop: seção presa, `x` até o último cartão entrar inteiro (≈ 1,7 vh de trecho em 1440×900, < 250 vh); celular/reduzido: deslize nativo com `scroll-snap`, próximo cartão aparecendo e setas acessíveis | **feito** |
| 11 | Selo circular em "Feito aqui" | SVG `textPath`; entra uma vez (escala 0,72 → 1, −70°) e repousa; processo (ingrediente, preparo, textura) em texto comum | **feito** |
| 12 | 4 painéis "Qual é o seu gelato de hoje?" | mouse, foco e clique; desktop sempre 1 aberto (3fr/1fr), pote cresce por `scale`; celular: toque abre/fecha. **Exceção registrada:** `grid-template-columns` animado (4 painéis, 0,6 s; fps medido 60) | **feito** |
| 13 | Fecho "Leve a Nuvola pra casa" | 3 potes em sequência (meio = sabor ativo do hero), título por palavra; CTA "Montar meu pote" com preenchimento por `scaleY` e troca de contraste no hover/foco; assinatura "nuvola" sobe com a rolagem no rodapé | **feito** |

Ordem da página: hero → faixa → Feito aqui → estação → Monte seu pote → Sabores da casa → ingredientes → painéis → depoimentos → dúvidas → fecho → rodapé. Fortes (viajante e faixa horizontal) ficam separados por 4 seções. Trecho preso único: a faixa horizontal (< 10 % da página).

## Desempenho (Playwright, Chromium headless, 2026-12-03; página completa da rodada 2)
- Página inteira: desktop 1440 média 60 em todos os trechos (p5 ≥ 59,5); celular CPU 4× média 56–60 (abertura p5 29,9, um soluço no 1º quadro).
- Desktop 1440/1920: abertura 60 fps; trocas 60 fps (p5 60); rolagem 60 (p5 ≥ 59).
- Celular 390 com CPU 4×: abertura 58; trocas 49–60 (p5 59); rolagem 57–61.
- Ajustes que garantiram isso: grão do hero sem `mix-blend-mode`; sombra do pote **embutida na imagem** (`feDropShadow` no SVG, sombra de canvas na foto), sem `filter` em elemento que se move.

## Revisão 3 (2026-12-04): movimentos novos ou alterados
| # | Movimento | Técnica | Status |
|---|---|---|---|
| 23 | Estação sobe sobre "Feito aqui" | scrub `top bottom → top 30%`: nuvem 70 px, potes 170 px, fruta 280 px (×0,45 no celular), reversível; a cena tem margem negativa e a casa ganhou espaço embaixo (os números não ficam cobertos) | feito |
| 6 | Troca dos 3 potes | transições CSS de `transform`/`opacity`/`z-index` por `data-pos` (0,7 s): cliques rápidos redirecionam e a última escolha vence. Recortes trocam depois do `decode()`, com contador de pedido; no reduzido, a troca é direta | feito |
| 26 | Flutuação da estação | CSS em invólucros (`.estacao__boia`), com fases diferentes; fica parada durante a troca (`estacao--trocando`, 760 ms) e fora da tela (`data-fora`) | feito |
| 13 | Recortes do título flutuando | CSS em `.recorte__boia`; a entrada e a rolagem ficam no `img` (GSAP), sem conflito | feito |
| 17 | 5 estrelas | scrub `top 67% → top 50%`, stagger, a 5ª preenchida em 90 %; rótulo único "4,9 de 5"; no reduzido, estáticas | feito |
| 18/19 | Ondas | SVG com 2× a largura e `translateX(-50%)` linear (24 s / 30 s), parado fora da tela; altura reservada | feito |
| 10 | Espaços da barra | pousa (0,7 s) + 3 ciclos de flutuação (< 5 s), sem pausa necessária | feito |
| 20/21 | Painel do pedido | ScrollTrigger `pin` (sem `pinSpacing`) de `top 96px` até a grade ficar a 40 px do fim do painel. Não é animação: vale também no reduzido | feito |

Pausa: um único botão (`#pausa`) para hero, estação, recortes e ondas. Ele só aparece com uma dessas áreas na tela e sem movimento reduzido.

