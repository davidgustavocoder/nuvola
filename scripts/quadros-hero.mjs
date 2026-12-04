import { chromium } from 'playwright';
const out = 'C:/Users/david/AppData/Local/Temp/dev/r2'; (await import('node:fs')).mkdirSync(out, { recursive: true });
const b = await chromium.launch(); const erros = [];
for (const [nome, vp, mob] of [['1440', { width: 1440, height: 900 }, false], ['390', { width: 390, height: 844 }, true]]) {
  const ctx = await b.newContext({ viewport: vp, isMobile: mob, hasTouch: mob }); const p = await ctx.newPage();
  p.on('console', (m) => m.type() === 'error' && erros.push(nome + ': ' + m.text())); p.on('pageerror', (e) => erros.push(nome + ' pageerror: ' + e.message));
  await p.goto('http://localhost:5510/', { waitUntil: 'commit' });
  await p.waitForSelector('.hero__pote'); const t0 = Date.now();
  for (const ms of [150, 500, 900, 1600]) { await p.waitForTimeout(Math.max(0, ms - (Date.now() - t0))); await p.screenshot({ path: `${out}/abre-${nome}-${ms}.png` }); }
  await p.waitForTimeout(800);
  await p.locator('#seletor [data-id="doce-de-leite"]').click(); const t1 = Date.now();
  for (const ms of [120, 300, 460, 700, 1300]) { await p.waitForTimeout(Math.max(0, ms - (Date.now() - t1))); await p.screenshot({ path: `${out}/troca-${nome}-${ms}.png` }); }
  await p.locator('#seletor [data-id="pistache"]').click(); await p.waitForTimeout(250); await p.screenshot({ path: `${out}/volta-${nome}-250.png` });
  await p.waitForTimeout(1200); await p.screenshot({ path: `${out}/volta-${nome}-fim.png` });
  await ctx.close();
}
console.log(erros.join('\n') || 'sem erros'); await b.close();
