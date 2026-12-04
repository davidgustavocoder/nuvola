// Capturas para o site-portfolio: telas 1280×790 e a página inteira (960 px de largura), em WebP.
// Uso: node scripts/portfolio.mjs <pasta-de-saída> [url]   (padrão: http://localhost:5510/)
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = process.argv[2];
const URL = process.argv[3] || 'http://localhost:5510/';
if (!OUT) throw new Error('informe a pasta de saída');
mkdirSync(OUT, { recursive: true });

const TELAS = [
  ['inicio', '#inicio', 0],
  ['estacao', '#estacao', 0],
  ['pedido', '#como-pedir', 0.15],
  ['sabores', '.grade__grupo', 0, -96],
  ['ingredientes', '#ingredientes', 0],
  ['perfis', '#perfis', 0],
];

const b = await chromium.launch();
const enc = await (await b.newContext()).newPage();
async function webp(png, w, q = 0.82) {
  const url = await enc.evaluate(async ({ src, w, q }) => {
    const img = new Image(); img.src = src; await img.decode();
    const h = Math.round(img.height * (w / img.width));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    return c.toDataURL('image/webp', q);
  }, { src: 'data:image/png;base64,' + png.toString('base64'), w, q });
  return Buffer.from(url.split(',')[1], 'base64');
}

// Telas com o movimento completo
const ctx = await b.newContext({ viewport: { width: 1280, height: 790 } });
const p = await ctx.newPage();
await p.goto(URL, { waitUntil: 'networkidle' });
await p.waitForTimeout(3000);
for (const [nome, sel, frac, off = 0] of TELAS) {
  await p.evaluate(({ sel, frac, off }) => {
    const el = document.querySelector(sel);
    const y = el.getBoundingClientRect().top + scrollY + el.offsetHeight * frac + off;
    (window.lenis?.scrollTo ? window.lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y));
  }, { sel, frac, off });
  await p.waitForTimeout(2200);
  writeFileSync(join(OUT, nome + '.webp'), await webp(await p.screenshot(), 1280));
  console.log('ok', nome);
}

// Página inteira no nível estático (tudo visível, sem pinos)
const ctx2 = await b.newContext({ viewport: { width: 1280, height: 790 }, reducedMotion: 'reduce' });
const p2 = await ctx2.newPage();
await p2.goto(URL, { waitUntil: 'networkidle' });
await p2.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
await p2.waitForTimeout(800);
const buf = await webp(await p2.screenshot({ fullPage: true }), 960, 0.72);
writeFileSync(join(OUT, 'pagina.webp'), buf);
const dim = await enc.evaluate(async (src) => { const i = new Image(); i.src = src; await i.decode(); return [i.width, i.height]; }, 'data:image/webp;base64,' + buf.toString('base64'));
console.log('pagina', dim.join('x'), Math.round(buf.length / 1024) + ' KB');
await b.close();
