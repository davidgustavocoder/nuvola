// Injeta no site/index.html o seletor do hero e o catálogo estáticos (conteúdo visível sem JS), a partir de site/js/sabores.js.
import fs from 'node:fs';
import { SABORES, DESTAQUES, GRUPOS, SELOS, preco500, poteSrc, potePeq, poteSrcset } from '../site/js/sabores.js';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const g1 = { classico: 'Clássico', fruta: 'Fruta', especial: 'Especial' };
const seletor = DESTAQUES.map((s, i) => `      <button type="button" role="radio" aria-checked="${i === 0}" tabindex="${i ? -1 : 0}" data-id="${s.id}" style="--c:${s.scoop}"><img class="seletor__pote" src="${potePeq(s)}" width="40" height="48" alt=""><span class="seletor__n" aria-hidden="true">0${i + 1}</span><span class="seletor__nome">${esc(s.curto)}</span></button>`).join('\n');
const CAB = { classico: ['Clássicos', 'Base de leite fresco e nata. Receitas que não saem da vitrine.'], fruta: ['Frutas', 'Sorbets e frutas no ponto, conforme a safra.'], especial: ['Especiais', 'Criações da casa. Acrescentam R$ 6 ao pote.'] };
const cab = (s, i) => (i === 0 || SABORES[i - 1].grupo !== s.grupo ? `    <li class="grade__grupo" data-cab="${s.grupo}" data-reveal><h3>${CAB[s.grupo][0]}</h3><p>${CAB[s.grupo][1]}</p></li>\n` : '');
const catalogo = SABORES.map((s, i) => `${cab(s, i)}    <li class="cartao" data-id="${s.id}" data-grupo="${s.grupo}" data-selos="${s.selos.join(' ')}" style="--bg:${s.bg};--scoop:${s.scoop};--deep:${s.deep}">
      <button type="button" class="cartao__btn" aria-haspopup="dialog">
        <img class="cartao__pote" src="${poteSrc(s)}" srcset="${poteSrcset(s)}" sizes="(min-width: 1280px) 180px, (min-width: 600px) 26vw, 36vw" width="400" height="480" alt="" loading="lazy" decoding="async">
        <span class="cartao__meta"><span class="cartao__n">${String(i + 1).padStart(2, '0')}</span> ${g1[s.grupo]}${s.grupo === 'especial' ? ' · +R$ 6' : ''}</span>
        <span class="cartao__nome">${esc(s.nome)}</span>
        <span class="cartao__nota">${esc(s.nota)}</span>
        ${s.selos.length ? `<span class="selos">${s.selos.map((x) => `<span class="selo selo--${x}">${SELOS[x]}</span>`).join('')}</span>` : '<span class="selos"></span>'}
        <span class="cartao__mais">Ingredientes e origem</span>
      </button>
      <button type="button" class="cartao__add" data-add="${s.id}" aria-label="Adicionar ${esc(s.nome)} ao meu pote"><i aria-hidden="true"></i></button>
    </li>`).join('\n');
let html = fs.readFileSync('site/index.html', 'utf8');
const troca = (nome, conteudo) => {
  const a = `<!-- ${nome}:inicio -->`, b = `<!-- ${nome}:fim -->`, i = html.indexOf(a), j = html.indexOf(b);
  if (i < 0 || j < 0) throw new Error(`marcador ${nome} ausente`);
  html = html.slice(0, i + a.length) + `\n${conteudo}\n` + html.slice(j);
};
troca('seletor', seletor); troca('catalogo', catalogo);
fs.writeFileSync('site/index.html', html);
console.log('seletor + catálogo injetados');
