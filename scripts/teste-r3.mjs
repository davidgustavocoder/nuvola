// Evidência da revisão 3 (26 marcações). Uso: node scripts/teste-r3.mjs [pasta-saida]
import { chromium } from 'playwright';
import fs from 'node:fs';
const URL_ = 'http://localhost:5510/';
const out = process.argv[2] || 'docs/qa-auto/r3'; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const res = [];
const ok = (nome, cond, info = '') => res.push(`${cond ? 'OK  ' : 'FALHA'} ${nome}${info !== '' ? ' — ' + info : ''}`);
const nova = async (o = {}) => {
  const cel = (o.vp?.width || 1440) < 600;
  const ctx = await b.newContext({ viewport: o.vp || { width: 1440, height: 900 }, isMobile: cel, hasTouch: cel, reducedMotion: o.reduzido ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage(); p.erros = [];
  p.on('pageerror', (e) => p.erros.push(e.message)); p.on('console', (m) => m.type() === 'error' && p.erros.push(m.text()));
  await p.goto(URL_, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500); return { ctx, p };
};
const rolar = (p, sel, off = 80) => p.evaluate(([s, o]) => { const y = document.querySelector(s).getBoundingClientRect().top + scrollY - o;
  window.lenis ? window.lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); }, [sel, off]);
const centro = (p) => p.evaluate(() => document.querySelector('.estacao__slot[data-pos="centro"]').dataset.id);
const tema = (p) => p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--tema-bg').trim());

// Fotos: 18 potes, miniaturas, recortes
{ const { ctx, p } = await nova();
  const r = await p.evaluate(async () => {
    const { SABORES, poteSrc, potePeq } = await import('/js/sabores.js');
    const carrega = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i.naturalWidth > 0); i.onerror = () => ok(false); i.src = src; });
    const falhas = [];
    for (const s of SABORES) for (const src of [poteSrc(s), potePeq(s)]) if (!(await carrega(src))) falhas.push(src);
    const svgUse = document.querySelectorAll('use[href*="ingredientes.svg"]').length;
    const antigos = [...document.images].filter((i) => /img\/pote-[a-z-]+\.(svg|webp)/.test(i.getAttribute('src') || '')).length;
    const ingrSvg = [...document.images].filter((i) => /img\/ingr\/.+\.svg/.test(i.getAttribute('src') || '')).length;
    return { n: SABORES.length, falhas, svgUse, antigos, ingrSvg };
  });
  ok('18 potes fotográficos + 18 miniaturas carregam', r.n === 18 && !r.falhas.length, r.falhas.join(', ') || `${r.n} sabores`);
  ok('nenhuma imagem antiga (svg de pote, sprite ou recorte .svg) na página', !r.svgUse && !r.antigos && !r.ingrSvg, JSON.stringify({ use: r.svgUse, antigos: r.antigos, ingrSvg: r.ingrSvg }));
  await rolar(p, '#sabores', 0); await p.waitForTimeout(600);
  const cards = await p.evaluate(() => [...document.querySelectorAll('.cartao__pote')].every((i) => /potes\/pote-/.test(i.currentSrc || i.src)));
  ok('catálogo usa as fotos', cards);
  await ctx.close(); }

// Hero: troca pistache ↔ doce de leite, recortes acompanham, base alinhada
{ const { ctx, p } = await nova();
  const ingr = () => p.evaluate(() => [...document.querySelectorAll('#inicio [data-ingr]')].map((i) => i.getAttribute('src').split('/').pop()));
  const a = await ingr();
  await p.locator('#seletor [data-id="doce-de-leite"]').click(); await p.waitForTimeout(1600);
  const bb = await ingr();
  await p.screenshot({ path: `${out}/hero-doce.png` });
  await p.locator('#seletor [data-id="pistache"]').click(); await p.waitForTimeout(1600);
  const c = await ingr();
  ok('hero: recortes trocam com o sabor (pistache → doce de leite → pistache)', bb.every((x) => /doce|sal/.test(x)) && c.join() === a.join(), `${a.join(' ')} | ${bb.join(' ')}`);
  const base = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); return [r('.hero__produto').width, r('.hero__texto').right, r('.hero__produto').left]; });
  ok('hero: pote maior no desktop sem invadir o texto', base[0] >= 460 && base[2] > base[1], `largura ${Math.round(base[0])}px`);
  await ctx.close(); }

// Estação: setas nos dois sentidos, cliques rápidos, tema comum, Manga aceita
{ const { ctx, p } = await nova();
  await rolar(p, '#estacao'); await p.waitForTimeout(1200);
  const prox = p.locator('.estacao__seta[data-dir="1"]'), ant = p.locator('.estacao__seta[data-dir="-1"]');
  ok('estação começa com Maracujá no centro', (await centro(p)) === 'maracuja');
  await prox.click(); await p.waitForTimeout(900);
  ok('próximo → Mirtilo no centro, tema e título seguem', (await centro(p)) === 'mirtilo' && (await tema(p)) === '#E7E4F5' && /Mirtilo/.test(await p.textContent('#estacao-titulo')));
  await ant.click(); await ant.click(); await p.waitForTimeout(900);
  const fecho = await p.evaluate(() => [document.querySelector('[data-v-final-img]').getAttribute('src'), document.querySelector('[data-v-final-n]').textContent, decodeURIComponent(document.querySelector('[data-est="cta"]').href)]);
  ok('anterior ×2 → Manga (fora do hero) no centro; fecho e CTA seguem', (await centro(p)) === 'manga' && (await tema(p)) === '#FCE7D3' && fecho[0].includes('pote-manga') && fecho[1] === 'Manga' && fecho[2].includes('Manga & pimenta rosa'), fecho.slice(0, 2).join(' · '));
  for (let k = 0; k < 5; k++) await prox.click({ delay: 0 });
  await p.waitForTimeout(1100);
  const ing = await p.evaluate(() => document.querySelector('[data-est-ingr="frente"]').getAttribute('src'));
  ok('5 cliques rápidos: a última escolha vence (Mirtilo) e os recortes batem', (await centro(p)) === 'mirtilo' && ing.includes('mirtilo'), ing);
  await p.screenshot({ path: `${out}/estacao-mirtilo.png` });
  await p.locator('.estacao__seta[data-dir="1"]').focus(); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(800);
  ok('teclado: seta → na estação', (await centro(p)) === 'manga');
  await p.locator('#seletor [data-id="morango"]').click().catch(() => {});
  await rolar(p, '#inicio', 0); await p.waitForTimeout(400); await p.locator('#seletor [data-id="morango"]').click(); await p.waitForTimeout(1500);
  ok('hero depois da estação: a última escolha manda no tema; cada seletor mantém a sua', (await tema(p)) === '#F9E1E3' && (await centro(p)) === 'manga');
  ok('sem erros no console (estação)', !p.erros.length, p.erros.join(' | '));
  await ctx.close(); }

// Pedido: "+" adiciona, detalhes separados, remover, limite, 500 ml ↔ 1 L, resumos, total e mensagem
{ const { ctx, p } = await nova();
  await rolar(p, '#grade', 200); await p.waitForTimeout(900);
  const y0 = await p.evaluate(() => scrollY);
  const add = (id) => p.locator(`.cartao__add[data-add="${id}"]`).click();
  await add('pistache'); await p.waitForTimeout(300);
  const ok1 = await p.evaluate(() => ({ dlg: document.querySelector('#detalhe').open, lista: document.querySelectorAll('#montador-lista li').length, slots: document.querySelectorAll('#barra-slots .barra-slot').length, cheios: document.querySelectorAll('#barra-slots .barra-slot--cheio').length, aviso: document.querySelector('#aviso-pote-txt').textContent, scroll: scrollY }));
  ok('"+" adiciona sem abrir os detalhes e sem mexer na rolagem', !ok1.dlg && ok1.lista === 1 && Math.abs(ok1.scroll - y0) < 2 && /entrou no pote/.test(ok1.aviso), ok1.aviso);
  ok('barra: 2 espaços no 500 ml, 1 preenchido', ok1.slots === 2 && ok1.cheios === 1);
  await p.locator('.cartao[data-id="avela"] .cartao__btn').click(); await p.waitForTimeout(500);
  ok('"Ingredientes e origem" continua abrindo os detalhes', await p.evaluate(() => document.querySelector('#detalhe').open && document.querySelector('#detalhe-nome').textContent === 'Avelã piemontesa'));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await add('pistache'); await p.waitForTimeout(200);
  ok('duplicado: avisa e não repete', /já está/.test(await p.textContent('#aviso-pote-txt')) && (await p.locator('#montador-lista li').count()) === 1);
  await add('goiaba-queijo'); await add('cacau'); await p.waitForTimeout(300);
  const lim = await p.evaluate(() => ({ t: document.querySelector('#aviso-pote-txt').textContent, a: document.querySelector('#aviso-pote-acao').textContent, n: document.querySelectorAll('#montador-lista li').length }));
  ok('limite 500 ml: motivo + saída (trocar para 1 L)', lim.n === 2 && /já tem 2 sabores/.test(lim.t) && /1 L/.test(lim.a), lim.a);
  await p.screenshot({ path: `${out}/limite.png` });
  await p.click('#aviso-pote-acao'); await p.waitForTimeout(400);
  const um = await p.evaluate(() => ({ tam: document.querySelector('input[name="tamanho"]:checked').value, n: document.querySelectorAll('#montador-lista li').length, slots: document.querySelectorAll('#barra-slots .barra-slot').length, total: document.querySelector('#montador-total').textContent, conta: document.querySelector('#barra-conta').textContent, href: decodeURIComponent(document.querySelector('#montador-cta').href) }));
  ok('trocar para 1 L adiciona o sabor pendente; 3 espaços; especial soma R$ 6', um.tam === '1000' && um.n === 3 && um.slots === 3 && um.total === 'R$ 80' && um.conta === '3 de 3 sabores', `${um.total} · ${um.conta}`);
  ok('mensagem do WhatsApp com 1 litro, 3 sabores e total', /1 litro com: Pistache siciliano, Goiaba & queijo, Cacau 70%\. Total R\$ 80/.test(um.href));
  await add('limao'); await p.waitForTimeout(200);
  ok('limite 1 L: motivo + "Ver meu pote"', /já tem 3 sabores/.test(await p.textContent('#aviso-pote-txt')) && /Ver meu pote/.test(await p.textContent('#aviso-pote-acao')));
  await rolar(p, '#como-pedir'); await p.waitForTimeout(800);
  const thumbs = await p.evaluate(() => [...document.querySelectorAll('#montador-lista li img')].map((i) => i.complete && i.naturalWidth > 0));
  ok('"Seus sabores": miniatura com foto em cada sabor', thumbs.length === 3 && thumbs.every(Boolean));
  const tirar = p.locator('#montador-lista [data-tirar="goiaba-queijo"]');
  await rolar(p, '#montador-lista', 400); await p.waitForTimeout(500); // pela Lenis, como o visitante rola
  const yA = await p.evaluate(() => scrollY);
  await tirar.click(); await p.waitForTimeout(300);
  const tir = await p.evaluate(() => ({ n: document.querySelectorAll('#montador-lista li').length, s: document.querySelector('#montador-status').textContent, total: document.querySelector('#montador-total').textContent, y: scrollY, vazios: document.querySelectorAll('#barra-slots .barra-slot:not(.barra-slot--cheio)').length }));
  ok('remover: retorno no painel, total volta a R$ 74, silhueta volta na barra, rolagem parada', tir.n === 2 && /saiu do pote/.test(tir.s) && tir.total === 'R$ 74' && tir.vazios === 1 && Math.abs(tir.y - yA) < 2, `${tir.s} ${tir.total} vazios ${tir.vazios} Δy ${Math.round(tir.y - yA)}`);
  await p.check('input[name="tamanho"][value="500"]', { force: true }); await p.waitForTimeout(200);
  ok('voltar para 500 ml mantém 2 sabores e 2 espaços', (await p.locator('#montador-lista li').count()) === 2 && (await p.locator('#barra-slots .barra-slot').count()) === 2);
  ok('sem erros no console (pedido)', !p.erros.length, p.erros.join(' | '));
  await ctx.close(); }

// Painel fixo no desktop: passa de "Tamanhos" e para antes da grade, sem cobrir filtros
{ const { ctx, p } = await nova();
  await rolar(p, '#sabores', 700); await p.waitForTimeout(800);
  const m1 = await p.evaluate(() => { const f = document.querySelector('#montador').getBoundingClientRect(), fl = document.querySelector('.filtros').getBoundingClientRect(); return { top: Math.round(f.top), cobreFiltros: f.left < fl.right && f.bottom > fl.top && f.top < fl.bottom }; });
  ok('painel fixo a 96 px dentro do catálogo, sem cobrir os filtros', m1.top === 96 && !m1.cobreFiltros, JSON.stringify(m1));
  await rolar(p, '#grade', 300); await p.waitForTimeout(800);
  const m2 = await p.evaluate(() => { const f = document.querySelector('#montador').getBoundingClientRect(), g = document.querySelector('#grade').getBoundingClientRect(), s = document.querySelector('#como-pedir').getBoundingClientRect(), fl = document.querySelector('.filtros').getBoundingClientRect(); return { folga: Math.round(g.top - f.bottom), alemTamanhos: Math.round(f.bottom - s.bottom), cobre: f.left < fl.right && f.bottom > fl.top && f.top < fl.bottom }; });
  ok('painel para antes da grade de cartões, sem cobrir os filtros', m2.folga >= 30 && m2.folga <= 50 && !m2.cobre, `folga ${m2.folga}px · vai ${m2.alemTamanhos}px além do fim de "Tamanhos"`);
  await p.screenshot({ path: `${out}/painel-parada.png` });
  await ctx.close(); }

// Faixa: último cartão entra inteiro; perfis abertos e fechados; estrelas; ondas
{ const { ctx, p } = await nova();
  await rolar(p, '#ingredientes', 0); await p.waitForTimeout(500);
  for (let y = 0; y < 6; y++) { await p.mouse.wheel(0, 500); await p.waitForTimeout(250); }
  await p.waitForTimeout(800);
  const u = await p.evaluate(() => { const r = document.querySelector('#trilho .ic:last-child').getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), w: innerWidth }; });
  ok('faixa: último cartão entra inteiro', u.r <= u.w && u.l >= 0, JSON.stringify(u));
  const fotos = await p.evaluate(() => [...document.querySelectorAll('.ic__img')].map((i) => i.getAttribute('src').split('/').pop()));
  ok('faixa: 8 recortes fotográficos (WebP)', fotos.length === 8 && fotos.every((f) => f.endsWith('.webp')), fotos.join(' '));
  await rolar(p, '#perfis'); await p.waitForTimeout(800);
  const tam = [];
  for (let k = 0; k < 4; k++) {
    await p.locator('.perfil__cab button').nth(k).hover(); await p.waitForTimeout(800);
    tam.push(await p.evaluate(() => [...document.querySelectorAll('.perfil__pote')].map((i) => Math.round(i.getBoundingClientRect().width))));
  }
  const abertos = tam.map((t, k) => t[k]), fechados = tam.map((t, k) => Math.max(...t.filter((_, j) => j !== k)));
  ok('perfis: 4 estados abertos com pote ~288 px (317 com a inclinação) e fechados ~141 px', abertos.every((w) => w >= 280) && fechados.every((w) => w >= 130 && w < 160), `abertos ${abertos.join('/')} · fechados ${fechados.join('/')}`);
  await rolar(p, '.provas__estrelas', 900 * 0.7); await p.waitForTimeout(700);
  const e0 = await p.evaluate(() => [...document.querySelectorAll('.estrela')].map((e) => +getComputedStyle(e).opacity));
  await rolar(p, '.provas__estrelas', 900 * 0.5); await p.waitForTimeout(900);
  const e1 = await p.evaluate(() => [...document.querySelectorAll('.estrela')].map((e) => +getComputedStyle(e).opacity));
  const rot = await p.evaluate(() => document.querySelector('.provas__estrelas').getAttribute('aria-label'));
  ok('estrelas: escondidas no terço de baixo, todas no meio da tela; rótulo único', e0.every((o) => o < 0.2) && e1.every((o) => o > 0.95) && rot === '4,9 de 5', `${e0.join(',')} → ${e1.join(',')}`);
  await p.screenshot({ path: `${out}/estrelas.png` });
  const ondas = await p.evaluate(() => [...document.querySelectorAll('.onda')].map((o) => ({ h: o.offsetHeight, anim: getComputedStyle(o.querySelector('svg')).animationName })));
  ok('ondas: duas divisórias com altura reservada e ondulação', ondas.length === 2 && ondas.every((o) => o.h > 20 && o.anim === 'onda'), JSON.stringify(ondas));
  ok('pausa visível só com flutuação na tela', await p.evaluate(() => !document.querySelector('#pausa').hidden));
  await ctx.close(); }

// Celular 390: estação (toque), "+" com barra sem cobrir o botão, faixa com deslize
{ const { ctx, p } = await nova({ vp: { width: 390, height: 844 } });
  await rolar(p, '#estacao'); await p.waitForTimeout(1000);
  const cena = await p.locator('.estacao__cena').boundingBox();
  await p.touchscreen.tap(cena.x + cena.width * 0.92, cena.y + cena.height * 0.7); await p.waitForTimeout(900);
  const viz = await p.evaluate(() => [...document.querySelectorAll('.estacao__slot')].map((s) => { const r = s.getBoundingClientRect(); return [s.dataset.pos, Math.round(r.left), Math.round(r.right)]; }));
  ok('celular: toque no pote da direita traz Mirtilo; vizinhos parcialmente visíveis', (await centro(p)) === 'mirtilo', JSON.stringify(viz));
  await p.screenshot({ path: `${out}/cel-estacao.png` });
  await rolar(p, '#grade', 300); await p.waitForTimeout(700);
  await p.locator('.cartao__add[data-add="morango"]').tap(); await p.waitForTimeout(700);
  await p.screenshot({ path: `${out}/cel-add.png` });
  ok('celular: "+" adiciona por toque', (await p.textContent('#barra-conta')) === '1 de 2 sabores');
  const lista = await p.evaluate(() => { const t = document.querySelector('#trilho'); t.scrollBy({ left: 4000 }); return t.scrollLeft > 0; });
  ok('celular: faixa desliza', lista);
  ok('sem erros no console (celular)', !p.erros.length, p.erros.join(' | '));
  await ctx.close(); }

// Movimento reduzido: rolagem nativa, sem pausa, estrelas visíveis, troca direta na estação; e ligado com a página aberta
{ const { ctx, p } = await nova({ reduzido: true });
  const r = await p.evaluate(() => ({ lenis: !!window.lenis, mov: document.documentElement.classList.contains('mov'), pausa: document.querySelector('#pausa').hidden }));
  await rolar(p, '#estacao'); await p.locator('.estacao__seta[data-dir="1"]').click(); await p.waitForTimeout(80);
  const tr = await p.evaluate(() => getComputedStyle(document.querySelector('.estacao__slot')).transitionDuration);
  await rolar(p, '.provas'); await p.waitForTimeout(300);
  const est = await p.evaluate(() => [...document.querySelectorAll('.estrela')].every((e) => getComputedStyle(e).opacity === '1'));
  ok('reduzido: rolagem nativa, sem botão de pausa, troca direta, estrelas todas visíveis', !r.lenis && !r.mov && r.pausa && (await centro(p)) === 'mirtilo' && /^0s/.test(tr) && est, JSON.stringify({ ...r, tr }));
  await ctx.close(); }
{ const { ctx, p } = await nova();
  const antes = await p.evaluate(() => !!window.lenis);
  await p.emulateMedia({ reducedMotion: 'reduce' }); await p.waitForTimeout(400);
  const depois = await p.evaluate(() => ({ lenis: !!window.lenis, mov: document.documentElement.classList.contains('mov'), pausa: document.querySelector('#pausa').hidden }));
  ok('reduzido ligado com a página aberta: Lenis sai (rolagem nativa), pausa some', antes && !depois.lenis && !depois.mov && depois.pausa, JSON.stringify(depois));
  ok('sem erros no console (troca de preferência)', !p.erros.length, p.erros.join(' | '));
  await ctx.close(); }

await b.close();
fs.writeFileSync(`${out}/resultado.md`, `# Teste da revisão 3\n\n${res.map((r) => `- ${r}`).join('\n')}\n`);
console.log(res.join('\n'));
