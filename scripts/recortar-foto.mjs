// Recorta o fundo branco de uma foto de pote e encaixa no quadro 400×480 (2x) dos potes SVG.
// Uso: node scripts/recortar-foto.mjs materiais/<foto> site/public/img/pote-<id>.webp <cor-deep>
// A sombra fica embutida na imagem (mesma dos SVGs: deep a 22%), para o navegador não recalcular filtro durante a passagem.
import { chromium } from 'playwright';
import fs from 'node:fs';
const [src, dst, deep = '#55371C'] = process.argv.slice(2);
const b64 = fs.readFileSync(src).toString('base64');
const b = await chromium.launch(); const p = await b.newPage();
const url = await p.evaluate(async ([b64, deep]) => {
  const img = new Image(); img.src = `data:image/webp;base64,${b64}`; await img.decode();
  const W = img.naturalWidth, H = img.naturalHeight;
  const c = new OffscreenCanvas(W, H), x = c.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, W, H), px = d.data;
  // flood fill a partir das bordas: pixels quase brancos e conectados viram transparentes
  const branco = (i) => px[i] > 232 && px[i + 1] > 232 && px[i + 2] > 228;
  const vis = new Uint8Array(W * H), fila = [];
  for (let i = 0; i < W; i++) fila.push(i, (H - 1) * W + i);
  for (let j = 0; j < H; j++) fila.push(j * W, j * W + W - 1);
  while (fila.length) { const k = fila.pop(); if (vis[k]) continue; vis[k] = 1; if (!branco(k * 4)) continue;
    px[k * 4 + 3] = 0; const xx = k % W, yy = (k / W) | 0;
    if (xx > 0) fila.push(k - 1); if (xx < W - 1) fila.push(k + 1); if (yy > 0) fila.push(k - W); if (yy < H - 1) fila.push(k + W); }
  // suaviza a borda: pixel opaco vizinho de transparente ganha alfa pela claridade
  for (let k = 0; k < W * H; k++) { if (px[k * 4 + 3] === 0) continue; const xx = k % W, yy = (k / W) | 0;
    const viz = [k - 1, k + 1, k - W, k + W].some((n) => n >= 0 && n < W * H && px[n * 4 + 3] === 0 && Math.abs((n % W) - xx) <= 1);
    if (viz) { const l = (px[k * 4] + px[k * 4 + 1] + px[k * 4 + 2]) / 3; px[k * 4 + 3] = Math.max(60, Math.min(255, (255 - l) * 6)); } }
  // mantém só o maior componente opaco (tira pontinhos soltos)
  const rot = new Int32Array(W * H); let melhor = 0, melhorN = 0, id = 0;
  for (let k0 = 0; k0 < W * H; k0++) { if (rot[k0] || px[k0 * 4 + 3] <= 20) continue; id++; let n = 0; const f = [k0]; rot[k0] = id;
    while (f.length) { const k = f.pop(); n++; const xx = k % W;
      for (const m of [xx > 0 ? k - 1 : -1, xx < W - 1 ? k + 1 : -1, k - W, k + W]) if (m >= 0 && m < W * H && !rot[m] && px[m * 4 + 3] > 20) { rot[m] = id; f.push(m); } }
    if (n > melhorN) { melhorN = n; melhor = id; } }
  for (let k = 0; k < W * H; k++) if (rot[k] !== melhor) px[k * 4 + 3] = 0;
  // borda macia: 2 passadas reduzindo o alfa de quem encosta no transparente
  for (const f of [0.45, 0.8]) { const borda = [];
    for (let k = 0; k < W * H; k++) { if (px[k * 4 + 3] === 0) continue; const xx = k % W;
      if ((xx > 0 && px[(k - 1) * 4 + 3] === 0) || (xx < W - 1 && px[(k + 1) * 4 + 3] === 0) || (k >= W && px[(k - W) * 4 + 3] === 0) || (k + W < W * H && px[(k + W) * 4 + 3] === 0)) borda.push(k); }
    for (const k of borda) px[k * 4 + 3] = Math.round(px[k * 4 + 3] * f) || 0; }
  x.putImageData(d, 0, 0);
  // caixa do conteúdo
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let k = 0; k < W * H; k++) if (px[k * 4 + 3] > 20) { const xx = k % W, yy = (k / W) | 0; if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
  // quadro 800×960: base do pote em y=892 (como o SVG), altura do conteúdo ~640 px, centrado
  const out = new OffscreenCanvas(800, 960), o = out.getContext('2d');
  const s = 610 / (y1 - y0), w = (x1 - x0) * s, h = (y1 - y0) * s;
  o.shadowColor = deep + '38'; o.shadowBlur = 42; o.shadowOffsetY = 34;
  o.drawImage(c, x0, y0, x1 - x0, y1 - y0, 400 - w / 2, 892 - h, w, h);
  const blob = await out.convertToBlob({ type: 'image/webp', quality: 0.86 });
  const r = new FileReader(); return await new Promise((ok) => { r.onload = () => ok(r.result); r.readAsDataURL(blob); });
}, [b64, deep]);
fs.writeFileSync(dst, Buffer.from(url.split(',')[1], 'base64')); await b.close();
console.log(dst, fs.statSync(dst).size, 'bytes');
