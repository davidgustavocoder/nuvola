# Estado — lp-gelateria

- Skill: landing-page-studio **2026-12-03 r4**
- Modo: **Computador** · GitHub: davidgustavocoder/nuvola (público) · Publicado: https://nuvola-kappa.vercel.app (Vercel, deploy a cada push na main)
- Tipo: DEMO · Intensidade: **conduzido** desde a rodada 2 (lp-motion-studio pedida pelo nome) · antes: efeito isolado (R1)
Porta: 5510
- Stack: Vite 8 (raiz site/, saída dist/, estáticos em site/public/) + GSAP 3.15 + Lenis 1.3. Dev: npm run dev (porta 5510). fps: npm run fps.
- Ferramentas: node 26, npm 11, Python 3.15, git 2.56, Playwright 1.65.2 + Chromium em cache, serve 14 (devDeps). MCP 21st ok. Sem ffmpeg/gh (não necessários).
- Equipe: sem agentes lp-*; papéis executados pelo Diretor; revisão dupla com subagentes general-purpose.

## Etapa atual
Revisão 3 (pedido do David, 26 marcações; além das 2 rodadas do contrato) aplicada e testada. Aguardando a aprovação do David.

## Feito
- Revisão 3, complemento (2026-12-04): recortes originais do David (pistache-noz, pistache-grao, maracuja, maracuja-sementes) em WebP transparente no hero, na estação e na faixa. Não sobrou nenhum SVG de ingrediente. A fruta da estação cobre até ~10% da caixa do pote lateral, só no canto da base. teste-r3 39/39, teste-r1 13/13, build e qa 0/0.
- Revisão 3 (2026-12-04): 18 potes fotográficos em todo o site, com recortes fotográficos de ingredientes (pistache e maracujá continuam ilustrados, ver docs/assets.md). Estação virou carrossel de 3 potes com tema comum (site/js/tema.js). "+" no catálogo, miniaturas no pedido, espaços na barra e painel do pedido fixo até a grade. Também: avaliações com estrelas, ondas, recortes flutuando, pausa única (site/js/boias.js) e reduzido ao vivo. Resultados: teste-r3 39/39, teste-r1 13/13, qa 0/0 (1 sugestão legítima), fps desktop 60 e celular 4× 56–60. Evidências em docs/entrega-r3/ e docs/qa-auto/r3/; gravação em docs/reel/estacao-e-pedido.webm.
- Etapa 3: direção A escolhida pelo David (com acabamento tipográfico/catálogo editorial da B; refs. de princípio Dondoli, La Cremeria de Cádiz, Messina). Direções e capturas guardadas em direcoes/ e docs/direcoes-capturas/.
- Etapa 3.5/4: site/ completo; teste R1 (scripts/teste-r1.mjs) 13/13 OK; npm run qa 0 crítico / 0 importante (commit 45ca421).
- Geradores: scripts/gerar-potes.mjs (SVG por sabor), scripts/gerar-html.mjs (seletor + catálogo estáticos), scripts/gerar-og.mjs.

- Rodada 2: 13 prompts (roteiro em docs/roteiro-movimento.md): seções novas Vitrine da estação, O que vai no seu gelato?, Qual é o seu gelato de hoje?, Leve a Nuvola pra casa; Feito aqui logo após o hero (pote viajante + faixa + selo). teste-r1 13/13; npm run qa 0/0 (1 sugestão legítima); fps desktop 60 / celular 4× 56–60; JS 66,8 KB gzip.
- Rodada 1: hero flutuante, troca lateral, ingredientes, selo, mini-potes, foto do Doce de leite, destaque dos cartões, ordem pote → sabores. teste-r1 13/13, npm run qa 0 crítico / 0 importante (1 sugestão: topo difere por causa da flutuação, legítimo).

## Pendências
- Nenhuma (licença das fotos de ingredientes confirmada pelo David em 2026-12-04).

## Próximo passo
- No portfólio desde 2026-12-04 (site-portfolio, ficha 'nuvola'; capturas por scripts/portfolio.mjs).
O David aprova a revisão 3. Depois vem a Etapa 7: entrega, README, reel e propostas para o cofre.
