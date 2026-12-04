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
| 3 | Pote conduz hero → "Feito aqui" | `objeto-viajante` com scrub; celular: dois enquadramentos e passagem curta | a fazer |
| 4 | Entradas em blocos (Monte seu pote) | título → imagem → 3 itens com stagger curto; controles usáveis durante a entrada | a fazer |
| 5 | Revelação tipográfica | SplitText com máscara: letras no h1, palavras/linhas nos títulos; um único título semântico | a fazer |
| 6 | Cascata do catálogo | por fileira, só no que entra na tela; filtro atualiza sem repetir a abertura | a fazer |
| 7 | Vitrine editorial da estação | forma gráfica + pote com defasagem de posição e tempo | a fazer |
| 9 | "O que vai no seu gelato?" | `galeria-horizontal` curta no desktop; deslize nativo com `scroll-snap` no celular | a fazer |
| 10 | Divisória com a faixa bege do copo | faixa cruza a cena numa única passagem; testar parada antes | a fazer |
| 11 | Selo circular em "Feito aqui" | aparece uma vez (escala/rotação curta) e repousa; fatos também em texto | a fazer |
| 12 | 4 painéis "Qual é o seu gelato de hoje?" | expansão por mouse, foco e clique; toque no celular | a fazer |
| 13 | Fecho "Leve a Nuvola pra casa" | 3 potes em sequência, CTA "Montar meu pote" com troca clara de preenchimento | a fazer |

## Desempenho (Playwright, Chromium headless, 2026-12-03)
- Desktop 1440/1920: abertura 60 fps; trocas 60 fps (p5 60); rolagem 60 (p5 ≥ 59).
- Celular 390 com CPU 4×: abertura 58; trocas 49–60 (p5 59); rolagem 57–61.
- Ajustes que garantiram isso: grão do hero sem `mix-blend-mode`; sombra do pote **embutida na imagem** (`feDropShadow` no SVG, sombra de canvas na foto), sem `filter` em elemento que se move.
