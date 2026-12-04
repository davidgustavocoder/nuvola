// Base do modo carregado: GSAP + ScrollTrigger + Lenis, curva-assinatura e três níveis por aparelho.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);

// Curva-assinatura da Nuvola: sai rápido e assenta devagar, como uma colherada pousando.
CustomEase.create('assinatura', 'M0,0 C0.2,0.9 0.32,1 1,1');
// Três durações-base do site (docs/roteiro-movimento.md)
export const D = { curta: 0.35, media: 0.7, longa: 1.2 };

const SEM_REDUCAO = '(prefers-reduced-motion: no-preference)';
export const NIVEIS = {
  completo: `(min-width: 1024px) and (pointer: fine) and ${SEM_REDUCAO}`,
  leve: `(max-width: 1023px) and ${SEM_REDUCAO}, (pointer: coarse) and ${SEM_REDUCAO}`,
  estatico: '(prefers-reduced-motion: reduce)',
};
export const fraco = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
export const reduzido = () => matchMedia(NIVEIS.estatico).matches;
export const nivelAtual = () => (reduzido() ? 'estatico' : matchMedia(NIVEIS.completo).matches && !fraco ? 'completo' : 'leve');

const mm = gsap.matchMedia();
// porNivel((nivel, ctx) => {...}); o gsap.matchMedia desfaz tudo quando o nível muda.
export function porNivel(setup) {
  mm.add(NIVEIS, (ctx) => {
    const c = ctx.conditions;
    return setup(c.estatico ? 'estatico' : c.leve || fraco ? 'leve' : 'completo', ctx);
  });
}

let lenis = null;
const passo = (t) => lenis?.raf(t * 1000);
function ligarLenis() {
  lenis = new Lenis({ lerp: 0.12, anchors: { offset: -84 }, prevent: (n) => n.closest?.('dialog') });
  lenis.on('scroll', ScrollTrigger.update);
  window.lenis = lenis; // usado pelos scripts de medição
}
export function iniciarLenis() {
  gsap.ticker.add(passo);
  gsap.ticker.lagSmoothing(0);
  if (!reduzido()) ligarLenis();
  // movimento reduzido ligado com a página aberta: rolagem nativa e revelações já visíveis (e o contrário)
  matchMedia(NIVEIS.estatico).addEventListener('change', (e) => {
    if (e.matches) { lenis?.destroy(); lenis = null; window.lenis = null; document.documentElement.classList.remove('mov'); }
    else if (!lenis) ligarLenis();
    ScrollTrigger.refresh();
  });
  return lenis;
}
document.fonts.ready.then(() => ScrollTrigger.refresh());
addEventListener('load', () => ScrollTrigger.refresh());
export { gsap, ScrollTrigger, SplitText };
