// Capturas ao longo da rolagem (modo carregado): desktop 1440×900, celular 390×844 e movimento reduzido.
// Uso: npm run shots  (URL=http://localhost:5510 por padrão; SAIDA=docs/shots)
import { chromium } from 'playwright';
import fs from 'node:fs';
const URL = process.env.URL || 'http://localhost:5510';
const SAIDA = process.env.SAIDA || 'docs/shots';
fs.mkdirSync(SAIDA, { recursive: true });
const perfis = [
  { nome: 'desk', viewport: { width: 1440, height: 900 } },
  { nome: 'cel', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { nome: 'red', viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' },
];
const b = await chromium.launch();
const erros = [];
for (const pf of perfis) {
  const ctx = await b.newContext({ viewport: pf.viewport, isMobile: pf.isMobile, hasTouch: pf.hasTouch, deviceScaleFactor: pf.deviceScaleFactor || 1, reducedMotion: pf.reducedMotion || 'no-preference' });
  const p = await ctx.newPage();
  p.on('console', (m) => m.type() === 'error' && erros.push(`${pf.nome}: ${m.text()}`));
  p.on('pageerror', (e) => erros.push(`${pf.nome}: ${e.message}`));
  await p.goto(URL, { waitUntil: 'networkidle' });
  await p.waitForTimeout(2200);
  const alto = await p.evaluate(() => document.documentElement.scrollHeight);
  const passo = Math.round(pf.viewport.height * 0.75);
  let i = 0;
  for (let y = 0; y < alto; y += passo) {
    await p.evaluate((y) => (window.lenis ? window.lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y)), y);
    await p.waitForTimeout(1400);
    await p.screenshot({ path: `${SAIDA}/${pf.nome}-${String(i++).padStart(2, '0')}.png` });
  }
  console.log(pf.nome, 'altura', alto, 'capturas', i);
  await ctx.close();
}
await b.close();
console.log(erros.length ? `Erros:\n${erros.join('\n')}` : 'Sem erros no console.');
