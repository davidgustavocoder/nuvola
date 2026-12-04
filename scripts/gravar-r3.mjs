// Gravação curta da revisão 3: troca dos três potes na estação e fluxo de adicionar sabor. Uso: node scripts/gravar-r3.mjs [pasta]
import { chromium } from 'playwright'; import fs from 'node:fs';
const out = process.argv[2] || 'docs/entrega-r3'; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: out, size: { width: 1440, height: 900 } } });
const p = await ctx.newPage();
await p.goto('http://localhost:5510', { waitUntil: 'networkidle' }); await p.waitForTimeout(1800);
const rolarAte = async (sel, off) => { await p.evaluate(([s, o]) => { const y = document.querySelector(s).getBoundingClientRect().top + scrollY - o; window.lenis.scrollTo(y, { duration: 1.6 }); }, [sel, off]); await p.waitForTimeout(2000); };
await rolarAte('#estacao', 300); await rolarAte('#estacao', 40);
const prox = p.locator('.estacao__seta[data-dir="1"]'), ant = p.locator('.estacao__seta[data-dir="-1"]');
await prox.hover(); await p.waitForTimeout(400);
await prox.click(); await p.waitForTimeout(1600);
await prox.click(); await p.waitForTimeout(1600);
await ant.click(); await p.waitForTimeout(300); await ant.click(); await p.waitForTimeout(1800);
await rolarAte('#grade', 160);
for (const id of ['pistache', 'morango']) { const a = p.locator(`.cartao__add[data-add="${id}"]`); await a.hover(); await p.waitForTimeout(500); await a.click(); await p.waitForTimeout(1500); }
const g = p.locator('.cartao__add[data-add="goiaba-queijo"]'); await g.scrollIntoViewIfNeeded(); await g.hover(); await p.waitForTimeout(500); await g.click(); await p.waitForTimeout(1800);
await p.locator('#aviso-pote-acao').hover(); await p.waitForTimeout(400); await p.locator('#aviso-pote-acao').click(); await p.waitForTimeout(1800);
await rolarAte('#como-pedir', 40); await p.waitForTimeout(800);
await p.locator('[data-tirar="morango"]').hover(); await p.waitForTimeout(400); await p.locator('[data-tirar="morango"]').click(); await p.waitForTimeout(1800);
const v = p.video(); await ctx.close(); const caminho = await v.path();
fs.renameSync(caminho, `${out}/estacao-e-pedido.webm`); await b.close();
console.log(`${out}/estacao-e-pedido.webm`, Math.round(fs.statSync(`${out}/estacao-e-pedido.webm`).size / 1024), 'KB');
