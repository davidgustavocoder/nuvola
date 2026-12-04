# QA consolidado — rodada 2 (2026-12-03)

Revisão dupla independente: QA Técnico (`docs/qa-tecnico.md`) e Revisor de Impacto (`docs/qa-impacto.md`), subagentes que não construíram o site e não leram o parecer um do outro.

## Números
- teste-r1 13/13 · `npm run qa` 0 crítico / 0 importante (1 sugestão legítima: topo difere por causa da flutuação).
- fps: desktop 1440 média 60 (p5 ≥ 59,5) em abertura, trocas e rolagem; celular CPU 4× média 56–60.
- JS 66,8 KB gzip (orçamento 120). Trecho preso único: 164 vh (12,6 % da página).
- Nota Awwwards (Revisor de Impacto): **8,0** (Design 8,3 · Usabilidade 7,8 · Criatividade 7,6 · Conteúdo 8,2), meta ≥ 8.

## Corrigido depois das revisões
| Origem | Achado | Correção |
|---|---|---|
| Técnico (importante) | Pote duplicado e meio transparente nos primeiros ~45 px de rolagem | Troca seca hero → viajante → selo (sem crossfade); conferido: 0 quadros duplos |
| Técnico (importante) | Salto ao entrar/sair do trecho preso da faixa | Tirado `anticipatePin`; rastreio por quadro com roda do mouse: entra e sai sem salto. O CLS medido vem da troca para `fixed` do próprio pino (sem deslocamento visual) |
| Técnico (importante) | Perna do "g" cortada na máscara por linha (celular) | Folga da máscara 0,14 → 0,26 em |
| Técnico (sugestão) | Painéis sem nenhum aberto ao alargar a tela | Ao passar para ≥ 960 px, abre o primeiro |
| Técnico (sugestão) | Rótulo "role para o lado" no modo preso | Rótulo neutro |
| Impacto | Morango sobre o título "gelato?" | Recortes reposicionados (desktop e celular) |
| Impacto | Miolo monótono (4 seções creme seguidas) | Painéis sobre fundo cacau |
| Impacto | Painel sem ação de compra | "Pedir pote de …" no painel aberto + link para o catálogo; altura 460 px |
| Impacto | Dois botões com o mesmo peso no fecho | "Montar meu pote" preenchido; no hover/foco esvazia (troca de contraste) |
| Impacto | Copy fraca | "Quatro jeitos de gelato"; novo subtítulo dos ingredientes |
| Impacto | Pote invisível no painel aberto | Já corrigido antes do parecer (largura absoluta em px) |

## Fica como está (registrado)
- Ordem de Tab no hero: CTAs antes do seletor (vem da R1, ordem do conteúdo).
- Transição de `color` no `.btn--montar` (curta, só no hover/foco) e `grid-template-columns` nos painéis: exceções registradas no roteiro, fps 60.
- Abertura no celular com CPU 4×: p5 29,9 num único quadro inicial; média 55,7.
