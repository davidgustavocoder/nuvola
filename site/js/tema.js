// Tema comum da página (DEMO Nuvola). Uma única fonte: o último sabor escolhido no hero OU na estação
// pinta o fecho ("Leve a Nuvola pra casa"), a onda que chega nele e a cor do navegador.
// Cada seletor guarda a própria seleção (hero: radio marcado; estação: pote do meio); só o tema é compartilhado.
import { DESTAQUES, SABORES, poteSrc } from './sabores.js';

const raiz = document.documentElement;
let atual = null;
export const temaAtual = () => atual;

export function aplicarTema(s, wa) {
  atual = s;
  raiz.style.setProperty('--tema-bg', s.bg);
  raiz.style.setProperty('--tema-deep', s.deep);
  document.querySelector('meta[name="theme-color"]').content = s.bg;
  const meio = document.querySelector('[data-v-final-img]');
  if (meio) {
    meio.src = poteSrc(s);
    // laterais: dois outros destaques (aceita sabores fora do hero, como Manga)
    const outros = DESTAQUES.filter((x) => x !== s);
    document.querySelectorAll('.levar__pote[data-lado]').forEach((img, k) => (img.src = poteSrc(outros[k] || SABORES[k])));
  }
  const cta = document.querySelector('[data-v-final]');
  if (cta) { cta.href = wa(`Quero encomendar um pote de 500 ml com ${s.nome}.`); document.querySelector('[data-v-final-n]').textContent = s.curto; }
  document.dispatchEvent(new CustomEvent('nuvola:tema', { detail: s }));
}
