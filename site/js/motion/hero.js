// Hero da Nuvola: abertura em camadas, cena em três planos e passagem de vitrine (R1).
import { gsap, porNivel, nivelAtual, D } from './base.js';

const $ = (s, r = document) => r.querySelector(s);
let el, tlTroca = null, tlAbertura = null;

// Termina na hora a abertura ou uma troca em curso (a última escolha vence).
export function encerrarTroca() {
  if (tlAbertura) { tlAbertura.progress(1); tlAbertura = null; }
  if (tlTroca) { tlTroca.progress(1).kill(); tlTroca = null; }
}

export function iniciarHero(hero) {
  el = {
    hero, desce: $('.hero__desce', hero), sombra: $('.hero__sombra', hero), selo: $('.hero__selo', hero),
    palavra: $('.palavra__txt', hero), mask: $('.palavra__mask', hero),
    fundo: $('.plano--fundo', hero), pote: $('.plano--pote', hero), frente: $('.plano--frente', hero),
    ingrFundo: [...hero.querySelectorAll('.plano--fundo .ingr img')], ingrFrente: [...hero.querySelectorAll('.plano--frente .ingr img')],
    descricao: hero.querySelectorAll('.hero__nome, .hero__nota'),
  };
  porNivel((nivel) => {
    if (nivel === 'estatico') return;
    const completo = nivel === 'completo';
    abertura(completo);
    planosNaRolagem(completo);
    if (completo) return planosNoPonteiro();
  });
}

// 1. Abertura: fundo, navegação e área de compra já estão lá; o pote desce, a palavra surge por trás,
// os dois recortes aparecem em planos diferentes, o pote assenta e a descrição do sabor fecha a cena.
function abertura(completo) {
  if (scrollY > innerHeight * 0.5) return; // recarregar no meio da página não repete a abertura
  const { hero } = el;
  hero.classList.add('hero--abrindo');
  const tl = tlAbertura = gsap.timeline({ defaults: { ease: 'assinatura' }, onComplete: () => { hero.classList.remove('hero--abrindo'); tlAbertura = null; } });
  tl.from(el.desce, { yPercent: completo ? -78 : -34, rotation: completo ? -5 : -2, duration: completo ? D.longa + 0.1 : 0.95 }, 0.05)
    .from(el.sombra, { scaleX: 0.25, opacity: 0, duration: D.longa }, 0.1);
  if (completo) tl.from(el.palavra, { yPercent: 108, duration: D.longa }, 0.3);
  tl.from(el.ingrFundo, { opacity: 0, scale: 0.4, y: 24, duration: D.media }, completo ? 0.62 : 0.5)
    .from(el.ingrFrente, { opacity: 0, scale: 0.5, y: 70, rotation: -25, duration: D.media + 0.15 }, completo ? 0.78 : 0.6)
    .from(el.selo, { scale: 0, rotation: -70, duration: D.media, ease: 'back.out(1.8)' }, completo ? 1.0 : 0.8)
    .from(el.descricao, { opacity: 0, y: 12, duration: D.media, stagger: 0.08 }, completo ? 1.05 : 0.85);
}

// 3 planos com deslocamentos diferentes na rolagem: fundo mais lento, frente mais rápida.
function planosNaRolagem(completo) {
  const k = completo ? 1 : 0.5;
  gsap.timeline({ scrollTrigger: { trigger: el.hero, start: 'top top', end: 'bottom top', scrub: 0.4 } })
    .to(el.mask, { yPercent: 30 * k, ease: 'none' }, 0)
    .to(el.fundo, { yPercent: 18 * k, ease: 'none' }, 0)
    .to(el.pote, { yPercent: -6 * k, ease: 'none' }, 0)
    .to(el.frente, { yPercent: -48 * k, ease: 'none' }, 0);
}

// Profundidade pelo cursor (só desktop com mouse): cada plano anda um pouco diferente.
function planosNoPonteiro() {
  const camadas = [[el.mask, -14], [el.fundo, 10], [el.pote, 16], [el.frente, 30]].map(([alvo, f]) => ({
    f, x: gsap.quickTo(alvo, 'x', { duration: 0.8, ease: 'power3.out' }), y: gsap.quickTo(alvo, 'y', { duration: 0.8, ease: 'power3.out' }) }));
  const mover = (e) => {
    const r = el.hero.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
    camadas.forEach((c) => { c.x(px * c.f); c.y(py * c.f * 0.7); });
  };
  const sair = () => camadas.forEach((c) => { c.x(0); c.y(0); });
  el.hero.addEventListener('pointermove', mover); el.hero.addEventListener('pointerleave', sair);
  return () => { el.hero.removeEventListener('pointermove', mover); el.hero.removeEventListener('pointerleave', sair); };
}

// 2. Passagem de vitrine. dir = 1: o atual sai pela esquerda e o novo chega pela direita; -1: o contrário.
// Cor da cena, ingredientes, sabor, preço e CTA trocam num único ponto (aoCruzar), quando o novo pote chega.
export function passagem({ velho, novo, dir, aoCruzar, aoTerminar, ingredientes }) {
  encerrarTroca();
  const nivel = nivelAtual();
  if (nivel === 'estatico') { aoCruzar(); ingredientes(); aoTerminar(); return; }
  const leve = nivel === 'leve', d = leve ? 95 : 125, T = 0.42;
  const ingrs = [...el.ingrFundo, ...el.ingrFrente];
  const tl = gsap.timeline({ onComplete: () => { tlTroca = null; aoTerminar(); } });
  tlTroca = tl;
  gsap.set(novo, { xPercent: d * dir, rotation: 12 * dir, opacity: 1 });
  // o atual inclina e sai pelo lado
  tl.to(velho, { rotation: -7 * dir, duration: 0.16, ease: 'power2.out' }, 0)
    .to(velho, { xPercent: -d * dir, rotation: -18 * dir, duration: 0.48, ease: 'power3.in' }, 0.06)
    .to(velho, { opacity: 0, duration: 0.12, ease: 'none' }, 0.42)
    // o novo chega pelo lado oposto, com uma breve sobreposição
    .to(novo, { xPercent: 0, duration: D.media + 0.05, ease: 'assinatura' }, 0.3)
    .to(novo, { rotation: 0, duration: D.media + 0.1, ease: 'back.out(1.7)' }, 0.3)
    // ingredientes e palavra antigos saem junto com o pote atual
    .to(ingrs, { xPercent: -60 * dir, opacity: 0, scale: 0.5, duration: 0.3, ease: 'power2.in', stagger: 0.04 }, 0)
    .to(el.palavra, { yPercent: -108, duration: 0.32, ease: 'power2.in' }, 0)
    // ponto único de sincronia
    .call(() => { aoCruzar(); ingredientes(); }, null, T)
    .fromTo(ingrs, { xPercent: 50 * dir, scale: 0.3, opacity: 0, rotation: 40 * dir}, { immediateRender: false, xPercent: 0, scale: 1, opacity: 1, rotation: 0, duration: D.media, ease: 'back.out(2)', stagger: 0.08 }, T + 0.06)
    .fromTo(el.palavra, { yPercent: 108}, { immediateRender: false, yPercent: 0, duration: D.media, ease: 'assinatura' }, T)
    .fromTo(el.selo, { scale: 0.2, rotation: -50}, { immediateRender: false, scale: 1, rotation: -12, duration: D.media - 0.1, ease: 'back.out(2)' }, T + 0.1)
    .fromTo(el.descricao, { x: -16 * dir, opacity: 0}, { immediateRender: false, x: 0, opacity: 1, duration: D.curta + 0.1, ease: 'assinatura', stagger: 0.05 }, T);
  return tl;
}
