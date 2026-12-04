// Gera site/public/og-image.png (1200×630) a partir do hero, com o pote do pistache.
import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto('http://localhost:5510/', { waitUntil: 'networkidle' });
await p.setContent(`<html><head><link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT@9..144,400,100&family=DM+Sans:wght@500&display=swap" rel="stylesheet"></head>
<body style="margin:0;width:1200px;height:630px;background:radial-gradient(60% 70% at 72% 50%,#fff9 0,#fff0 70%),#E3ECD7;color:#2F3B26;font-family:'DM Sans';display:flex;align-items:center;justify-content:space-between;padding:0 80px;box-sizing:border-box;overflow:hidden">
<div><p style="font-size:44px;font-family:Fraunces;margin:0 0 40px">nuvola</p><h1 style="font-family:Fraunces;font-weight:400;font-variation-settings:'SOFT' 100;font-size:78px;line-height:.98;letter-spacing:-2px;margin:0;max-width:640px">Escolha um sabor. O resto a gente leva gelado.</h1>
<p style="font-size:22px;margin:32px 0 0;letter-spacing:2px;text-transform:uppercase">Gelato artesanal · potes por encomenda</p></div>
<img src="http://localhost:5510/img/potes/pote-pistache.webp" width="400" height="480"></body></html>`, { waitUntil: 'networkidle' });
await p.waitForTimeout(500); await p.screenshot({ path: 'site/public/og-image.png' }); await b.close(); console.log('og ok');
