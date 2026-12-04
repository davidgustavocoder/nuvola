## 2026-12-03
- v0.1: site completo na direção A (hero R1 com 6 sabores, catálogo de 18 sabores com filtros e gaveta, montador de pote, 6 seções).
- Revisão dupla aplicada (ver docs/qa.md): foco visível, scroll-padding, preço do especial por pote, ordem Hero → Sabores → Monte seu pote, sazonalidade de dezembro, entrega no hero, CTA final com o sabor ativo, seções numeradas, catálogo em fileiras.
- Rodada 1 de 2 (pedido do David): hero com elementos destacados do fundo e flutuando (pote, ingredientes, selo de preço inclinado, seletor elevado com mini-potes), troca de sabor saindo para o lado, botão de pausa, parallax leve no desktop; foto real só no Doce de leite; destaque nos cartões (scale 1.04 + desfoque/escurecimento dos vizinhos do grupo, também no teclado); ordem de volta para Monte seu pote → Sabores; topo sólido ao rolar.
- Rodada 2 de 2: migração para Vite + GSAP + Lenis (modo carregado); hero com abertura em camadas, cena em 3 planos e passagem de vitrine sincronizada; sombras embutidas nos potes para manter 60 fps.
- Rodada 2 (cont.): pote ativo viaja do hero até o selo circular de "Feito aqui" cruzando a faixa bege do copo (cena vai do pastel ao cacau); revelação tipográfica (letras no h1, palavras nos títulos); entradas em blocos no Monte seu pote (passos agora: tamanho, sabores, WhatsApp); cascata por fileira no catálogo ("Sabores da casa"); seções novas: vitrine da estação (maracujá), faixa horizontal de 8 ingredientes, 4 painéis de perfil, fecho "Leve a Nuvola pra casa" com 3 potes e assinatura tipográfica no rodapé. Novo scripts/shots-scroll.mjs.

## 2026-12-04
- Revisão 3 (26 marcações):
  - **Fotos:** potes fotográficos nos 18 sabores (hero, seletor, Feito aqui, estação, catálogo, detalhes, pedido, perfis, fecho e OG); recortes fotográficos no hero (4 por sabor, 2 só no desktop), na estação e na faixa; pipeline em scripts/processar-fotos.mjs.
  - **Estação:** três potes (Manga, Maracujá, Mirtilo), com setas, teclado, toque e clique no pote lateral. O pote do meio define o tema comum (fecho, onda e cor do navegador); a cena sobe sobre "Feito aqui" em 3 planos e flutua depois.
  - **Pedido:** "Tamanhos" com dois copos vazios; "+" no catálogo com aviso, motivo e saída no limite; miniaturas em "Seus sabores"; espaços com silhueta na barra; painel do pedido fixo no desktop até antes da grade.
  - **Acabamento:** desfoque dos vizinhos mais leve (0,75 px / 140 ms); fundo #F4EBE3 em Sabores; recortes flutuando no título "O que vai no seu gelato?"; potes maiores nos perfis; avaliações editoriais com 5 estrelas reveladas na rolagem; ondas entre perfis e avaliações e entre dúvidas e o fecho.
  - **Movimento:** pausa única para tudo que flutua, mostrada só quando há flutuação na tela; movimento reduzido ligado com a página aberta volta à rolagem nativa.

