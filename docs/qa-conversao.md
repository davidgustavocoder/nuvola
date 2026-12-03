# QA de conversão: Nuvola (DEMO)

Revisor de Conversão, 2026-12-03. Parecer independente (não li `qa-tecnico.md`).
Base: `docs/briefing.md`, `estrategia.md`, `copy.md`, `design-system.md`; código em `site/`; capturas `qa-auto/45ca421`, `qa-auto/r1`, `direcoes-capturas`. Também fiz capturas novas com Playwright em 360×800 e 1440×900: primeira tela, troca de sabor, rolagem completa, gaveta e barra "Meu pote".

Medidas da primeira tela em 360×800: pote 72–271 px, h1 307–407, nome do sabor 454–482, CTA 519–567 (48 px), seletor 583–685 (botões de 48 px). O hero termina em 709 px. Altura total da página: 9.193 px no celular e 8.036 px no desktop. Só o catálogo ocupa 3.461 px no celular e 4.080 px no desktop.

## Resumo

A página converte bem no essencial. Em 5 segundos dá para entender o que é (gelato artesanal), o que fazer (escolher o sabor e pedir o pote) e quanto custa. A troca de sabor muda fundo, pote, nome, preço e destino do CTA juntos. O caráter de demonstração está presente sem poluir a tela.

Os problemas estão em três frentes:
1. **Uma instrução falsa no montador.** Ela quebra o fluxo de montar o pote.
2. **Ordem e clareza do pedido com mais de um sabor.** O montador aparece vazio antes do catálogo, e o preço dos especiais é ambíguo.
3. **Distância até a meta "tipo Awwwards".** O produto é a mesma ilustração em 24 cores, o catálogo é uma grade uniforme muito longa e falta um momento de direção de arte fora do hero.

## Problemas

### Crítico

**C1. O montador manda tocar num sabor do topo, mas isso não adiciona nada ao pote**
- Onde: `index.html:107` (`#montador-vazio`) e `js/main.js`, função `selecionar()`.
- Evidência: o texto diz "Escolha no catálogo abaixo ou toque em um sabor no topo da página". Na prática, `selecionar()` só troca a cena. `adicionar()` só é chamado pelo `#detalhe-add`, dentro da gaveta. Quem segue a instrução volta ao hero, toca em "Morango", e o pote continua "(0 de 2)". É uma promessa quebrada no passo mais importante do funil.
- Correção, em uma de duas opções:
  - (a) Trocar o texto por "Toque em um sabor no catálogo abaixo e use **Adicionar ao meu pote**."
  - (b) Melhor para conversão: pôr no hero um botão secundário "+ Pôr no meu pote" ao lado do CTA, ligado a `adicionar(exibida)`, com aviso em `role=status`.

### Importante

**I1. O montador vem antes do catálogo e aparece vazio**
- Onde: seção 2 (`#como-pedir`) antes da seção 3 (`#sabores`).
- Evidência: no celular, a seção 2 tem 1.596 px. São três cartões de passo que ocupam uma tela inteira, e depois um painel escuro com "Seus sabores (0 de 2)" e o botão "Enviar pedido no WhatsApp" ativo sem nenhum sabor. O visitante vê o formulário antes de ver o que pode escolher. Ao terminar o catálogo, precisa subir uns 3.500 px para enviar. A barra "Meu pote" ajuda, mas o caminho continua sendo de ida e volta.
- Correção: manter as 6 seções e trocar a ordem para Hero, Sabores, Monte seu pote. Os passos viram uma linha horizontal compacta no topo do montador, em vez de três cartões altos. Se a ordem atual ficar, o estado vazio deve trazer um botão "Escolher sabores ↓" para `#sabores`, e o CTA deve dizer "Pedir e escolher os sabores no WhatsApp" quando não houver sabor escolhido.

**I2. O preço dos especiais é ambíguo, o que contraria o princípio Messina**
- Onde: gaveta (`#detalhe-preco`: "R$ 48 (especial: +R$ 6 por pote)"), montador ("Especiais custam R$ 6 a mais") e cartões ("Especial · +R$ 6").
- Evidência: o cálculo em `desenharPote()` cobra **R$ 6 por sabor especial**. Já a gaveta diz "por pote". Um pote de 1 L com 3 especiais custa R$ 92, e nenhum texto deixa isso claro.
- Correção: usar um termo só em todo o site, "+R$ 6 por sabor especial". Na gaveta, mostrar "500 ml · R$ 48 · 1 L · R$ 80". No montador, mostrar a linha de acréscimo ("2 especiais · +R$ 12") acima do total.

**I3. A sazonalidade se contradiz, o que contraria o princípio La Cremeria**
- Onde: `sabores.js` (selos `estacao`), cartões e bloco "Na vitrine desta estação" (`index.html:336–344`).
- Evidência:
  - Banana tem o selo "Da estação", mas o bloco diz "o ano todo, se a feira deixar".
  - Matcha tem o selo "Da estação", mas a origem diz "Só no inverno e na primavera" e o bloco diz "jun — nov".
  - Morango mostra safra "mai — nov" e está no hero e no selo "Da estação" em dezembro.
  - Matcha é chá, sem safra de feira.
  - Quem lê com atenção, como um júri ou um cliente do estúdio, percebe que a origem e a safra são decorativas.
- Correção:
  - Definir a estação de referência da demo (verão: dez–mar) e deixar o selo coerente com ela: manga, maracujá e limão "Da estação"; morango fora de safra (ou na versão "de Atibaia, congelado na safra").
  - Tirar o selo de banana e matcha.
  - O bloco da seção "Feito aqui" deve listar exatamente os sabores com o selo.

**I4. O hero não diz onde nem em quanto tempo entrega, e essa é a objeção nº 1**
- Onde: primeira tela, celular e desktop.
- Evidência: "Chega derretido?" e "40 min, caixa térmica" só aparecem nos passos e no FAQ. No celular, o subtítulo e a nota ficam escondidos (`.hero__sub`, `.hero__nota` com `display:none`), e a primeira tela não fala de entrega, bairro nem retirada. O teste dos 5 segundos acerta o "o quê" e o "o que fazer", mas falha no "para quem / onde": nada diz que é um serviço local.
- Correção: uma microlinha sob o preço, nos dois tamanhos de tela: "Caixa térmica · entrega em até 40 min no bairro ou retirada sem fila". Na largura de 360 cabe em duas linhas de 13 px. Há folga, porque o hero termina em 709 px e sobram 91 px.

**I5. No celular, o WhatsApp não parece demonstrativo no ponto de clique**
- Onde: `.hero .aviso-demo { display:none }` abaixo de 960 px.
- Evidência: em 360×800, o único sinal de demo é o "DEMO" pequeno na pílula do topo. O CTA "Pedir pote de Pistache" abre o WhatsApp num número fictício sem nenhum aviso por perto. O brief pede "WhatsApp claramente demonstrativo".
- Correção: escolher uma das duas opções.
  - (a) Mostrar no celular a linha "Demonstração: número fictício" em 12 px logo abaixo do CTA. Cabe na folga citada em I4.
  - (b) Interceptar o primeiro clique nos links `wa.me` com um aviso curto: "Isto é uma demonstração. A mensagem que seria enviada é: …", com os botões "Abrir mesmo assim" e "Fechar". A opção (b) também vende o recurso da mensagem pronta para quem avalia o portfólio.

**I6. A meta "tipo Awwwards" ainda não foi atingida: o produto e o catálogo parecem template**
- Onde: hero, catálogo e "Feito aqui".
- Evidência:
  - (1) O pote é o mesmo SVG em todos os 18 sabores e no hero. Muda só a cor da bola. Cacau, Café, Avelã e Cacau zero são quase indistinguíveis lado a lado (captura do desktop, linha 2 dos Clássicos). Também não há nenhum ingrediente na cena: nem pistache, nem folha de manjericão, nem semente de maracujá.
  - (2) O catálogo tem 18 cartões idênticos em grade 3×n, com 96 px de intervalo vertical. São 4.080 px de rolagem sem variação de ritmo. É o maior trecho da página e o menos editorial.
  - (3) "Feito aqui" é só texto e números grandes, sem nenhuma imagem ou ilustração de processo.
  - (4) Fraunces + DM Sans com rótulo em caixa-alta espaçada é hoje uma combinação muito vista. Faltam detalhes próprios: numeração de seção 01–06 da direção B, fios, uma marca desenhada.
  - (5) Não há textura nenhuma. Os fundos são chapados e o gradiente do pote é genérico.
- Correção, em ordem de impacto e sem aumentar o movimento:
  - Dar a cada sabor de 2 a 4 elementos de ingrediente em SVG ao redor do pote (pistache partido, morango cortado, fava de cacau, folha de matcha), posicionados por sabor. Na troca do hero, eles entram com um pequeno atraso em relação ao pote, o que dá a "assinatura" da R1.
  - Variar a forma da bola por família: sorbet mais liso e brilhante, cremoso com veios, especial com calda.
  - Fazer o catálogo editorial, no estilo Dondoli. Em cada grupo, um cartão de destaque em 2 colunas com o pote grande e a lista de ingredientes. Os demais podem virar linhas de "cardápio": nome em Fraunces, ingredientes em uma linha, selos e preço, com o pote pequeno à direita. Isso corta a altura pela metade e lê como menu de casa autoral.
  - Em "Feito aqui", uma ilustração de linha (a cuba, a feira, um mapa simples de origens com Bronte, Bahia e Atibaia) no lugar do vazio à direita dos números.
  - Aplicar uma granulação leve (SVG `feTurbulence` em 3–4 % de opacidade) no fundo do hero e nas seções creme.
  - Numerar as seções no rótulo ("02 — Como pedir"), como na direção B.

**I7. O CTA final leva de volta ao montador em vez de pedir**
- Onde: `.final` (`index.html:370–373`).
- Evidência: o botão "Montar meu pote" é uma âncora para `#como-pedir`, que fica uns 5.000 px acima. A copy aprovada era "Montar meu pote no WhatsApp". A faixa já vem pintada na cor do sabor ativo, mas não diz qual sabor é, e o fim da página é o ponto de maior intenção.
- Correção:
  - CTA principal: "Pedir pote de {sabor ativo}" para `wa.me`, com o mesmo `data-v="cta"` do hero.
  - CTA secundário: "Montar com 2 ou 3 sabores" para `#como-pedir`.
  - Se houver sabores no pote, o principal passa a ser "Enviar meu pote (2 sabores · R$ 84)".
  - Um pote pequeno do sabor ativo na faixa amarraria o fim ao começo.

### Sugestão

**S1. Faixa morta abaixo do hero no celular**
- Onde: entre 709 e 800 px.
- Evidência: o hero acaba em 709 px e o resto da primeira tela é creme vazio, porque é o padding da seção seguinte.
- Correção: usar `min-height: 100svh` no hero com o seletor encostado embaixo, ou reduzir o padding superior de `.pote-sec` no celular para o rótulo "Como pedir" aparecer como gancho de rolagem.

**S2. A palavra gigante colide com o texto no desktop**
- Onde: `.hero__palavra` em 1440.
- Evidência: "Morango" começa em x≈515 e passa por trás do subtítulo, que vai até x≈543, e da linha "gelado.". "Pistache" fica cortada pelo pote ("Pis…che").
- Correção: ancorar a palavra na coluna do produto (`left: 50%`), com o pote na frente e a palavra centrada atrás dele, ou limitar com `clip-path` à coluna direita.

**S3. A troca R1 tem função, mas é um crossfade genérico**
- Onde: `qa-auto/r1/troca-150ms.png` e `troca-300ms.png`.
- Evidência: aos 150 ms o pote novo já está assentado e o texto troca seco. Só a palavra gigante desliza. A função está cumprida: o sabor, o preço e o CTA trocam em sincronia, e a interrupção e o erro foram testados e estão OK. Falta um gesto próprio de marca.
- Correção, dentro do orçamento de transform/opacity:
  - A bola cai 12 px no copo, que não se move.
  - Os ingredientes de I6 entram com 60–90 ms de atraso.
  - O nome do sabor sobe 8 px com máscara.
  - No celular, manter só a bola caindo.

**S4. No celular, os cartões do catálogo escondem a descrição**
- Onde: `.cartao__nota { display:none }` abaixo de 600 px.
- Evidência: no celular, o cartão mostra só o nome, os selos e "Ingredientes e origem +", que quebra em duas linhas. A referência Dondoli pede que o ingrediente apareça de cara.
- Correção: mostrar uma linha curta de ingredientes (`-webkit-line-clamp: 2`, 13 px) e trocar "Ingredientes e origem" por "Detalhes" para não quebrar a linha.

**S5. A ficha "Na vitrine desta estação" quebra de jeito inconsistente no celular**
- Onde: bloco `.estacao` em 360.
- Evidência: "Matcha · jun — nov" fica numa linha só, e os outros itens empilham o período embaixo do nome.
- Correção: empilhar sempre no celular (`flex-direction: column` abaixo de 600 px), ou usar grid com o período alinhado à direita e quebra controlada.

**S6. A barra "Meu pote" quebra o texto em 360**
- Onde: `#barra-pote`.
- Evidência: "Meu pote 1 de 2 sabores" ocupa duas linhas, e o botão "Ver pedido" também quebra.
- Correção: usar "Pote · 1/2" e "Ver pote", ou `white-space: nowrap` com fonte de 15 px. Vale incluir o total: "1/2 · R$ 42".

**S7. A gaveta não confirma visualmente a adição**
- Onde: `#detalhe-add`.
- Evidência: depois de "Adicionar ao meu pote", a mensagem em `#detalhe-status` fica abaixo da dobra em 360×800, e o botão não muda.
- Correção: o botão passa a "No seu pote ✓ · Ver pedido" e leva a `#como-pedir`. Manter o `role=status` para o leitor de tela.

**S8. Incoerências entre grupo e descrição**
- O grupo Clássicos se apresenta como "Base de leite fresco e nata", mas inclui o Cacau 70% vegano, feito à base de água.
- Coco queimado e Banana assada viraram Especiais, com +R$ 6.
- Cacau zero é Especial e custa mais, o que penaliza o público zero açúcar. Ele também leva "chocolate 85%", que contém açúcar, contradizendo "sem adição de açúcar".
- Correção:
  - Trocar o subtítulo de Clássicos para "Receitas que não saem da vitrine".
  - Pôr Cacau zero em Clássicos.
  - Trocar o ingrediente por "massa de cacau 100%".

**S9. Singular e plural divergem**
- O cartão diz "Especial" e a gaveta diz "15 · ESPECIAIS", porque `GRUPOS` usa o plural.
- Correção: usar o singular `g1` na gaveta.

**S10. A nota da seção "Quem provou" tem hierarquia confusa**
- Evidência: o `h2` começa com "de 612 avaliações". Para leitor de tela, o título da seção fica sem sentido, e "(números de demonstração)" está dentro do h2.
- Correção: usar o h2 "Quem provou", com "4,9 de 612 avaliações" num `p` grande e o aviso de demo como legenda.
- Os depoimentos poderiam citar o sabor e o tamanho pedidos, com um ponto na cor do sabor. Isso reforça a vitrine e o pedido de pote.

**S11. O título do FAQ está desalinhado do rótulo no desktop**
- Evidência: o rótulo "DÚVIDAS" fica no topo, e "Antes de pedir" fica centralizado na vertical, cerca de 120 px abaixo.
- Correção: usar `align-self: start` em `.sec__cab` dentro de `.duvidas`.

**S12. O desktop usa 3 colunas e o design system pede 4/3/2**
- Evidência: em 1440 há 3 colunas com 96 px de intervalo vertical.
- Correção: se a grade ficar, usar 4 colunas a partir de 1280 px e intervalo de 72 px. Se o catálogo virar lista editorial (I6), atualizar o design system.

**S13. Falta o og-image**
- Evidência: o `og:image` aponta para `og-image.png`, que não existe em `site/`. Para uma peça de portfólio compartilhada por link, a prévia sai vazia.
- Correção: gerar uma imagem de 1200×630 com o hero do Pistache.

**S14. Ponto de ortografia e tom**
- O texto está correto e o tom está bom (leve, "você", sem exclamações em série).
- `estrategia.md` cita "6 veganos" e o site diz 8. O site é coerente com o catálogo, mas vale atualizar a doc.
- "Toque para provar com os olhos" funciona. "Pedir só este sabor" na gaveta poderia ser "Pedir pote só de Matcha".

## O que funciona

- **Teste dos 5 segundos, em grande parte.** O rótulo "Gelato artesanal · feito hoje", o pote e o h1 "Escolha um sabor. O resto a gente leva gelado." dizem o que é e o que fazer. O preço aparece já na primeira tela (500 ml · R$ 42 ou 1 L · R$ 74).
- **Primeira tela no celular em 360×800.** Ela cumpre o contrato: sabor ativo com nome e número (01 / 06 · Clássico), CTA "Pedir pote de Pistache" em 519–567 px e seletor 3×2 com nomes e áreas de toque de 48 px, tudo acima de 700 px.
- **A R1 tem função real.** Fundo, pote, nome, nota, preço, cor do CTA, cor do topo, `theme-color` e até a faixa final mudam juntos. O CTA leva a mensagem do sabor escolhido. Os casos de atraso, falha e toques rápidos foram testados (`qa-auto/r1/resultado.md`). O movimento reduzido faz a troca direta.
- **CTA repetido sem insistência.** Há CTA no topo fixo ("WhatsApp DEMO"), no hero, no montador, na gaveta, na barra "Meu pote" e na faixa final.
- **As três objeções da estratégia estão respondidas.** Derretimento aparece nos passos e no FAQ. Vegano e zero açúcar têm filtros, selos e FAQ. Preço e funcionamento aparecem no hero, no montador e nos 3 passos.
- **Montador com regras claras.** Ele aplica o limite de sabores por tamanho, a mensagem de limite é ótima ("Troque para 1 L ou tire um sabor") e o WhatsApp recebe tamanho, sabores e total.
- **O catálogo segue os princípios pedidos.** Ele separa Clássicos, Frutas e Especiais com subtítulo, a gaveta mostra ingredientes e origem/safra, e os filtros têm contagem viva ("2 sabores zero açúcar") e estado vazio com saída.
- **Ritmo de cor.** Há alternância entre papel, creme, cacau escuro e a cor do sabor, e a seção escura "Feito aqui" funciona como respiro. As cores pastel conversam entre si, e o `deep` de cada sabor dá contraste alto aos textos da cena.
- **Tipografia de display.** Fraunces SOFT nos títulos grandes ("Escolha um sabor.", "4,9", "Qual sabor vai hoje?") tem presença de marca.
- **O caráter de demonstração aparece em vários pontos sem atrapalhar.** Está no topo, no hero do desktop, no montador, na nota das avaliações, no rodapé, no JSON-LD e na própria mensagem do WhatsApp. Só falta reforçar no celular (I5).
- **O escopo foi respeitado.** São exatamente 6 seções.
