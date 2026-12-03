// QA automático da landing-page-studio. Copiado para <projeto>/scripts/qa.mjs.
// Uso: node scripts/qa.mjs [--url http://localhost:5500] [--versao v1.0] [--cta "[data-cta]"] [--projeto lp-<slug>] [--legado]
// URL do preview, nesta ordem: --url > variável URL > linha "Porta: <n>" de docs/estado.md > 5500.
// --legado: só para projetos anteriores à r3, sem <meta name="lp-projeto">.
// Requer: playwright (npm i -D playwright) e Chromium (npx.cmd playwright install chromium).
// Saída: docs/qa-auto/<versao>/relatorio.md + capturas. Código de saída 1 se houver item crítico.
import { chromium } from 'playwright';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : d; };
const portaDoEstado = () => { try { const m = fs.readFileSync(path.join('docs', 'estado.md'), 'utf8').match(/Porta\**\s*:?\**\s*(\d{4,5})/i); return m && m[1]; } catch { return null; } };
const URL_ = arg('url', process.env.URL || `http://localhost:${portaDoEstado() || 5500}`);
const CTA = arg('cta', '[data-cta]');
const CTA_GENERICO = "a[href*='wa.me'], a[href*='api.whatsapp']";
const sh = (c) => { try { return execSync(c, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };
const git = sh('git rev-parse --short HEAD');
const sujo = git && sh('git status --porcelain') ? '+alteracoes' : '';
const versao = arg('versao', sh('git describe --tags --always') || 'dev');
const dir = path.join('docs', 'qa-auto', versao);
fs.mkdirSync(dir, { recursive: true });

const achados = []; // { g: 'crítico'|'importante'|'sugestão', onde, txt }
const add = (g, onde, txt) => achados.push({ g, onde, txt });
const larguras = [
  { nome: '360', vp: { width: 360, height: 800 }, mobile: true },
  { nome: '768', vp: { width: 768, height: 1024 }, mobile: true },
  { nome: '1024', vp: { width: 1024, height: 768 } },
  { nome: '1440', vp: { width: 1440, height: 900 } },
];

// Projeto esperado: --projeto, ou o nome da pasta atual (lp-<slug>). Confere <meta name="lp-projeto">.
const PROJETO = arg('projeto', path.basename(process.cwd()));
const LEGADO = process.argv.includes('--legado');
const browser = await chromium.launch();
{
  const p = await browser.newPage();
  const r = await p.goto(URL_, { waitUntil: 'domcontentloaded' }).catch(() => null);
  const meta = r ? await p.evaluate(() => document.querySelector('meta[name="lp-projeto"]')?.content || null) : null;
  await p.close();
  if (!r) { console.error(`Nada respondeu em ${URL_}. Suba o preview antes.`); await browser.close(); process.exit(2); }
  if (meta && meta !== PROJETO) { console.error(`A URL ${URL_} serve "${meta}", não "${PROJETO}". Outro projeto está nesta porta. Suba este projeto numa porta livre e atualize a linha "Porta:" de docs/estado.md (ou passe --url).`); await browser.close(); process.exit(2); }
  if (!meta) add(LEGADO ? 'importante' : 'crítico', 'projeto', LEGADO ? `modo legado: identidade de ${URL_} não verificada` : `sem <meta name="lp-projeto" content="${PROJETO}">. Acrescente a marca ou rode com --legado (projeto anterior à r3).`);
}
const abrir = async (opts = {}) => {
  const ctx = await browser.newContext({ deviceScaleFactor: 1, ...opts });
  const page = await ctx.newPage();
  const erros = [];
  page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  page.on('pageerror', (e) => erros.push(String(e)));
  page.on('requestfailed', (r) => erros.push(`falhou: ${r.url()}`));
  page.on('response', (r) => r.status() >= 400 && erros.push(`HTTP ${r.status()}: ${r.url()}`));
  const resp = await page.goto(URL_, { waitUntil: 'networkidle' }).catch((e) => ({ status: () => String(e) }));
  return { ctx, page, erros, status: resp?.status?.() };
};
const assentar = async (page) => {
  await page.waitForTimeout(2600); // entrada do hero + rede de segurança de ~2,5 s
  // rola até o fim e volta, para disparar revelações por IntersectionObserver
  await page.evaluate(async () => {
    for (let y = 0; y <= document.documentElement.scrollHeight; y += innerHeight * 0.6) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
    scrollTo(0, 0); await new Promise((r) => setTimeout(r, 400));
  });
};

// 1. Larguras: capturas, transbordamento, alvos de toque, CTA na dobra
for (const l of larguras) {
  const { ctx, page, erros, status } = await abrir({ viewport: l.vp, isMobile: !!l.mobile, hasTouch: !!l.mobile });
  if (status !== 200) { add('crítico', l.nome, `a URL respondeu ${status}`); await ctx.close(); continue; }
  await assentar(page);
  await page.screenshot({ path: path.join(dir, `pagina-${l.nome}.png`), fullPage: true });
  const r = await page.evaluate(([ctaSel, GEN]) => {
    const vis = (el) => { const s = getComputedStyle(el), b = el.getBoundingClientRect();
      return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05 && b.width > 0 && b.height > 0; };
    const nome = (el) => (el.getAttribute('aria-label') || el.textContent || el.getAttribute('href') || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 50);
    const W = document.documentElement.clientWidth;
    const largos = [...document.querySelectorAll('body *')].filter((el) => { const b = el.getBoundingClientRect(); return b.right > W + 1 && vis(el) && getComputedStyle(el).position !== 'fixed'; })
      .filter((el) => !el.closest('[data-qa-ignora-overflow]')).slice(0, 5).map((el) => `${el.tagName.toLowerCase()}${el.className ? '.' + String(el.className).split(' ')[0] : ''}`);
    const alvos = [...document.querySelectorAll('a[href], button, summary, input:not([type=hidden]), select, textarea, [role=button], [role=radio], [tabindex]:not([tabindex="-1"])')]
      .filter(vis).filter((el) => !(el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p, li')))
      .map((el) => { const b = el.getBoundingClientRect(); return { n: nome(el), w: Math.round(b.width), h: Math.round(b.height) }; });
    const marcados = document.querySelectorAll(ctaSel).length;
    const cta = [...document.querySelectorAll(marcados ? ctaSel : GEN)].filter(vis).map((el) => el.getBoundingClientRect()).sort((a, b) => a.top - b.top)[0];
    return {
      overflow: document.documentElement.scrollWidth > W + 1, largos,
      menor24: alvos.filter((a) => a.w < 24 || a.h < 24), menor44: alvos.filter((a) => (a.w < 44 || a.h < 44) && a.w >= 24 && a.h >= 24),
      ctaTopo: cta ? Math.round(cta.bottom) : null, altura: innerHeight, marcados,
    };
  }, [CTA, CTA_GENERICO]);
  if (r.marcados && r.ctaTopo === null) add('crítico', l.nome, `há ${r.marcados} elemento(s) ${CTA}, mas todos estão ocultos: o CTA principal não aparece`);
  if (l.nome === '360' && !r.marcados) add('importante', '360', `nenhum ${CTA}: o CTA principal foi estimado pelo primeiro link de WhatsApp`);
  if (r.overflow) add('crítico', l.nome, `rolagem horizontal; elementos além da borda: ${r.largos.join(', ') || '(não identificados)'}`);
  if (l.mobile) {
    if (r.menor24.length) add('importante', l.nome, `alvos de toque < 24 px (WCAG 2.5.8 AA): ${r.menor24.slice(0, 6).map((a) => `"${a.n}" ${a.w}×${a.h}`).join('; ')}`);
    if (r.menor44.length) add('sugestão', l.nome, `alvos < 44 px (padrão do estúdio): ${r.menor44.slice(0, 6).map((a) => `"${a.n}" ${a.w}×${a.h}`).join('; ')}`);
  }
  if (l.nome === '360') {
    if (r.ctaTopo === null && !r.marcados) add('importante', '360', `nenhum CTA encontrado (nem ${CTA}, nem link de WhatsApp)`);
    else if (r.ctaTopo > r.altura) add('crítico', '360', `CTA principal fora da primeira dobra (termina em ${r.ctaTopo}px, dobra ${r.altura}px)`);
  }
  for (const e of [...new Set(erros)]) add('crítico', l.nome, `console/rede: ${e.slice(0, 160)}`);
  await ctx.close();
}

// 2. Estrutura e conteúdo (1440)
{
  const { ctx, page } = await abrir({ viewport: { width: 1440, height: 900 } });
  const s = await page.evaluate(() => ({
    lang: document.documentElement.lang, h1: document.querySelectorAll('h1').length,
    semAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).map((i) => i.getAttribute('src')).slice(0, 5),
    semDimensao: [...document.querySelectorAll('img, video')].filter((m) => !(m.getAttribute('width') && m.getAttribute('height')) && getComputedStyle(m).aspectRatio === 'auto').map((m) => m.getAttribute('src') || m.currentSrc).slice(0, 5),
    titulo: document.title.length, descr: (document.querySelector('meta[name=description]')?.content || '').length,
    og: !!document.querySelector('meta[property="og:image"]'),
    wa: [...document.querySelectorAll("a[href*='wa.me'], a[href*='api.whatsapp']")].map((a) => a.href),
    preencher: (document.body.innerText.match(/\[\[PREENCHER[^\]]*\]\]/g) || []).length,
    videos: [...document.querySelectorAll('video')].filter((v) => !v.getAttribute('poster')).length,
  }));
  if (!s.lang) add('importante', 'html', 'falta o atributo lang');
  if (s.h1 !== 1) add('importante', 'html', `${s.h1} elementos h1 (esperado 1)`);
  if (s.semAlt.length) add('crítico', 'imagens', `sem alt: ${s.semAlt.join(', ')}`);
  if (s.semDimensao.length) add('importante', 'imagens', `sem espaço reservado (width/height ou aspect-ratio): ${s.semDimensao.join(', ')}`);
  if (!s.titulo || s.titulo > 60) add('sugestão', 'SEO', `title com ${s.titulo} caracteres (alvo 1–60)`);
  if (!s.descr || s.descr > 155) add('sugestão', 'SEO', `meta description com ${s.descr} caracteres (alvo 1–155)`);
  if (!s.og) add('sugestão', 'SEO', 'sem og:image');
  if (s.videos) add('importante', 'mídia', `${s.videos} vídeo(s) sem poster`);
  for (const h of s.wa) { const u = new URL(h); const num = u.hostname.includes('wa.me') ? u.pathname.slice(1) : u.searchParams.get('phone');
    if (!/^55\d{10,11}$/.test(num || '')) add('importante', 'WhatsApp', `número suspeito em ${h}`);
    if (!u.searchParams.get('text')) add('sugestão', 'WhatsApp', `link sem mensagem pronta: ${h}`); }
  if (s.preencher) add('importante', 'conteúdo', `${s.preencher} marcador(es) [[PREENCHER]] na página`);

  // 3. Quadros início/meio/fim das animações CSS/WAAPI da primeira tela (determinístico)
  await page.goto(URL_, { waitUntil: 'domcontentloaded' });
  const nAnim = await page.evaluate(() => { const a = document.getAnimations(); a.forEach((x) => x.pause()); return a.length; });
  if (nAnim) {
    for (const [rot, f] of [['inicio', 0], ['meio', 0.5], ['fim', 1]]) {
      // posição no tempo global da entrada (inclui delay/stagger): fim = maior endTime finito
      await page.evaluate((f) => { const as = document.getAnimations();
        const fim = Math.max(1, ...as.map((a) => a.effect?.getComputedTiming?.().endTime).filter((x) => isFinite(x)));
        as.forEach((a) => { a.currentTime = Math.max(0, fim * f - (f === 1 ? 1 : 0)); }); }, f);
      await page.screenshot({ path: path.join(dir, `entrada-${rot}.png`) });
    }
  } else {
    // sem CSS/WAAPI (ex.: rAF ou GSAP): captura temporizada direta no navegador
    await page.reload({ waitUntil: 'commit' });
    for (const [espera, ms] of [[100, 100], [500, 600], [500, 1100]]) { await page.waitForTimeout(espera); await page.screenshot({ path: path.join(dir, `entrada-${ms}ms.png`) }); }
  }

  // 4. Rolagem nos dois sentidos: o topo ao voltar deve ser igual ao topo inicial
  await page.goto(URL_, { waitUntil: 'networkidle' }); await page.waitForTimeout(2600);
  const topo1 = await page.screenshot();
  const H = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  for (const [p, rot] of [[0.5, '50-descendo'], [1, '100'], [0.5, '50-subindo'], [0, 'volta-topo']]) {
    await page.evaluate((y) => scrollTo(0, y), Math.round(H * p)); await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(dir, `rolagem-${rot}.png`) }); }
  const topo2 = await page.screenshot();
  if (!topo1.equals(topo2)) add('sugestão', 'rolagem', 'o topo depois de descer e subir difere do topo inicial (conferir rolagem-volta-topo.png: pode ser movimento contínuo legítimo)');
  await ctx.close();
}

// 5. Movimento reduzido e sem JS: o que aparece no modo normal tem de aparecer também aqui,
// oculto (display:none no elemento ou ancestral, opacity, visibility) ou ausente do DOM (criado só por JS).
// Oculto nos dois modos (gaveta fechada, menu recolhido) é legítimo. Interface que só existe com JS
// (banner de cookies, avisos, toasts) leva data-qa-so-js; exceção que o próprio modo exige, data-qa-oculto-ok.
const coletar = (ctaSel) => {
  const vis = (el) => { if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    for (let e = el; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (+s.opacity < 0.05 || s.visibility === 'hidden' || s.display === 'none') return false; }
    return el.getClientRects().length > 0; };
  return [...document.querySelectorAll(`h1, h2, h3, p, li, ${ctaSel}`)].filter((el) => el.textContent.trim() && !el.closest('[data-qa-oculto-ok], [data-qa-so-js]'))
    .map((el) => ({ k: `${el.tagName}:${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 60)}`, v: vis(el) }));
};
const contar = (lista) => { const m = new Map(); for (const x of lista) { const c = m.get(x.k) || { vis: 0, total: 0 }; c.total++; if (x.v) c.vis++; m.set(x.k, c); } return m; };
const SEL5 = `${CTA}, ${CTA_GENERICO}`;
let base;
{ const { ctx, page } = await abrir({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await assentar(page); await page.evaluate(async () => { for (let y = 0; y <= document.documentElement.scrollHeight; y += innerHeight * 0.6) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } });
  base = contar(await page.evaluate(coletar, SEL5)); await ctx.close(); }
for (const [rot, opts] of [['movimento-reduzido', { reducedMotion: 'reduce' }], ['sem-js', { javaScriptEnabled: false }]]) {
  const { ctx, page } = await abrir({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, ...opts });
  await page.waitForTimeout(rot === 'sem-js' ? 300 : 800);
  await page.screenshot({ path: path.join(dir, `${rot}.png`), fullPage: true });
  const agora = contar(await page.evaluate(coletar, SEL5));
  const ocultos = [], ausentes = [];
  for (const [k, b] of base) { if (!b.vis) continue; const a = agora.get(k) || { vis: 0, total: 0 };
    if (a.vis >= b.vis) continue; const t = `"${k.split(':').slice(1).join(':').slice(0, 40)}"`;
    (a.total >= b.vis ? ocultos : ausentes).push(t); }
  if (ocultos.length) add('crítico', rot, `visível no modo normal e oculto aqui: ${ocultos.slice(0, 5).join(', ')}`);
  if (ausentes.length) add('crítico', rot, `visível no modo normal e ausente do HTML aqui (criado só por JS?): ${ausentes.slice(0, 5).join(', ')}. Se for interface que só existe com JS, marque com data-qa-so-js.`);
  await ctx.close();
}
await browser.close();

// Relatório
const ordem = { 'crítico': 0, 'importante': 1, 'sugestão': 2 };
achados.sort((a, b) => ordem[a.g] - ordem[b.g]);
const n = (g) => achados.filter((a) => a.g === g).length;
const md = [
  `# QA automático — ${versao}`, '',
  `- URL: ${URL_}`, `- Commit: ${git || '(sem git)'}${sujo}`, `- Data: ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`,
  `- Ambiente: Chromium headless do Playwright em ${process.platform}. **Emulação**, não aparelho real; não mede fps.`,
  `- Resultado: ${n('crítico')} crítico(s), ${n('importante')} importante(s), ${n('sugestão')} sugestão(ões)`, '',
  '| Gravidade | Onde | Achado |', '|---|---|---|',
  ...achados.map((a) => `| ${a.g} | ${a.onde} | ${a.txt.replace(/\|/g, '\\|')} |`), '',
  'Capturas nesta pasta: `pagina-<largura>.png`, `entrada-*`, `rolagem-*`, `movimento-reduzido.png`, `sem-js.png`.',
  'Não coberto aqui (fazer à mão ou por agente): ordem de tabulação e foco visível, leitor de tela, contraste sobre imagem, gaveta/menu (Esc e retorno do foco), trocas rápidas de variante, fps (`npm run fps` da lp-motion-studio) e Lighthouse.',
].join('\n');
fs.writeFileSync(path.join(dir, 'relatorio.md'), md);
console.log(md);
process.exit(n('crítico') ? 1 : 0);
