# Assets — lp-gelateria (DEMO Nuvola)

Originais em `C:\Users\david\OneDrive\Apps\Desktop\fotos nuvola` (fora do repositório). Pipeline: `node scripts/processar-fotos.mjs`. Ele recorta, remove o fundo branco, embute a sombra e exporta em WebP, gerando as saídas em `site/public/img/potes/` e `site/public/img/ingr/`. Rodar de novo regera tudo com os mesmos nomes.

| Saída | Fonte | Licença / situação | Uso | Status |
|---|---|---|---|---|
| `potes/pote-<id>.webp` (18) · 800×960, base em y=900, sombra embutida | `18 sabores/WebP/pote-<id>.webp`: imagens geradas pelo David (ChatGPT) | Do David | hero, Feito aqui, viajante, estação, catálogo (srcset), detalhes, perfis, fecho, OG | em uso |
| `potes/pote-<id>-p.webp` (18) · 200×240 | os mesmos | Do David | seletor, "Seus sabores", espaços da barra, catálogo em 1x | em uso |
| `potes/vazio.webp` e `vazio-c.webp` | `pote-cacau.webp`: corpo do copo + interior desenhado | Do David (derivado) | figura "Tamanhos" (`-c`, justo) e silhueta dos espaços vazios da barra (máscara) | em uso |
| `ingr/morango`, `morango-b` | `transferir.jpg` | Fornecido pelo David, **licença a confirmar antes de publicar** | hero, recorte do título, faixa | em uso |
| `ingr/manjericao` | foto de manjericão (nome em russo) | idem | hero, faixa | em uso |
| `ingr/mirtilo`, `-b`, `-c` | `transferir (1).jpg` | idem | hero, estação, recorte do título, faixa | em uso |
| `ingr/doce-de-leite` | "Caramel dulce de leche…" | idem | hero, faixa | em uso |
| `ingr/flor-de-sal` | tigela de sal (nome Pngtree) | idem | hero, faixa | em uso |
| `ingr/chocolate`, `-b`, `-c` | `transferir (3).jpg` | idem | hero (cacau), recorte do título, faixa ("Cacau fino") | em uso |
| `ingr/manga`, `manga-b` | `Manga.jpg`, `transferir (13).jpg` | idem | estação (Manga) | em uso |
| `ingr/pistache-noz.svg`, `pistache-grao.svg`, `maracuja.svg`, `maracuja-sementes.svg`, `maracuja-gota.svg` | ilustração própria (símbolos do antigo `ingredientes.svg`) | Própria | hero (pistache, maracujá), estação (maracujá), faixa | **substituto**: as únicas referências fotográficas de pistache e maracujá são prévias do Adobe Stock com marca d'água. Não foram usadas. |

Não usados, por decisão: prévias com marca d'água ou xadrez falso embutido (Adobe Stock: pistache, maracujá e limão; pngtree: cacau; café; Vecteezy: caramelo; imagens com fundo xadrez "transparente" falso). Marca d'água não se remove.

**Para trocar pistache e maracujá por foto:** salvar PNGs transparentes limpos (ex.: gerados no ChatGPT, como os potes) e incluí-los em `RECORTES` no `processar-fotos.mjs`. Depois, em `site/js/sabores.js`, tirar o `.svg` dos nomes (`pistache-noz.svg` → `pistache-noz`) e, no `index.html`, trocar os quatro `src` com `.svg`.

Legado: `img/pote-*.svg` (gerados por `scripts/gerar-potes.mjs`) e `img/ingredientes.svg` ficam no repositório como reserva, mas a página não os usa mais.
