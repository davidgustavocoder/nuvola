// Evidência da receita R1 + gaveta + filtros. Uso: node scripts/teste-r1.mjs [pasta-saida]
import { chromium } from 'playwright';
import fs from 'node:fs';
const URL_ = 'http://localhost:5510/';
const out = process.argv[2] || 'docs/qa-auto/r1'; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const res = [];
const ok = (nome, cond, info = '') => { res.push(`${cond ? 'OK  ' : 'FALHA'} ${nome}${info ? ' — ' + info : ''}`); };
const estado = (p) => p.evaluate(() => {
  const h = document.querySelector('#inicio');
  const vis = [...h.querySelectorAll('.hero__pote')].find((i) => !i.hidden && i.getAttribute('aria-hidden') !== 'true');
  return {
    marcado: h.querySelector('[aria-checked="true"]')?.dataset.id,
    nome: h.querySelector('[data-v="nome"]').textContent,
    preco: h.querySelector('[data-v="preco"]').textContent,
    cta: decodeURIComponent(h.querySelector('[data-cta]').href),
    img: vis?.getAttribute('src'), imgOk: vis ? vis.complete && vis.naturalWidth > 0 : false,
    erro: h.querySelector('[data-erro]')?.dataset.id || null, pendente: h.querySelector('[data-pendente]')?.dataset.id || null,
    aviso: document.querySelector('#seletor-aviso').textContent, busy: h.querySelector('[role=radiogroup]').getAttribute('aria-busy'),
  };
});
const coerente = (e, id, nome) => e.marcado === id && e.nome === nome && e.img?.includes(`pote-${id}.svg`) && e.imgOk && e.cta.includes(nome);
const nova = async (rotas = {}, vp = { width: 1440, height: 900 }, cedo = false) => {
  const ctx = await b.newContext({ viewport: vp }); const p = await ctx.newPage();
  for (const [id, acao] of Object.entries(rotas)) await p.route(`**/pote-${id}.svg`, async (r) => {
    if (acao === 'abort') return r.abort(); await new Promise((x) => setTimeout(x, acao)); return r.continue(); });
  if (cedo) { await p.goto(URL_, { waitUntil: 'domcontentloaded' }); return { ctx, p }; } // clica antes de a imagem chegar (em voo)
  await p.goto(URL_, { waitUntil: 'networkidle' }); await p.waitForTimeout(1400); return { ctx, p };
};
const clicar = (p, id) => p.locator(`#seletor [data-id="${id}"]`).click();

// Quadros da troca (início, meio, fim)
{ const { ctx, p } = await nova();
  await p.locator('#seletor [data-id="morango"]').hover();
  for (const [ms, rot] of [[0, '0'], [150, '150'], [150, '300'], [300, '600']]) {
    if (rot === '0') { await clicar(p, 'morango'); } else await p.waitForTimeout(ms);
    await p.screenshot({ path: `${out}/troca-${rot}ms.png` }); }
  ok('troca simples termina coerente', coerente(await estado(p), 'morango', 'Morango & manjericão'));
  await ctx.close(); }
// 1. Atrasada
{ const { ctx, p } = await nova({ morango: 5000 }, undefined, true);
  await clicar(p, 'morango'); await p.waitForTimeout(500);
  const e1 = await estado(p);
  ok('atrasada: durante o atraso a cena fica na anterior', coerente(e1, 'pistache', 'Pistache siciliano') && e1.pendente === 'morango' && e1.busy === 'true', JSON.stringify({ m: e1.marcado, p: e1.pendente }));
  await p.waitForTimeout(5000);
  ok('atrasada: depois troca tudo junto', coerente(await estado(p), 'morango', 'Morango & manjericão'));
  await ctx.close(); }
// 2. Quebrada
{ const { ctx, p } = await nova({ maracuja: 'abort' });
  await clicar(p, 'maracuja'); await p.waitForTimeout(600);
  const e = await estado(p);
  ok('quebrada: cena anterior inteira + data-erro + aviso', coerente(e, 'pistache', 'Pistache siciliano') && e.erro === 'maracuja' && /Não foi possível carregar Maracujá/.test(e.aviso), e.aviso);
  await p.screenshot({ path: `${out}/quebrada.png` });
  await ctx.close(); }
// 3. Três toques rápidos
{ const { ctx, p } = await nova({ morango: 300, maracuja: 200, mirtilo: 100 });
  await clicar(p, 'morango'); await clicar(p, 'maracuja'); await clicar(p, 'mirtilo'); await p.waitForTimeout(1200);
  ok('rápidos: termina na última, coerente', coerente(await estado(p), 'mirtilo', 'Mirtilo & iogurte'));
  await ctx.close(); }
// 4. Rápidos terminando numa quebrada
{ const { ctx, p } = await nova({ morango: 5000, mirtilo: 5000, cacau: 'abort' }, undefined, true);
  await clicar(p, 'morango'); await clicar(p, 'mirtilo'); await clicar(p, 'cacau'); await p.waitForTimeout(6000);
  const e = await estado(p);
  ok('rápidos+quebrada: última válida exibida, erro marcado', coerente(e, 'pistache', 'Pistache siciliano') && e.erro === 'cacau' && !e.pendente && e.busy === null, JSON.stringify({ m: e.marcado, erro: e.erro }));
  await ctx.close(); }
// Teclado no seletor
{ const { ctx, p } = await nova();
  await p.locator('#seletor [aria-checked="true"]').focus(); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(800);
  const e = await estado(p); const foco = await p.evaluate(() => document.activeElement.dataset.id);
  ok('teclado: seta move foco e seleção', coerente(e, 'morango', 'Morango & manjericão') && foco === 'morango');
  await ctx.close(); }
// Gaveta, montador e filtros (toque)
{ const { ctx, p } = await nova({}, { width: 360, height: 800 });
  await p.locator('[data-filtro="zero"]').first().click();
  const vis = await p.locator('.cartao:not([hidden])').count();
  const txt = await p.locator('#catalogo-conta').textContent();
  ok('filtro zero açúcar mostra 2', vis === 2 && txt === '2 sabores zero açúcar', `${vis} · ${txt}`);
  await p.locator('[data-filtro="todos"]').first().click();
  const btn = p.locator('.cartao__btn').nth(1); await btn.scrollIntoViewIfNeeded(); await btn.click(); await p.waitForTimeout(400);
  ok('gaveta abre com o sabor certo', (await p.locator('#detalhe-nome').textContent()) === 'Pistache siciliano');
  await p.locator('#detalhe-add').click();
  ok('adicionar ao pote', /entrou no pote \(1 de 2\)/.test(await p.locator('#detalhe-status').textContent()));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  const focoVolta = await p.evaluate(() => document.activeElement.closest('.cartao')?.dataset.id);
  ok('Esc fecha e o foco volta ao cartão', !(await p.locator('#detalhe').evaluate((d) => d.open)) && focoVolta === 'pistache');
  let cheio = '';
  for (const i of [6, 7]) { await p.locator('.cartao__btn').nth(i).click(); await p.waitForTimeout(250); await p.locator('#detalhe-add').click(); await p.waitForTimeout(100);
    cheio = await p.locator('#detalhe-status').textContent(); if (i === 6) { await p.keyboard.press('Escape'); await p.waitForTimeout(250); } }
  ok('limite de 2 sabores no 500 ml', /já tem 2 sabores/.test(cheio), cheio);
  await p.locator('[data-fechar]').click();
  const href = decodeURIComponent(await p.locator('#montador-cta').getAttribute('href'));
  ok('mensagem do pote com tamanho, sabores e total', href.includes('500 ml com: Pistache siciliano, Morango & manjericão. Total R$ 42') && href.includes('demonstração'), href.slice(-120));
  await ctx.close(); }
await b.close();
fs.writeFileSync(`${out}/resultado.md`, `# Teste R1, gaveta e montador\n\n${res.map((r) => `- ${r}`).join('\n')}\n`);
console.log(res.join('\n'));
process.exit(res.some((r) => r.startsWith('FALHA')) ? 1 : 0);
