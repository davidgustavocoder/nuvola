// Processa as fotos da Nuvola para o site (rodada 3).
// 1. Os 18 potes (fotos/18 sabores/WebP) → site/public/img/potes/pote-<id>.webp (800×960, base em y=900, sombra embutida)
//    e miniatura pote-<id>-p.webp (200×240) para seletor, montador, barra e perfis fechados.
// 2. Pote vazio (500 ml / 1 L) → site/public/img/potes/vazio.webp: corta o gelato acima da borda e desenha o interior.
// 3. Recortes de ingredientes (fundo branco removido + sombra suave) → site/public/img/ingr/<nome>.webp.
//    Só fontes SEM marca d'água. Fontes com marca d'água (Adobe Stock, pngtree, Vecteezy) não são usadas.
// 4. Recortes originais com transparência (pistache e maracujá, feitos pelo David no Codex) → img/ingr/<nome>.webp,
//    aparados pelo alfa, com a mesma escala de margem e a mesma sombra dos outros recortes.
// Uso: node scripts/processar-fotos.mjs ["C:/.../fotos nuvola"] ["C:/.../nuvola-recortes-originais"]
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { SABORES } from '../site/js/sabores.js';

const PASTA = process.argv[2] || 'C:/Users/david/OneDrive/Apps/Desktop/fotos nuvola';
const ORIGINAIS = process.argv[3] || 'C:/Users/david/Documents/Codex/2026-12-03/pro/outputs/nuvola-recortes-originais';
const OUT_P = 'site/public/img/potes', OUT_I = 'site/public/img/ingr';
fs.mkdirSync(OUT_P, { recursive: true }); fs.mkdirSync(OUT_I, { recursive: true });
const b64 = (f) => fs.readFileSync(f).toString('base64');
const mime = (f) => (f.endsWith('.png') ? 'png' : f.endsWith('.webp') ? 'webp' : 'jpeg');
const salvar = (dst, url) => { fs.writeFileSync(dst, Buffer.from(url.split(',')[1], 'base64')); console.log(dst, Math.round(fs.statSync(dst).size / 1024), 'KB'); };

// Recortes: [arquivo-fonte, caixa [x0,y0,x1,y1] na foto (null = inteira), saída, maior lado em px, manter só o maior pedaço?]
const RECORTES = [
  ['transferir.jpg', [118, 28, 372, 262], 'morango', 420, true],
  ['transferir.jpg', [452, 362, 672, 578], 'morango-b', 300, true],
  ['Крупным планом на кучу изолированных листьев базилика _ Премиум фото.jpg', null, 'manjericao', 460, false, 200],
  ['transferir (1).jpg', [34, 84, 182, 228], 'mirtilo', 260, true],
  ['transferir (1).jpg', [208, 84, 352, 226], 'mirtilo-b', 220, true],
  ['transferir (1).jpg', [380, 280, 526, 424], 'mirtilo-c', 200, true],
  ['Caramel dulce de leche is shown on a white background in isolation stock photos.jpg', null, 'doce-de-leite', 460, true, 196],
  ['Ilustración En Color Del Concepto De Producción De Sal Marina PNG ,dibujos  Mar, Sal, Producción PNG Imagen para Descarga Gratuita _ Pngtree.jpg', null, 'flor-de-sal', 440, false],
  ['transferir (3).jpg', [392, 160, 712, 590], 'chocolate', 420, true],
  ['transferir (3).jpg', [116, 368, 338, 582], 'chocolate-b', 300, true],
  ['transferir (3).jpg', [288, 184, 420, 318], 'chocolate-c', 200, true],
  ['Manga.jpg', null, 'manga', 460, true, 200],
  ['transferir (13).jpg', [230, 380, 600, 710], 'manga-b', 320, true],
];

const b = await chromium.launch(); const pg = await b.newPage();
// funções que rodam no navegador (canvas)
await pg.addInitScript(() => {
  window.carregar = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
  window.blob = async (c, q = 0.84) => { const bl = await c.convertToBlob({ type: 'image/webp', quality: q }); return await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(bl); }); };
  window.caixa = (d, W, H, lim = 40) => { let x0 = W, y0 = H, x1 = 0, y1 = 0; for (let k = 0; k < W * H; k++) if (d[k * 4 + 3] > lim) { const x = k % W, y = (k / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return [x0, y0, x1, y1]; };
});
await pg.goto('about:blank');

// 1. Potes
for (const s of SABORES) {
  const src = path.join(PASTA, '18 sabores/WebP', `pote-${s.id}.webp`);
  const urls = await pg.evaluate(async ([data, deep]) => {
    const img = await carregar(data); const W = img.naturalWidth, H = img.naturalHeight;
    const c = new OffscreenCanvas(W, H), x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const [x0, y0, x1, y1] = caixa(x.getImageData(0, 0, W, H).data, W, H);
    const k = 720 / 755; // mesma escala para os 18 (todos têm ~755 px de altura útil)
    const w = (x1 - x0) * k, h = (y1 - y0) * k;
    const out = new OffscreenCanvas(800, 960), o = out.getContext('2d');
    o.shadowColor = deep + '3a'; o.shadowBlur = 40; o.shadowOffsetY = 26;
    o.drawImage(c, x0, y0, x1 - x0, y1 - y0, 400 - w / 2, 900 - h, w, h);
    const p = new OffscreenCanvas(200, 240), q = p.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(out, 0, 0, 200, 240);
    return [await blob(out, 0.84), await blob(p, 0.8)];
  }, [`data:image/webp;base64,${b64(src)}`, s.deep]);
  salvar(`${OUT_P}/pote-${s.id}.webp`, urls[0]); salvar(`${OUT_P}/pote-${s.id}-p.webp`, urls[1]);
}

// 2. Pote vazio, a partir do pote de cacau (gelato escuro: a borda do copo é fácil de achar)
{
  const src = path.join(PASTA, '18 sabores/WebP', 'pote-cacau.webp');
  const url = await pg.evaluate(async (data) => {
    const img = await carregar(data); const W = img.naturalWidth, H = img.naturalHeight;
    const c = new OffscreenCanvas(W, H), x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, W, H).data;
    const [x0, , x1, y1] = caixa(d, W, H);
    const cx = Math.round((x0 + x1) / 2);
    // desce pela coluna central a partir do topo: o gelato escuro acaba onde começa a borda branca do copo
    const lum = (y) => { const i = (y * W + cx) * 4; return (d[i] + d[i + 1] + d[i + 2]) / 3; };
    let topo = 0; for (let y = 20; y < y1; y++) { let ok = true; for (let k = 0; k < 16; k++) if (lum(y + k) < 195) { ok = false; break; } if (ok) { topo = y; break; } }
    // largura do copo logo abaixo da borda
    const linha = topo + 14; let a = W, z = 0; for (let xx = 0; xx < W; xx++) if (d[(linha * W + xx) * 4 + 3] > 40) { a = Math.min(a, xx); z = Math.max(z, xx); }
    const rx = (z - a) / 2, ry = rx * 0.16, cy = topo + 6, mx = (a + z) / 2;
    const v = new OffscreenCanvas(W, H), o = v.getContext('2d');
    // só o corpo do copo, abaixo da linha da borda
    o.save(); o.beginPath(); o.rect(0, cy, W, H); o.ellipse(mx, cy, rx, ry, 0, 0, Math.PI * 2); o.clip('evenodd'); o.restore();
    o.save(); o.beginPath(); o.rect(0, cy, W, H - cy); o.clip(); o.drawImage(c, 0, 0); o.restore();
    // interior: elipse com papel em sombra (fundo mais escuro atrás)
    const g = o.createLinearGradient(0, cy - ry, 0, cy + ry); g.addColorStop(0, '#cfc6b8'); g.addColorStop(0.55, '#e8e1d5'); g.addColorStop(1, '#f6f2ea');
    o.beginPath(); o.ellipse(mx, cy, rx, ry, 0, 0, Math.PI * 2); o.fillStyle = '#f4efe6'; o.fill();
    o.beginPath(); o.ellipse(mx, cy + 2, rx - 9, ry - 4, 0, 0, Math.PI * 2); o.fillStyle = g; o.fill();
    o.lineWidth = 7; o.strokeStyle = '#fbf8f2'; o.beginPath(); o.ellipse(mx, cy, rx - 3, ry - 1, 0, 0, Math.PI * 2); o.stroke();
    o.lineWidth = 1.5; o.strokeStyle = '#00000018'; o.beginPath(); o.ellipse(mx, cy, rx, ry, 0, 0, Math.PI * 2); o.stroke();
    const vd = o.getImageData(0, 0, W, H).data; const [vx0, vy0, vx1, vy1] = caixa(vd, W, H);
    const out = new OffscreenCanvas(800, 960), q = out.getContext('2d');
    const k = 520 / (vx1 - vx0), w = (vx1 - vx0) * k, h = (vy1 - vy0) * k;
    q.shadowColor = '#3a24193a'; q.shadowBlur = 40; q.shadowOffsetY = 26;
    q.drawImage(v, vx0, vy0, vx1 - vx0, vy1 - vy0, 400 - w / 2, 900 - h, w, h);
    // versão justa (figura de tamanhos): mesmo copo, sem o espaço do gelato acima
    const justo = new OffscreenCanvas(Math.round(w + 120), Math.round(h + 90)), j = justo.getContext('2d');
    j.shadowColor = '#3a24193a'; j.shadowBlur = 40; j.shadowOffsetY = 26;
    j.drawImage(v, vx0, vy0, vx1 - vx0, vy1 - vy0, 60, 24, w, h);
    return [await blob(out, 0.86), await blob(justo, 0.86), justo.width, justo.height];
  }, `data:image/webp;base64,${b64(src)}`);
  salvar(`${OUT_P}/vazio.webp`, url[0]); salvar(`${OUT_P}/vazio-c.webp`, url[1]);
  console.log('vazio-c', url[2], url[3]);
}

// 3. Ingredientes: remove o fundo branco (inundação a partir das bordas da caixa) e embute uma sombra suave
for (const [arq, cx, nome, lado, maior, lim = 228] of RECORTES) {
  const f = path.join(PASTA, arq);
  const url = await pg.evaluate(async ([data, cx, lado, maior, lim]) => {
    const img = await carregar(data);
    const [X0, Y0, X1, Y1] = cx || [0, 0, img.naturalWidth, img.naturalHeight];
    const W = X1 - X0, H = Y1 - Y0;
    const c = new OffscreenCanvas(W, H), x = c.getContext('2d'); x.drawImage(img, X0, Y0, W, H, 0, 0, W, H);
    const id = x.getImageData(0, 0, W, H), px = id.data;
    const branco = (i) => { const r = px[i], g = px[i + 1], bb = px[i + 2]; return r > lim && g > lim && bb > lim - 4 && Math.max(r, g, bb) - Math.min(r, g, bb) < 22; };
    const vis = new Uint8Array(W * H), fila = [];
    for (let i = 0; i < W; i++) fila.push(i, (H - 1) * W + i); for (let j = 0; j < H; j++) fila.push(j * W, j * W + W - 1);
    while (fila.length) { const k = fila.pop(); if (vis[k]) continue; vis[k] = 1; if (!branco(k * 4)) continue; px[k * 4 + 3] = 0;
      const xx = k % W; if (xx > 0) fila.push(k - 1); if (xx < W - 1) fila.push(k + 1); if (k >= W) fila.push(k - W); if (k + W < W * H) fila.push(k + W); }
    if (maior) { // só o maior pedaço (tira vizinhos que entraram na caixa)
      const rot = new Int32Array(W * H); let best = 0, bestN = 0, n0 = 0;
      for (let k0 = 0; k0 < W * H; k0++) { if (rot[k0] || px[k0 * 4 + 3] === 0) continue; n0++; let n = 0; const f = [k0]; rot[k0] = n0;
        while (f.length) { const k = f.pop(); n++; const xx = k % W; for (const m of [xx > 0 ? k - 1 : -1, xx < W - 1 ? k + 1 : -1, k - W, k + W]) if (m >= 0 && m < W * H && !rot[m] && px[m * 4 + 3] > 0) { rot[m] = n0; f.push(m); } }
        if (n > bestN) { bestN = n; best = n0; } }
      for (let k = 0; k < W * H; k++) if (rot[k] !== best) px[k * 4 + 3] = 0;
    }
    for (const fat of [0.4, 0.75]) { const bd = []; // borda macia
      for (let k = 0; k < W * H; k++) { if (!px[k * 4 + 3]) continue; const xx = k % W;
        if ((xx > 0 && !px[(k - 1) * 4 + 3]) || (xx < W - 1 && !px[(k + 1) * 4 + 3]) || (k >= W && !px[(k - W) * 4 + 3]) || (k + W < W * H && !px[(k + W) * 4 + 3])) bd.push(k); }
      for (const k of bd) px[k * 4 + 3] = Math.round(px[k * 4 + 3] * fat); }
    x.putImageData(id, 0, 0);
    const [a0, b0, a1, b1] = caixa(px, W, H, 20);
    const s = lado / Math.max(a1 - a0, b1 - b0), w = (a1 - a0) * s, h = (b1 - b0) * s, m = Math.round(lado * 0.12);
    const out = new OffscreenCanvas(Math.round(w + m * 2), Math.round(h + m * 2)), o = out.getContext('2d');
    o.shadowColor = '#2a1d1430'; o.shadowBlur = Math.round(lado * 0.05); o.shadowOffsetY = Math.round(lado * 0.035);
    o.drawImage(c, a0, b0, a1 - a0, b1 - b0, m, m * 0.7, w, h);
    return await blob(out, 0.86);
  }, [`data:image/${mime(f)};base64,${b64(f)}`, cx, lado, maior, lim]);
  salvar(`${OUT_I}/${nome}.webp`, url);
}
// 4. PNG transparentes: apara pelo alfa, limpa a franja semitransparente e embute a sombra
const ORIG = [['pistache-noz.png', 'pistache-noz', 460], ['pistache-grao.png', 'pistache-grao', 320], ['maracuja.png', 'maracuja', 460], ['maracuja-sementes.png', 'maracuja-sementes', 340]];
for (const [arq, nome, lado] of ORIG) {
  const f = path.join(ORIGINAIS, arq);
  if (!fs.existsSync(f)) { console.log('ausente:', f); continue; }
  const url = await pg.evaluate(async ([data, lado]) => {
    const img = await carregar(data); const W = img.naturalWidth, H = img.naturalHeight;
    const c = new OffscreenCanvas(W, H), x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const id = x.getImageData(0, 0, W, H), px = id.data;
    // franja: pixels quase transparentes somem; a borda restante fica um pouco mais macia
    for (let k = 0; k < W * H; k++) { const a = px[k * 4 + 3]; if (a < 40) px[k * 4 + 3] = 0; else if (a < 200) px[k * 4 + 3] = Math.round(a * 0.8); }
    x.putImageData(id, 0, 0);
    const [a0, b0, a1, b1] = caixa(px, W, H, 20);
    const s = lado / Math.max(a1 - a0, b1 - b0), w = (a1 - a0) * s, h = (b1 - b0) * s, m = Math.round(lado * 0.12);
    const out = new OffscreenCanvas(Math.round(w + m * 2), Math.round(h + m * 2)), o = out.getContext('2d');
    o.imageSmoothingQuality = 'high';
    o.shadowColor = '#2a1d1430'; o.shadowBlur = Math.round(lado * 0.05); o.shadowOffsetY = Math.round(lado * 0.035);
    o.drawImage(c, a0, b0, a1 - a0, b1 - b0, m, m * 0.7, w, h);
    return await blob(out, 0.86);
  }, [`data:image/png;base64,${b64(f)}`, lado]);
  salvar(`${OUT_I}/${nome}.webp`, url);
}
await b.close();
