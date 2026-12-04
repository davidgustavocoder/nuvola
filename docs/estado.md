# Estado — lp-gelateria

- Skill: landing-page-studio **2026-12-03 r4**
- Modo: **Computador** · Git local (main), sem remoto
- Tipo: DEMO · Intensidade: **conduzido** desde a rodada 2 (lp-motion-studio pedida pelo nome) · antes: efeito isolado (R1)
Porta: 5510
- Stack: Vite 8 (raiz site/, saída dist/, estáticos em site/public/) + GSAP 3.15 + Lenis 1.3. Dev: npm run dev (porta 5510). fps: npm run fps.
- Ferramentas: node 26, npm 11, Python 3.15, git 2.56, Playwright 1.65.2 + Chromium em cache, serve 14 (devDeps). MCP 21st ok. Sem ffmpeg/gh (não necessários).
- Equipe: sem agentes lp-*; papéis executados pelo Diretor; revisão dupla com subagentes general-purpose.

## Etapa atual
Rodada 2 de 2 (última; exceção de DEMO: 13 prompts de animação e ~9 seções) — Etapa 3.6 da lp-motion-studio: protótipo do momento-assinatura (hero) apresentado; aguardando ok do David para seguir com os prompts 3–7 e 9–13 (ver docs/roteiro-movimento.md).

## Feito
- Etapa 3: direção A escolhida pelo David (com acabamento tipográfico/catálogo editorial da B; refs. de princípio Dondoli, La Cremeria de Cádiz, Messina). Direções e capturas guardadas em direcoes/ e docs/direcoes-capturas/.
- Etapa 3.5/4: site/ completo; teste R1 (scripts/teste-r1.mjs) 13/13 OK; npm run qa 0 crítico / 0 importante (commit 45ca421).
- Geradores: scripts/gerar-potes.mjs (SVG por sabor), scripts/gerar-html.mjs (seletor + catálogo estáticos), scripts/gerar-og.mjs.

- Rodada 1: hero flutuante, troca lateral, ingredientes, selo, mini-potes, foto do Doce de leite, destaque dos cartões, ordem pote → sabores. teste-r1 13/13, npm run qa 0 crítico / 0 importante (1 sugestão: topo difere por causa da flutuação, legítimo).

## Pendências
- Foto do pote de pistache: o David mandou na conversa, mas o arquivo não está no disco; salvar em materiais/pote-pistache-original.(webp|png) e rodar scripts/recortar-foto.mjs (marcar foto: true no sabores.js).
- Opcional: fotos no mesmo padrão para os outros 5 destaques, se o David gerar (hoje só o Doce de leite é foto).

## Próximo passo
Com o ok do David: prompts 3 (pote viajante) e 5 (tipografia), depois seções novas (7, 9, 12, 13), divisória (10), selo (11), entradas (4, 6). Ao fim: build, shots, fps, revisão dupla (QA técnico + impacto).
