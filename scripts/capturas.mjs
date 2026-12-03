// Capturas rápidas de desenvolvimento: node scripts/capturas.mjs <pasta>
import { chromium } from 'playwright';
const out = process.argv[2] || 'docs/qa-auto/dev'; const URL_ = 'http://localhost:5510/';
const b = await chromium.launch();
for (const [n, vp, m] of [['1440', { width: 1440, height: 900 }, false], ['360', { width: 360, height: 800 }, true]]) {
  const ctx = await b.newContext({ viewport: vp, isMobile: m, hasTouch: m }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (x) => x.type() === 'error' && errs.push(x.text()));
  await p.goto(URL_, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  await p.screenshot({ path: `${out}/dev-${n}-hero.png` });
  await p.locator('[role=radio]').nth(2).click(); await p.waitForTimeout(900);
  await p.screenshot({ path: `${out}/dev-${n}-maracuja.png` });
  await p.evaluate(async () => { for (let y = 0; y <= document.documentElement.scrollHeight; y += 300) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } });
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${out}/dev-${n}-full.png`, fullPage: true });
  await p.locator('.cartao__btn').nth(6).click(); await p.waitForTimeout(600);
  await p.locator('#detalhe-add').click(); await p.waitForTimeout(200);
  await p.screenshot({ path: `${out}/dev-${n}-detalhe.png` });
  console.log(n, errs.length ? errs : 'sem erros');
  await ctx.close();
}
await b.close();
