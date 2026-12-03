# QA técnico — Nuvola Gelato Artesanal (DEMO)

- Data: 2026-12-03 · Parecer independente (não li `docs/qa-conversao.md`).
- Base: `site/index.html`, `site/css/style.css`, `site/js/main.js`, `site/js/sabores.js` + `docs/briefing.md`, `docs/design-system.md` (ficha R1), `docs/qa-auto/45ca421/*` e `docs/qa-auto/r1/*`.
- Norma: WCAG 2.2 AA (com o padrão do estúdio de 44 px para alvos de toque). Skill usada: `design:accessibility-review`.

## Método e ambiente

| Medição | Método | Ambiente |
|---|---|---|
| Contraste de texto e não texto | Cálculo da fórmula WCAG em Node sobre os tokens de `style.css` e os 18 pares `bg`/`deep` de `sabores.js`, incluindo as opacidades (`.78`, `.8`, `.75`, `.7`) e as camadas brancas (brilho radial `#ffffff8c`, chips `#ffffff8c`/`#ffffff59`, selos `#ffffffa6`) compostas sobre o fundo | Cálculo, sem navegador |
| Ordem de foco, foco visível, foco encoberto | Playwright: Tab e Shift+Tab pela página inteira; para cada foco, `outline` calculado e sobreposição do retângulo com o `#topo` fixo e a `#barra-pote` fixa; recortes de captura dos estados de foco | Chromium headless (Playwright 1.65) no Windows 11, **emulação** de 1440×900 e 360×800 (`isMobile`/`hasTouch` no 360), movimento reduzido ligado só para estabilizar posições |
| Radiogroup, dialog, menu, montador, filtros, âncoras, WhatsApp | Playwright com teclado (setas, Home/End, Enter, Esc, Tab) e leitura do DOM; decodifiquei todos os `href` de `wa.me` | Mesmo ambiente, emulação |
| Movimento | `document.getAnimations()` durante a troca e 3 s depois do carregamento; varredura de `transition-property` com duração > 0 em todos os elementos; contexto com `reducedMotion: 'reduce'`; contexto com JS desligado | Mesmo ambiente, emulação |
| R1 (atrasada, quebrada, toques rápidos) | `page.route` com atraso/404 por sabor, cache desligado via CDP, toques com `tap()` a cada 40 ms, conferindo seleção, nome, preço, CTA, imagem/alt, `--bg`, `theme-color`, faixa final e palavra gigante | Mesmo ambiente, emulação, 1440 e 360 |
| Peso | Soma dos corpos das respostas (descomprimidos) com rolagem até o fim | localhost:5510 (`serve`, br) |
| Leitor de tela | **Não testado com NVDA/VoiceOver.** Nomes e papéis conferidos só pelo DOM. Fps e aparelho real também não foram medidos. | — |

Evidência própria (temporária, fora do projeto): `C:\Users\david\AppData\Local\Temp\claude\s\459946865061\scratchpad\cap\` (foco-hero-cta.png, foco-pilula-ativa.png, foco-detalhe-add.png, foco-barra.png, foco-final.png, foco-montador-x.png, m360-dobra.png, m360-menu.png).

## Resumo

**Problemas encontrados:** 11 · **Críticos:** 1 · **Importantes:** 4 · **Sugestões:** 6 (mais 6 menores agrupadas no fim)

---

## Problemas

### 1. Foco invisível ou quase invisível nos botões principais — **crítico**
- **WCAG:** 2.4.7 Foco visível (AA).
- **Onde:** `style.css` linha 20 (`:focus-visible { outline: 3px solid currentColor }`) combinada com botões cuja cor de texto é igual ao fundo em volta, ou quase:
  | Elemento | Anel | Fundo em volta | Contraste do anel |
  |---|---|---|---|
  | CTA do hero "Pedir pote de …" (`.hero .btn--cheio`) | branco | pastel do sabor (`#E3ECD7`…) | 1,14–1,28:1 |
  | "Montar meu pote" (`.final .btn--cheio`) | branco | pastel do sabor | 1,14–1,28:1 |
  | "Adicionar ao meu pote" (`#detalhe-add`) | branco | papel `#FFFDF9` | ≈1,0:1 |
  | "Enviar pedido no WhatsApp" (`#montador-cta`) | tinta `#2A231E` | montador tinta `#2A231E` | 1,0:1 |
  | "Ver pedido" (`.barra-pote .btn`) | tinta | barra tinta | 1,0:1 |
  | Pílula ativa "Todos" (`.pilula[aria-pressed=true]`) | creme `#FBF7F1` | creme | 1,0:1 |
- **Evidência:** Tab real no Playwright, `outline` calculado (`rgb(255,255,255)` no CTA do hero, `rgb(42,35,30)` sobre `rgb(42,35,30)` no montador/barra, `rgb(251,247,241)` na pílula ativa) e recortes `foco-hero-cta.png`, `foco-pilula-ativa.png`, `foco-detalhe-add.png`, `foco-barra.png`, `foco-final.png`. Na pílula ativa, na barra e no botão do dialog, a captura não mostra anel nenhum. São justamente os CTAs de conversão e o filtro padrão. O design system pede "foco `outline 3px` na cor `deep`/`ink`", e o código usa `currentColor`.
- **Correção:** dar ao anel uma cor por contexto em vez de `currentColor`, por exemplo:
  ```css
  .btn--cheio:focus-visible { outline-color: var(--deep, var(--ink)); }
  .detalhe .btn--cheio:focus-visible { outline-color: var(--d-deep, var(--ink)); }
  .montador .btn--cheio:focus-visible, .barra-pote .btn:focus-visible { outline-color: var(--cream); }
  .pilula[aria-pressed='true']:focus-visible { outline-color: var(--ink); }
  ```
  Depois, refazer os recortes de foco nos 6 sabores do hero.

### 2. Foco encoberto pelo cabeçalho fixo e pela barra "Meu pote" — **importante**
- **WCAG:** 2.4.11 Foco não encoberto, mínimo (AA). Há um caso de encobrimento total, que reprova.
- **Onde:** `html` não tem `scroll-padding`. O `scroll-margin-top: 80px` vale só para `[id]` (âncoras), não para o rolamento automático de foco.
- **Evidência (Shift+Tab, 360×800):** o `summary` "Qual a área de entrega?" para em `top=0` com 64 px de altura, **totalmente** sob o topo de 68 px. As pílulas de filtro ficam com 38 de 44 px cobertos, o rádio "500 ml" com 41 de 108 px e os cartões com 38–68 px. Em 1440 os cartões e o topo ficam com 71 px cobertos. No Tab para frente, a `#barra-pote` (visível com 1+ sabor no pote) cobre 48–69 px do item focado: cartões, "Posso encomendar para festa?" (48 de 89 px).
- **Correção:** `html { scroll-padding-top: 88px; }` (o topo mede 68–71 px, mais folga). Quando a barra estiver visível, `html:has(.barra-pote:not([hidden])) { scroll-padding-bottom: 96px; }`. Se preferir não usar `:has`, a mesma regra por classe colocada pelo JS em `atualizarBarra()`.

### 3. Regra de preço do especial incoerente entre texto, ficha e mensagem do WhatsApp — **importante**
- **Onde:** `main.js` `desenharPote()` (`extra = nº de especiais × PRECO.especial`) contra a copy "Especiais… **Acrescentam R$ 6 ao pote**" (`index.html` l.258), o dialog "(especial: **+R$ 6 por pote**)" (`main.js` l.179) e o JSON-LD `"priceRange":"R$ 42–80"`.
- **Evidência:** 500 ml com Goiaba & queijo + Cheesecake gera `Total R$ 54` na mensagem pronta (a copy leva a R$ 48). 1 L com 3 especiais gera `Total R$ 92`, acima do teto de R$ 80 anunciado no JSON-LD.
- **Correção:** decidir a regra. Se for "+R$ 6 por pote com algum especial", usar `extra = pote.sabores.some(id => porId[id].grupo === 'especial') ? PRECO.especial : 0`. Se for "+R$ 6 por sabor especial", trocar a copy para "R$ 6 a mais por sabor especial" no cabeçalho do grupo, no dialog e em `#montador-vazio`, e ajustar `priceRange` para "R$ 42–92".

### 4. Trocar de 1 L para 500 ml descarta um sabor sem aviso — **importante**
- **WCAG:** 3.3.1 / 4.1.3 (mensagem de status), além de clareza do pedido.
- **Onde:** `main.js` `desenharPote()`: `pote.sabores.slice(0, lim)`.
- **Evidência:** com Goiaba, Cheesecake e Matcha em 1 L, marcar 500 ml deixa a lista em "Goiaba & queijo×Cheesecake de frutas vermelhas×" e a contagem em "(2 de 2)". O Matcha some sem mensagem. A `ul aria-live` só relê a lista; o atributo `data-anuncio` é gravado e nunca lido (código morto).
- **Correção:** ao reduzir, avisar em uma região `role="status"` (por exemplo um `<p id="montador-status" role="status">` no montador): "Pote de 500 ml aceita 2 sabores: tiramos Matcha." Melhor ainda: bloquear a troca e pedir para tirar um sabor primeiro. Remover `data-anuncio` ou usá-lo.

### 5. Cor de fundo e de texto animadas na troca de sabor (fora da ficha R1) — **importante**
- **Onde:** `style.css`: `.btn` (`background-color`, `color`), `.topo` (`color`, `background-color`, `box-shadow`), `.seletor button` (`background-color`, `color`), `.pilula` (`background-color`, `color`, `border-color`), `.tamanho span` (`background-color`, `box-shadow`), `.cartao__btn` (`box-shadow`).
- **Evidência:** `getAnimations()` 60 ms depois de clicar em Morango (1440, movimento normal) lista transições `color@topo`, `color@btn`, `background-color@btn` (CTA do hero) e `background-color`/`color` nos chips, ao lado das de `opacity`/`transform`. A ficha R1 diz "Propriedades animadas: transform, opacity. **Cor do texto troca sem animação.**" e o design system manda evitar animar `background-color`. O CTA e o topo passam ~200–450 ms com cor intermediária enquanto o resto já trocou.
- **Correção:** tirar `background-color`/`color`/`border-color`/`box-shadow` das listas de `transition` (deixar `transform` e `opacity`). Para o hover do cartão, animar a `opacity` de um `::after` com a sombra em vez de `box-shadow`.

### 6. Texto apagado abaixo de 4,5:1 no seletor — **sugestão** (falha técnica de 1.4.3, impacto baixo)
- **Onde:** `.seletor__n` (11 px, `opacity .7`, desktop) e `.seletor button[data-erro]` (`opacity .7`).
- **Evidência (cálculo):** sobre o chip branco translúcido, Maracujá dá 4,32:1 e Doce de leite 4,38:1 no número (1440). No estado de erro: Maracujá 4,28:1 e Doce de leite 4,31:1 (360). Os outros quatro passam (4,53–5,33).
- **Correção:** `opacity: .8` nos dois casos (≥ 4,9:1 em todos), ou cor sólida `color-mix(in srgb, var(--deep) 85%, white)`.

### 7. Menu e cartões sem função quando não há JS — **sugestão**
- **Onde:** `.topo__menu` (360) e `.cartao__btn`, seletor e filtros.
- **Evidência:** com JS desligado (contexto Playwright `javaScriptEnabled:false`, 360×800) o hambúrguer aparece mas não abre. No celular, sem JS, a navegação fica inacessível. O conteúdo todo aparece (bom).
- **Correção:** esconder `.topo__menu` e mostrar a `nav` em linha (rolável) quando não houver JS, por exemplo com a classe `js` no `<html>` pelo script inline: `html:not(.js) .topo__menu{display:none} html:not(.js) .menu{display:flex;overflow-x:auto}`.

### 8. Menu mobile continua aberto quando o foco sai dele — **sugestão**
- **Evidência:** no menu aberto (360), Tab passa por "Dúvidas", "WhatsApp demo", "Fechar menu" e "Pedir pote de Pistache" com o painel ainda aberto (`m360-menu.png`). Esc fecha e devolve o foco ao botão (OK).
- **Correção:** fechar em `focusout` quando `relatedTarget` estiver fora de `#menu` e do botão, e com clique fora.

### 9. SEO e compartilhamento incompletos — **sugestão**
- **Onde:** `<head>`.
- **Evidência:** faltam `og:url`, `og:image:width`/`height` (a imagem existe: 1200×630, 191 KB), `og:image:alt` e `twitter:image:alt`. O JSON-LD não tem `url`, `image` nem `telephone`, e o `priceRange` está errado (ver item 3).
- **Correção:** acrescentar essas metas e `"url":"https://nuvola-demo.netlify.app/","image":"https://nuvola-demo.netlify.app/og-image.png"` no JSON-LD.

### 10. Palavra gigante termina depois dos 600 ms da ficha R1 — **sugestão**
- **Onde:** `main.js` l.64 (atraso de 220 ms) + `.hero__palavra span` (`--dur-2` 450 ms) dão cerca de 670 ms.
- **Evidência:** leitura do código. O resto da cena (pote, fundo e textos) assenta em ≤ 480 ms. Só no desktop.
- **Correção:** atraso de 150 ms ou duração de 400 ms nessa transição.

### 11. Aviso de demo some do hero no celular — **sugestão**
- **Onde:** `.hero .aviso-demo { display: none }` abaixo de 960 px.
- **Evidência:** `m360-dobra.png`. O CTA leva a um número fictício e, na dobra, a única pista é o "DEMO" de 11 px no botão do topo.
- **Correção:** mostrar o aviso em 13 px abaixo do CTA também no celular, ou acrescentar "(demo)" ao rótulo do CTA.

### Menores (sugestão)
- **1.4.11, contorno de componentes:** borda das pílulas inativas `--rule` sobre papel/creme = 1,32/1,26:1, e contorno dos cartões de tamanho `#ffffff40` sobre tinta = 2,27:1. O texto identifica o controle, então não reprova, mas uma borda ≥ 3:1 (por exemplo `--mute` nas pílulas, `#ffffff80` nos tamanhos) deixa o estado mais claro.
- **Anel de foco do "×" no montador:** `outline` na cor `--d` (escura) fica metade sobre a pílula pastel e metade sobre o fundo tinta (`foco-montador-x.png`). Use `outline-color: var(--cream)` dentro de `.montador`.
- **Barra "Meu pote" em 1440:** "Ver pedido" quebra em duas linhas na barra de 360 px (`foco-barra.png`). Use `white-space: nowrap` ou uma barra de 400 px.
- **Dialog:** acrescentar `aria-describedby="detalhe-nota"` para o leitor anunciar a descrição ao abrir.
- **Copy sazonal:** em dezembro, "Na vitrine desta estação" lista Morango (mai–nov) e Matcha (jun–nov), que têm selo "Da estação". É coerência de demo; ajustar as safras ou a lista.
- **Fontes:** o código próprio é leve, mas as duas fontes do Google somam 125 KB (Fraunces 62 KB + DM Sans 63 KB) mais 3,9 KB de CSS. Se o orçamento de 200 KB contar as fontes, fica em ~204 KB descomprimido (ver "Verificado"). Hospedar localmente com subset latino e `preload` da Fraunces economiza uma conexão e tira a dependência externa.

---

## Contraste medido (cálculo)

| Elemento | Frente | Fundo | Pior caso | Mínimo | Resultado |
|---|---|---|---|---|---|
| Texto `deep` nos 18 fundos (hero e cartões) | `deep` | `bg` | 8,94:1 (Fior di latte) | 4,5 | Passa |
| Texto `deep` no brilho radial do hero | `deep` | `bg` + 55% branco | 9,64:1 (Limão) | 4,5 | Passa |
| Rótulos em `opacity .78` / `.8` (rótulo, `hero__num`, `cartao__meta`, aviso) | `deep` | `bg` | 4,92:1 (Fior di latte) | 4,5 | Passa |
| "DEMO" no botão do topo (`small`, `.75`) | `deep` | `bg` dos 6 do hero | 4,63:1 (Doce de leite) | 4,5 | Passa (no limite) |
| Selos (Vegano, Zero açúcar, Da estação) | `deep` | `bg` + `#ffffffa6` | 9,75:1 | 4,5 | Passa |
| Chips do seletor (inativos) | `deep` | `bg` + `#ffffff8c` | 9,93:1 | 4,5 | Passa |
| Branco sobre `deep` (CTA, chip ativo, "+" do cartão) | `#fff` | `deep` | 10,14:1 | 4,5 | Passa |
| Texto mudo | `--mute` | creme / papel | 5,54 / 5,82:1 | 4,5 | Passa |
| Mudo na seção escura | `--night-mute` | `--night` / caixa da estação | 8,45 / 7,31:1 | 4,5 | Passa |
| Texto e aviso no montador | `#E6DCD0` | tinta | 11,43:1 | 4,5 | Passa |
| Número do seletor / chip em erro (`.7`) | `deep` | chip | 4,28:1 | 4,5 | **Falha** (item 6) |
| Anel de foco branco em pastel | `#fff` | `bg` | 1,14:1 | 3 | **Falha** (item 1) |

## Teclado (Playwright, emulação)

| Componente | Tab | Enter/Espaço | Esc | Setas/Home/End | Resultado |
|---|---|---|---|---|---|
| Pular para o conteúdo | 1º foco | vai para `#conteudo` | — | — | OK |
| Menu mobile | foco vai ao 1º link ao abrir | abre/fecha, `aria-expanded` e rótulo "Abrir/Fechar menu" atualizam | fecha e devolve o foco ao botão | — | OK (item 8) |
| Seletor (radiogroup) | 1 parada (tabindex móvel) | seleciona | — | →/↓/←/↑ com volta ao início, Home, End: foco e `aria-checked` andam juntos, CTA e nome coerentes | OK |
| Cartões → dialog | um botão por cartão, `aria-haspopup="dialog"` | abre com o sabor certo, foco no "Fechar" | fecha e o foco volta ao cartão de origem | — | OK |
| Dialog | Tab circula entre Fechar, Adicionar, Pedir só este (e a interface do navegador); fundo inerte (`showModal`, clique no fundo fecha) | — | fecha | — | OK |
| Filtros | uma parada por pílula | `aria-pressed` alterna, contagem em `role="status"` ("2 sabores zero açúcar") | — | — | OK (foco: item 1) |
| Montador | rádios nativos no `fieldset`/`legend` | — | — | setas trocam o tamanho | OK (itens 4 e 1) |
| FAQ | `summary` nativo | abre/fecha | — | — | OK |

---

## Verificado sem problemas

- **Contraste:** todos os 18 pares `deep`/`bg` ficam ≥ 8,9:1, também com o brilho radial, os selos e os chips (tabela acima). Texto mudo ≥ 5,5:1.
- **Alt:** pote do hero com alt do sabor; o pote que sai recebe `alt=""` e `aria-hidden`. Potes dos cartões `alt=""` (o nome está no texto do botão). Imagem do dialog com alt do sabor. Nenhuma `<img>` sem `alt`.
- **Nomes acessíveis:** rádios "Pistache"… (número `aria-hidden`), "Tirar X do pote", "Fechar detalhes", "Nuvola, início". "Ingredientes e origem +" é `aria-hidden`. Hierarquia de títulos h1 → h2 → h3 coerente. Landmarks `header`, `nav`, `main` e `footer`, todos com rótulo.
- **Alvos de toque:** nenhum alvo interativo abaixo de 44×44 px em 360 (varredura de `a`, `button`, `summary` e `input`). Seletor com 48 px no celular e 52 px no desktop, CTAs com 48 px.
- **Reflow:** sem rolagem horizontal em 320, 360 e 1440 (`scrollWidth` igual à largura).
- **Âncoras e cabeçalho fixo:** `#sabores`, `#como-pedir`, `#a-casa` e `#duvidas` param em `top=80`, abaixo do topo (71 px em 1440, 68 px em 360). Títulos visíveis. Menu mobile fecha ao clicar no link.
- **WhatsApp:** 22 mensagens decodificadas (topo, CTA do hero nos 6 sabores, os 18 "Pedir só este", montador vazio, com 2 e com 3 sabores): todas com "Olá, Nuvola!", sabor/tamanho certos e "(pedido de demonstração feito pelo site)". `&` e acentos codificados. URLs com 182–217 caracteres. Número fictício 5511900000000.
- **Coerência da troca (R1):** em cada troca, seleção, nome, nome curto, preço, `href` do CTA, imagem/alt, `--bg`/`--deep`, `theme-color`, faixa final e palavra gigante mudam juntos.
- **R1, casos de borda (meu teste, 1440 e 360, toque emulado):**
  - **Atrasada (1,5 s):** aos 500 ms a cena inteira ainda é a anterior, com o chip em `data-pendente` e `aria-busy`. No fim, tudo troca junto.
  - **Quebrada (404):** cena anterior inteira, `data-erro` no chip e aviso "Não foi possível carregar Cacau 70%. Mostrando Mirtilo & iogurte." em `role="status"`.
  - **Três toques em 80 ms com atrasos 900/300/100 ms:** termina no último, coerente.
  - **Rápidos terminando em quebrada:** a última válida fica exibida, coerente, com erro marcado.
  - **Voltar ao sabor exibido durante uma pendência:** a pendência é cancelada.
  - Confere com `docs/qa-auto/r1/resultado.md` e as capturas `troca-*ms.png` e `quebrada.png`.
- **Movimento reduzido:** sem a classe `.mov`, sem entrada nem revelação (0 elementos com `opacity:0`). Troca, dialog, FAQ e hover com 0 animações, `scroll-behavior: auto`, conteúdo completo (`movimento-reduzido.png`).
- **Sem JS:** todo o conteúdo visível, sem o dialog e sem a barra (`sem-js.png` e captura própria em 360). A rede de segurança de 2,5 s tira `.mov` se o `main.js` não confirmar.
- **Movimento contínuo:** nenhum. O único `infinite` é o anel do chip pendente (`girar`), que só existe enquanto uma imagem carrega. A diferença apontada no relatório automático (`rolagem-volta-topo`) vem do estado da entrada e do topo, não de animação em loop. Depois de voltar ao topo, o `#topo` volta a ficar transparente.
- **Propriedades de entrada e revelação:** só `opacity`/`transform`. A exceção é o item 5.
- **SEO básico:** `lang="pt-BR"`, `title` com 52 caracteres, `description` com 141, `canonical`, `og:title`/`description`/`image` (a imagem existe, 1200×630), `twitter:card`, JSON-LD `IceCreamShop` que faz parse válido e marca "demonstração", `robots.txt` com `Sitemap` e `sitemap.xml` válido.
- **Peso (descomprimido):** HTML 30,3 KB + CSS 25,0 KB + JS 19,5 KB (main 12,3 + sabores 7,2) = **74,8 KB** de código próprio, bem abaixo dos 200 KB. Imagens: 18 SVG de 2,1 KB = 38,3 KB. Fontes externas: 125 KB + 3,9 KB de CSS. Nenhuma requisição falhou. O servidor local entrega com brotli, então a transferência é menor que esses números.
