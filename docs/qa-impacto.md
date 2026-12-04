# QA de impacto — Nuvola (DEMO) · rodada 2 · 2026-12-03

Base: capturas desk-00/01/02/03/05/08/10/12/15/17, d-perfis, cel-00/02, m-perfis, m-ingr; roteiro-movimento.md; site/js/motion/secoes.js. Sem navegador ao vivo (o movimento foi avaliado pelo código + quadros).

## Nota Awwwards (meta ≥ 8)
| Critério | Peso | Nota | Por quê |
|---|---|---|---|
| Design | 40% | 8,3 | Tipografia serifada forte, paleta pastel → cacau → pastel bem orquestrada, selo circular e assinatura "nuvola" no rodapé com acabamento de estúdio. Perde no miolo: 4 seções seguidas de cartões em fundo creme. |
| Usabilidade | 30% | 7,8 | Compra visível no 1º quadro (desktop e celular), preço sempre à vista, aviso DEMO claro. Perde: morango sobre o título "gelato?" (desk-10, m-ingr), painéis de perfil muito altos no desktop (desk-12 corta o pé), CTA dos painéis leva ao catálogo em vez de pedir. |
| Criatividade | 20% | 7,6 | Pote viajante que pousa no selo é a ideia mais memorável; passagem de vitrine boa. O resto (cascata, entradas por máscara, faixa horizontal) é repertório conhecido, bem executado. |
| Conteúdo | 10% | 8,2 | Copy específica e com origem (Bronte, Vale do Ribeira, 12 kg, −12 °C), dados fictícios identificados. |
| **Total** | | **8,0** | Na meta, sem folga. As melhorias 1–3 levam a ~8,3. |

## Cada animação tem motivo?
- Abertura em camadas + passagem de vitrine (hero): sim — apresenta o produto e torna a troca de sabor tátil. Assinatura legítima.
- Pote viajante → selo: sim — liga "o que comprar" a "como é feito". A troca hero→clone→selo é curta e reversível. Ok.
- Faixa bege do copo: sim, costura a mudança de fundo claro → cacau (o véu escurece junto).
- Selo (escala + giro −70°, uma vez): sim, marca o pouso; repousa depois. Ok.
- Títulos por máscara: apoio, consistente. Ok (risco de repetição — ver ritmo).
- Estação (nuvem + pote com defasagem + "respiração" yoyo): entrada tem motivo; a respiração (scale 1,035) é decorativa, mas curta (< 5 s). Aceitável.
- Cascata do catálogo por fileira: sim, ajuda a ler 18 itens em lotes; filtro não repete abertura. Ok.
- Recortes (morango/pistache) com parallax no cabeçalho de ingredientes: **sem motivo e com defeito** — o morango cobre o "o?" de "gelato?" no desktop e no celular.
- Faixa horizontal presa: sim, mostra origem por ingrediente como uma "feira" passando. Forte legítimo.
- Painéis expansíveis: sim (interação, não enfeite).
- Fecho (3 potes em sequência) e assinatura do rodapé em scrub: sim, fecham a história; amplitude baixa, não viram um 3º forte.

## Hierarquia (1 assinatura, ≤ 2 fortes não vizinhos)
Mantém-se. Assinatura = hero; fortes = viajante (seção 2) e faixa horizontal (seção 6), separados por estação, Monte seu pote e catálogo. Ressalva: o viajante nasce colado na assinatura — funciona porque é continuação do mesmo objeto, mas não aumentar a abertura do hero nem a rotação do viajante. A vitrine da estação está no limite de "médio"; não acrescentar mais nada nela.

## Teste dos 5 segundos (hero)
Desktop (desk-00): em 5 s fica claro "gelateria, escolha um sabor, peça pelo WhatsApp, R$ 42". Olho vai título → pote → selo de preço → CTA. A palavra-fantasma "Pistache" lê como "Pist…che" atrás do pote — textura boa, não atrapalha. Celular (cel-00): pote, título, preço e CTA na 1ª dobra; seletor 3×2 legível. **Passa.** Único ruído: o botão de pausa no desktop cola no canto do seletor.

## Ritmo da página
12 blocos é muito para uma gelateria, mas o DEMO pede vitrine de técnica. O problema não é a quantidade e sim a **monotonia do miolo**: Monte seu pote → Sabores (18 cartões) → Ingredientes (8 cartões) → Perfis (4 painéis) são quatro seções seguidas de cartões arredondados em fundo creme/branco, com o mesmo padrão "eyebrow 0X | título serifado + parágrafo". O respiro de cor só volta no fecho verde. Os vãos vazios grandes entre seções (desk-02 e desk-05, ~250 px de creme puro) acentuam a sensação de "rolar sem acontecer nada".

## Copy das seções novas
- "Pequenos lotes. Nada de estoque." — ótima, concreta.
- "Maracujá azedinho, enquanto o verão deixar." — melhor título da página; urgência sem gritar.
- "O que vai no seu gelato?" + "Da feira à cuba" — bom. Subtítulo "Oito ingredientes que sustentam a vitrine" é frio; sugestão: "Oito ingredientes, cada um com endereço. Veja em qual sabor aparece."
- "Qual é o seu gelato de hoje?" — bom; eyebrow "Para decidir" é fraco → "Teste rápido" ou "Por humor". Link "Ver os clássicos no catálogo" desvia da compra → trocar por "Pedir pote de Pistache" (mantendo o link do catálogo como secundário).
- "Leve a Nuvola pra casa" — ok; os dois botões têm o mesmo peso (contorno). Deixar "Montar meu pote" preenchido.
- Frutado e Ousado usam rosas quase iguais (desk-12): diferenciar a cor do Ousado (goiaba mais quente/terracota).

## Melhorias priorizadas (baratas)
1. **Corrigir o morango sobre o título** de "O que vai no seu gelato?": mover `.recorte--b` para a direita do título (ou `z-index` abaixo do h2 + deslocamento), desktop e celular. 10 min.
2. **Quebrar a monotonia do miolo**: dar fundo de cor à seção de perfis (ou à de ingredientes) — p. ex. cacau claro ou o verde do hero — e reduzir os vãos verticais vazios entre seções em ~30 %. 20 min, só CSS.
3. **CTA de compra nos painéis de perfil**: botão "Pedir pote de {sabor}" no painel aberto; link do catálogo vira secundário. Limitar a altura dos painéis no desktop para caberem inteiros em 900 px (desk-12 corta). 20 min.
4. **Fecho com CTA primário**: "Montar meu pote" preenchido, "Pedir pote de Pistache" em contorno. 5 min.
5. **Copy**: trocar subtítulo de ingredientes e eyebrow "Para decidir" (textos acima). 5 min.
6. **Conferir pote nos painéis**: em desk-12 o painel aberto (Cremoso) aparece sem a imagem do pote, enquanto d-perfis mostra; checar `loading="lazy"`/entrada para o pote estar presente quando o painel abre. 10 min.
