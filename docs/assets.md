# Assets — lp-gelateria (DEMO Nuvola)

Originais em `C:\Users\david\OneDrive\Apps\Desktop\fotos nuvola` (fora do repositório). Pipeline: `node scripts/processar-fotos.mjs`. Ele recorta, remove o fundo branco, embute a sombra e exporta em WebP, gerando as saídas em `site/public/img/potes/` e `site/public/img/ingr/`. Rodar de novo regera tudo com os mesmos nomes.

| Saída | Fonte | Licença / situação | Uso | Status |
|---|---|---|---|---|
| `potes/pote-<id>.webp` (18) · 800×960, base em y=900, sombra embutida | `18 sabores/WebP/pote-<id>.webp`: imagens geradas pelo David (ChatGPT) | Do David | hero, Feito aqui, viajante, estação, catálogo (srcset), detalhes, perfis, fecho, OG | em uso |
| `potes/pote-<id>-p.webp` (18) · 200×240 | os mesmos | Do David | seletor, "Seus sabores", espaços da barra, catálogo em 1x | em uso |
| `potes/vazio.webp` e `vazio-c.webp` | `pote-cacau.webp`: corpo do copo + interior desenhado | Do David (derivado) | figura "Tamanhos" (`-c`, justo) e silhueta dos espaços vazios da barra (máscara) | em uso |
| `ingr/morango`, `morango-b` | `transferir.jpg` | Fornecido pelo David; uso liberado por ele para publicação em 2026-12-04 | hero, recorte do título, faixa | em uso |
| `ingr/manjericao` | foto de manjericão (nome em russo) | idem | hero, faixa | em uso |
| `ingr/mirtilo`, `-b`, `-c` | `transferir (1).jpg` | idem | hero, estação, recorte do título, faixa | em uso |
| `ingr/doce-de-leite` | "Caramel dulce de leche…" | idem | hero, faixa | em uso |
| `ingr/flor-de-sal` | tigela de sal (nome Pngtree) | idem | hero, faixa | em uso |
| `ingr/chocolate`, `-b`, `-c` | `transferir (3).jpg` | idem | hero (cacau), recorte do título, faixa ("Cacau fino") | em uso |
| `ingr/manga`, `manga-b` | `Manga.jpg`, `transferir (13).jpg` | idem | estação (Manga) | em uso |
| `ingr/pistache-noz`, `pistache-grao`, `maracuja`, `maracuja-sementes` (.webp) | PNG transparentes originais feitos pelo David no Codex (`Documents/Codex/2026-12-03/pro/outputs/nuvola-recortes-originais`) | Do David (originais) | hero (pistache, maracujá), estação (maracujá), faixa | em uso desde 2026-12-04; substituíram as ilustrações SVG provisórias |

Não usados, por decisão: prévias com marca d'água ou xadrez falso embutido (Adobe Stock: pistache, maracujá e limão; pngtree: cacau; café; Vecteezy: caramelo; imagens com fundo xadrez "transparente" falso). Marca d'água não se remove.

**Recortes com transparência:** a etapa 4 do `processar-fotos.mjs` (`ORIG`) lê PNGs com alfa. Ela apara pelo alfa, limpa a franja e embute a mesma sombra dos outros recortes. A pasta é o 2º argumento do script.

Legado: `img/pote-*.svg` (gerados por `scripts/gerar-potes.mjs`) e `img/ingredientes.svg` ficam no repositório como reserva, mas a página não os usa mais.
