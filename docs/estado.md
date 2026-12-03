# Estado — lp-gelateria

- Skill: landing-page-studio **2026-12-03 r4**
- Modo: **Computador** · Git local (main), sem remoto
- Tipo: DEMO · Intensidade: efeito isolado (R1)
Porta: 5510
- Pasta servida: direcoes/ (Etapa 3) → site/ (Etapa 3.5+)
- Ferramentas: node 26, npm 11, Python 3.15, git 2.56, Playwright 1.65.2 + Chromium em cache, serve 14 (devDeps). MCP 21st ok. Sem ffmpeg/gh (não necessários).
- Equipe: sem agentes lp-*; papéis executados pelo Diretor; revisão dupla com subagentes general-purpose.

## Etapa atual
5 — revisão dupla (subagentes independentes) em andamento.

## Feito
- Etapa 3: direção A escolhida pelo David (com acabamento tipográfico/catálogo editorial da B; refs. de princípio Dondoli, La Cremeria de Cádiz, Messina). Direções e capturas guardadas em direcoes/ e docs/direcoes-capturas/.
- Etapa 3.5/4: site/ completo; teste R1 (scripts/teste-r1.mjs) 13/13 OK; npm run qa 0 crítico / 0 importante (commit 45ca421).
- Geradores: scripts/gerar-potes.mjs (SVG por sabor), scripts/gerar-html.mjs (seletor + catálogo estáticos), scripts/gerar-og.mjs.

## Pendências
- Consolidar docs/qa.md após os pareceres; corrigir críticos/importantes; QA de novo.

## Próximo passo
Etapa 6: apresentar o preview (http://localhost:5510) ao David.
