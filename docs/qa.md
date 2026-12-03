# QA consolidado — v0.1 (pré-revisão do David)

Revisão dupla com subagentes independentes (QA Técnico: docs/qa-tecnico.md · Conversão: docs/qa-conversao.md), feita no commit 45ca421, sem um ler o outro. Medições em **emulação** (Chromium headless, Playwright, 360×800 e 1440×900); sem aparelho real, sem leitor de tela, sem medição de fps.

## Corrigido (commit 46621a1 e seguinte)
| Origem | Gravidade | Achado | Correção |
|---|---|---|---|
| Técnico | crítico | Anel de foco na cor do texto, invisível nos botões cheios (1,0–1,28:1) | Anel em tinta + halo claro de 6 px; nas seções escuras, anel creme + halo escuro |
| Conversão | crítico | O estado vazio mandava "tocar no sabor do topo", o que não adiciona nada ao pote | Texto novo ("toque em um sabor do catálogo e em Adicionar ao meu pote"); ordem Hero → Sabores → Monte seu pote |
| Técnico | importante | Foco escondido sob o cabeçalho fixo e a barra "Meu pote" | `scroll-padding: 84px 0 96px` |
| Ambos | importante | Especial: texto dizia "+R$ 6 por pote", mas o código cobrava por sabor | Agora é +R$ 6 por pote quando houver especial (máx. R$ 80 = faixa do JSON-LD) |
| Técnico | importante | Trocar de 1 L para 500 ml tirava um sabor sem aviso | Aviso em `role=status` ("tiramos X") |
| Técnico | importante | Cores animando na troca (contra a Ficha R1) | Transições de cor removidas; só transform/opacity |
| Conversão | importante | Montador vazio antes do catálogo; botão ativo com 0 sabores | Seções reordenadas; sem sabores, o botão vira "Escolher sabores" (âncora) |
| Conversão | importante | Sazonalidade contraditória em dezembro | Selos e lista da estação revistos (manga, mirtilo, maracujá; morango "volta em maio") |
| Conversão | importante | Primeira tela sem entrega/prazo | Linha "Entrega no bairro em até 40 min, em caixa térmica" no hero |
| Conversão | importante | Aviso de demonstração escondido no celular | Aviso visível no hero em todas as larguras |
| Conversão | importante | CTA final só rolava até o montador | CTA final pede o sabor ativo direto no WhatsApp + "Montar meu pote" |
| Conversão | importante (parcial) | Acabamento abaixo de "tipo Awwwards" | Feito: seções numeradas (acabamento da B), grão sutil no hero, catálogo em fileiras de cardápio (6 por grupo, ≥ 1280 px). **Pendente:** ilustrações de ingredientes na cena e potes mais diferenciados (Cacau/Café/Avelã) — proposto ao David como item de revisão |
| Técnico | sugestão | Número do seletor/erro com opacity .7 (4,3:1) | Opacity removida |

## Reteste
- `npm run qa` (46621a1): 0 crítico, 0 importante, 1 sugestão (diferença de pixel na volta ao topo; captura conferida, sem diferença visível).
- `scripts/teste-r1.mjs`: 13/13 OK (atrasada, quebrada, toques rápidos, rápidos + quebrada, teclado, filtros, gaveta com Esc e retorno de foco, limite do pote, mensagem do WhatsApp).

## Restante (sugestões, não bloqueiam)
Ver as sugestões de docs/qa-tecnico.md e docs/qa-conversao.md: ilustração de ingredientes, imagem na seção "Feito aqui", fontes auto-hospedadas (125 KB externos), teste em aparelho real.
