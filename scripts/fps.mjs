// Mede fps rolando pela roda do mouse (passa pelo Lenis) e, no hero, durante trocas de sabor. Uso: npm run fps
import { chromium } from 'playwright';
const URL = process.env.URL || 'http://localhost:5510';
const perfis = [
  { nome: 'desktop', vp: { width: 1440, height: 900 }, cpu: 1 },
  { nome: 'celular (CPU 4x)', vp: { width: 390, height: 844 }, cpu: 4, mobile: true },
];
const medir = async (page, acao) => {
  await page.evaluate(() => { window.__dts = []; let last = performance.now(); window.__on = true;
    const f = (n) => { window.__dts.push(n - last); last = n; if (window.__on) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await acao();
  const dts = await page.evaluate(() => { window.__on = false; return window.__dts.slice(2); });
  const fps = dts.map((d) => 1000 / d).sort((a, b) => a - b);
  return { media: +(fps.reduce((a, b) => a + b, 0) / fps.length).toFixed(1), p5: +fps[Math.floor(fps.length * 0.05)].toFixed(1) };
};
const browser = await chromium.launch();
for (const p of perfis) {
  const ctx = await browser.newContext({ viewport: p.vp, isMobile: !!p.mobile, hasTouch: !!p.mobile });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: p.cpu });
  await page.goto(URL, { waitUntil: 'networkidle' });
  const linhas = [];
  linhas.push({ trecho: 'abertura do hero', ...(await medir(page, () => page.waitForTimeout(1800))) });
  for (const id of ['doce-de-leite', 'pistache', 'maracuja']) {
    linhas.push({ trecho: `troca → ${id}`, ...(await medir(page, async () => { await page.evaluate((i) => document.querySelector(`#seletor [data-id="${i}"]`).click(), id); await page.waitForTimeout(1300); })) });
  }
  const altura = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const trechos = 10;
  for (let t = 0; t < trechos; t++) {
    const r = await medir(page, async () => {
      const passos = 30, dy = altura / trechos / passos;
      for (let i = 0; i < passos; i++) {
        if (p.mobile) await page.evaluate((y) => (window.lenis ? window.lenis.scrollTo(scrollY + y) : scrollBy(0, y)), dy); else await page.mouse.wheel(0, dy);
        await page.waitForTimeout(50);
      }
      await page.waitForTimeout(400);
    });
    linhas.push({ trecho: `rolagem ${t * 10}-${t * 10 + 10}%`, ...r });
  }
  console.log(`\n${p.nome}`); console.table(linhas);
  await ctx.close();
}
await browser.close();
