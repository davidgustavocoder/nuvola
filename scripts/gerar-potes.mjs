// Gera site/public/img/pote-<id>.svg a partir de site/js/sabores.js (mesma geometria, luz e escala: receita R1). (legado: os potes do site agora são as fotos em img/potes/, ver scripts/processar-fotos.mjs)
import fs from 'node:fs';
import { SABORES } from '../site/js/sabores.js';
const svg = (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 480" width="400" height="480">
<defs><linearGradient id="c" x1="0" x2="1"><stop offset="0" stop-color="#F1E9DC"/><stop offset=".45" stop-color="#FFFDF8"/><stop offset="1" stop-color="#E5DACA"/></linearGradient>
<radialGradient id="h" cx=".34" cy=".22" r=".62"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>
<filter id="ds" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="17" stdDeviation="10.5" flood-color="${s.deep}" flood-opacity=".22"/></filter></defs>
<g filter="url(#ds)">
<path d="M112 262h176l-20 170q-2 14-16 14H148q-14 0-16-14z" fill="url(#c)"/>
<rect x="122" y="318" width="156" height="58" rx="4" fill="${s.scoop}" opacity=".3"/>
<text x="200" y="353" text-anchor="middle" font-family="Georgia,serif" font-size="22" letter-spacing="5" fill="#3a2f26" opacity=".72">nuvola</text>
<path id="b" d="M96 262c-4-66 36-112 72-116 8-26 46-34 68-14 34-4 70 36 68 94 0 14-2 26-4 36z" fill="${s.scoop}"/>
<path d="M120 224c30-18 56-8 76-20 26-14 56-4 86-16M112 248c34-16 70-6 102-18 30-10 54-2 82-10" fill="none" stroke="#000" stroke-opacity=".08" stroke-width="7" stroke-linecap="round"/>
<path d="M96 262c-4-66 36-112 72-116 8-26 46-34 68-14 34-4 70 36 68 94 0 14-2 26-4 36z" fill="url(#h)"/>
<path d="M96 262c-4-66 36-112 72-116 8-26 46-34 68-14 34-4 70 36 68 94 0 14-2 26-4 36z" fill="url(#s)"/>
<g fill="${s.bits}" opacity=".82"><ellipse cx="158" cy="196" rx="5" ry="3.4"/><ellipse cx="226" cy="168" rx="4" ry="3"/><ellipse cx="262" cy="214" rx="5" ry="3.2"/><ellipse cx="190" cy="236" rx="4" ry="2.8"/><ellipse cx="136" cy="230" rx="3.4" ry="2.4"/></g>
<path d="M218 262c0 14 4 28 12 28s10-14 10-28z" fill="${s.scoop}"/>
<rect x="104" y="254" width="192" height="16" rx="8" fill="#FFFDF8" stroke="#E6DCCB"/>
<g transform="rotate(-24 276 132)"><rect x="262" y="58" width="22" height="120" rx="11" fill="#EBCB94"/><path d="M262 82h22M262 106h22M262 130h22M262 154h22" stroke="#C99D5E" stroke-width="3"/></g>
</g>
</svg>`;
fs.mkdirSync('site/public/img', { recursive: true });
for (const s of SABORES.filter((x) => !x.foto)) fs.writeFileSync(`site/public/img/pote-${s.id}.svg`, svg(s));
console.log(`${SABORES.length} potes gerados`);
