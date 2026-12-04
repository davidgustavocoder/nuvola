// Movimento das seções (rodada 2): pote viajante, faixa do copo, selo, tipografia, entradas, cascata,
// vitrine da estação, faixa horizontal de ingredientes, fecho e assinatura do rodapé.
// Três níveis: completo (desktop com mouse), leve (celular/fraco) e estático (nada roda aqui).
import { gsap, ScrollTrigger, SplitText, porNivel, nivelAtual, D } from './base.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uma = (trigger, start = 'top 80%') => ({ trigger, start, once: true });

export function iniciarSecoes() {
  porNivel((nivel) => {
    if (nivel === 'estatico') return;
    const completo = nivel === 'completo';
    tituloHero(completo);
    titulos(completo);
    const limpar = [viajante(completo)];
    faixaDoCopo(completo);
    seloCasa();
    estacao(completo);
    blocosPote();
    limpar.push(cascata(), trilho(completo));
    fecho(completo);
    estrelas();
    assinatura();
    ScrollTrigger.sort();
    return () => limpar.forEach((f) => f && f());
  });
}

// 5. Título do hero: progressão curta de letras (palavras no celular). O espaço final já existe desde o 1º quadro.
function tituloHero(completo) {
  if (scrollY > innerHeight * 0.5) return;
  const h1 = $('#hero-titulo');
  SplitText.create(h1, {
    type: completo ? 'words,chars' : 'words', mask: 'words', autoSplit: true,
    onSplit: (self) => gsap.from(completo ? self.chars : self.words, {
      yPercent: 115, duration: completo ? 0.6 : D.media, ease: 'assinatura', stagger: completo ? 0.012 : 0.05, delay: 0.12 }),
  });
}

// 5. Títulos de seção: palavras (desktop) ou linhas (celular) sobem de uma máscara; o resto do bloco vem logo depois.
function titulos(completo) {
  $$('[data-titulo]').forEach((bloco) => {
    const h2 = $('h2', bloco);
    const resto = [...bloco.children].filter((c) => c !== h2 && !c.classList.contains('recorte'));
    SplitText.create(h2, {
      type: completo ? 'words' : 'lines', mask: completo ? 'words' : 'lines', autoSplit: true,
      onSplit: (self) => gsap.from(completo ? self.words : self.lines, {
        yPercent: 110, duration: D.media + 0.1, ease: 'assinatura', stagger: completo ? 0.05 : 0.08, scrollTrigger: uma(bloco, 'top 82%') }),
    });
    if (resto.length) gsap.from(resto, { opacity: 0, y: 16, duration: D.media, ease: 'assinatura', stagger: 0.08, delay: 0.15, scrollTrigger: uma(bloco, 'top 82%') });
  });
}

// 3 + 10. O pote ativo sai do hero, inclina, cruza a faixa bege, encolhe e pousa no selo de "Feito aqui".
// Rolagem comum por baixo (scrub, sem prender) e reversível. Celular: dois enquadramentos e uma passagem curta.
function viajante(completo) {
  const casa = $('#a-casa'), palco = $('.casa__palco'), pouso = $('.casa__pouso'), casaPote = $('.casa__pote');
  const heroProd = $('.hero__produto'), heroPote = $('.plano--pote');
  // a cena escurece do pastel do hero para o cacau de "Feito aqui" enquanto a faixa passa
  gsap.fromTo('.casa__veu', { opacity: 1 }, { opacity: 0, ease: 'none', scrollTrigger: { trigger: casa, start: 'top bottom', end: 'top 55%', scrub: true } });
  if (!completo) {
    gsap.from(casaPote, { y: 70, rotation: -10, scale: 0.85, opacity: 0, duration: D.media + 0.1, ease: 'assinatura', scrollTrigger: uma(palco, 'top 78%') });
    return;
  }
  const clone = casaPote.cloneNode();
  clone.className = 'viajante'; clone.setAttribute('aria-hidden', 'true');
  document.body.append(clone);
  let m = null;
  const medir = () => {
    if (m) return m;
    const r1 = heroProd.getBoundingClientRect(), r2 = pouso.getBoundingClientRect();
    const a = { x: r1.left + scrollX, y: r1.top + scrollY, w: r1.width, h: r1.height };
    const b = { x: r2.left + scrollX, y: r2.top + scrollY, w: r2.width, h: r2.height };
    clone.style.width = `${a.w}px`; clone.style.height = `${a.h}px`;
    return (m = { a, b, s: b.w / a.w, dx: b.x + b.w / 2 - a.w / 2, dy: b.y + b.h / 2 - a.h / 2 });
  };
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '#inicio', start: 'top top', endTrigger: palco, end: 'center center', scrub: 0.6, invalidateOnRefresh: true, onRefreshInit: () => { m = null; } },
  });
  // vertical linear com a rolagem: o pote fica no quadro enquanto atravessa para o lado e encolhe
  tl.fromTo(clone, { y: () => medir().a.y }, { y: () => medir().dy, duration: 1 }, 0)
    .fromTo(clone, { x: () => medir().a.x, scale: 1 }, { x: () => medir().dx, scale: () => medir().s, duration: 1, ease: 'power1.inOut' }, 0)
    // descola: inclina enquanto cruza a faixa e volta reto ao pousar
    .to(clone, { rotation: -14, duration: 0.4, ease: 'sine.inOut' }, 0.05)
    .to(clone, { rotation: 0, duration: 0.5, ease: 'sine.inOut' }, 0.45)
    // troca de mãos: hero → viajante → selo (curta, para esconder a diferença da flutuação)
    // troca seca (sem crossfade, que mostrava dois potes meio transparentes)
    .fromTo(clone, { opacity: 0 }, { opacity: 1, duration: 0.002 }, 0.008)
    .fromTo(heroPote, { opacity: 1 }, { opacity: 0, duration: 0.002 }, 0.008)
    .to(clone, { opacity: 0, duration: 0.002 }, 0.996)
    .fromTo(casaPote, { opacity: 0 }, { opacity: 1, duration: 0.002 }, 0.996);
  return () => clone.remove();
}

// 10. A faixa bege do copo atravessa a passagem; o texto dela corre com a rolagem.
function faixaDoCopo(completo) {
  gsap.fromTo('.faixa__trilho', { xPercent: 0 }, { xPercent: completo ? -28 : -14, ease: 'none', scrollTrigger: { trigger: '.faixa', start: 'top bottom', end: 'bottom top', scrub: true } });
}

// 11. Selo tipográfico circular: aparece uma vez (escala e giro curtos) e repousa.
function seloCasa() {
  gsap.from('.casa__selo', { scale: 0.72, rotation: -70, opacity: 0, duration: D.longa, ease: 'assinatura', transformOrigin: '50% 50%', scrollTrigger: uma('.casa__palco', 'top 72%') });
}

// 7 + 23. Vitrine da estação: a cena sobe sobre a borda de "Feito aqui" num trecho curto de rolagem,
// em três planos com velocidades diferentes (nuvem atrás, potes no meio, fruta na frente) e assenta quando a seção chega.
// Reversível (scrub), rolagem comum por baixo; no celular a amplitude é menor. A flutuação depois disso é CSS (data-boia).
function estacao(completo) {
  const k = completo ? 1 : 0.45;
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#estacao', start: 'top bottom', end: 'top 30%', scrub: 0.5 } })
    .fromTo('.estacao__plano--nuvem', { y: 70 * k }, { y: 0 }, 0)
    .fromTo('.estacao__plano--potes', { y: 170 * k }, { y: 0 }, 0)
    .fromTo('.estacao__plano--frente', { y: 280 * k, rotation: 8 }, { y: 0, rotation: 0 }, 0);
  gsap.from(['.estacao__ctrl', '.estacao__texto > *'], { opacity: 0, y: 16, duration: D.media, ease: 'assinatura', stagger: 0.07, scrollTrigger: uma('.estacao__texto', 'top 82%') });
}

// 4. Monte seu pote: título → imagem → três itens, com subida curta. O montador nunca some.
function blocosPote() {
  gsap.timeline({ defaults: { ease: 'assinatura', duration: D.media }, scrollTrigger: uma('.pote-sec__guia', 'top 82%') })
    .from('.tamanhos-fig', { opacity: 0, y: 28, scale: 0.97 }, 0.15)
    .from('.tamanhos-fig img', { y: 24, rotation: (i) => (i ? 6 : -6), stagger: 0.08 }, 0.2)
    .from('.passos li', { opacity: 0, y: 22, stagger: 0.09 }, 0.32);
}

// 6. Catálogo em cascata por fileira: o lote que entra junto na tela sobe junto. Só o que aparece anima.
let cascataViva = false;
function cascata() {
  const btns = $$('.cartao__btn');
  gsap.set(btns, { opacity: 0, y: 40 });
  cascataViva = true;
  ScrollTrigger.batch(btns, {
    start: 'top 92%', once: true, interval: 0.08,
    onEnter: (lote) => gsap.to(lote, { opacity: 1, y: 0, duration: D.media, ease: 'assinatura', stagger: 0.07, overwrite: true }),
  });
  return () => { cascataViva = false; gsap.set(btns, { clearProps: 'opacity,transform' }); };
}
// Troca de filtro: os cartões visíveis aparecem rápido, sem repetir a abertura da seção.
export function aoFiltrar(visiveis) {
  if (cascataViva && nivelAtual() !== 'estatico') {
    gsap.fromTo(visiveis.map((c) => $('.cartao__btn', c)), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: D.curta, ease: 'assinatura', stagger: 0.025, overwrite: true });
  }
  ScrollTrigger.refresh();
}

// 9. "O que vai no seu gelato?": no desktop, um trecho curto de rolagem vertical move a faixa na horizontal
// até o último cartão entrar inteiro; no celular, deslize nativo com scroll-snap (CSS) e botões.
function trilho(completo) {
  gsap.from('.recorte img', { scale: 0.4, rotation: -30, opacity: 0, duration: D.media + 0.1, ease: 'back.out(1.8)', stagger: 0.12, scrollTrigger: uma('.ingredientes__cab', 'top 80%') });
  gsap.to('.recorte--a img', { y: -50, ease: 'none', scrollTrigger: { trigger: '.ingredientes', start: 'top bottom', end: 'top top', scrub: true } });
  gsap.to('.recorte--b img', { y: -24, ease: 'none', scrollTrigger: { trigger: '.ingredientes', start: 'top bottom', end: 'top top', scrub: true } });
  if (!completo) return;
  const sec = $('.ingredientes'), tr = $('.trilho'), lista = $('#trilho');
  tr.classList.add('trilho--preso');
  // até o último cartão entrar inteiro, com a mesma margem lateral da página
  const dist = () => { const u = lista.lastElementChild, pad = parseFloat(getComputedStyle(lista).paddingLeft);
    return Math.max(0, u.offsetLeft + u.offsetWidth + pad - document.documentElement.clientWidth); };
  gsap.to(lista, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: { trigger: sec, start: () => (sec.offsetHeight > innerHeight ? 'bottom bottom' : 'center center'), end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
  });
  gsap.from('.ic', { opacity: 0, y: 40, duration: D.media, ease: 'assinatura', stagger: 0.07, scrollTrigger: uma(tr, 'top 85%') });
  return () => tr.classList.remove('trilho--preso');
}

// 13. Fecho: três potes em sequência (o do meio em destaque), depois tudo fica parado.
function fecho(completo) {
  const sec = $('.levar'), meio = $('.levar__pote--meio'), [esq, dir] = $$('.levar__pote[data-lado]');
  const k = completo ? 1 : 0.6;
  const tl = gsap.timeline({ defaults: { ease: 'assinatura' }, scrollTrigger: uma(sec, 'top 72%') });
  tl.from(meio, { y: 140 * k, rotation: -6, opacity: 0, duration: D.longa }, 0)
    .from(esq, { x: 70 * k, y: 60 * k, rotation: -14, opacity: 0, duration: D.media + 0.1 }, 0.28)
    .from(dir, { x: -70 * k, y: 60 * k, rotation: 14, opacity: 0, duration: D.media + 0.1 }, 0.4);
  SplitText.create('.levar__titulo', {
    type: 'words', mask: 'words', autoSplit: true,
    onSplit: (self) => gsap.from(self.words, { yPercent: 110, duration: D.media + 0.1, ease: 'assinatura', stagger: 0.06, scrollTrigger: uma(sec, 'top 62%') }),
  });
  gsap.from(['.levar__sub', '.levar__acoes', '.levar .aviso-demo'], { opacity: 0, y: 14, duration: D.media, ease: 'assinatura', stagger: 0.08, delay: 0.3, scrollTrigger: uma(sec, 'top 62%') });
}

// 17. Estrelas da nota: uma a uma, enquanto a área sobe do terço de baixo até o centro da tela (scrub, reversível).
function estrelas() {
  gsap.fromTo('.estrela', { scale: 0.2, opacity: 0, rotation: -40 }, { scale: 1, opacity: 1, rotation: 0, ease: 'back.out(2)', stagger: 0.5,
    scrollTrigger: { trigger: '.provas__estrelas', start: 'top 67%', end: 'top 50%', scrub: 0.4 } });
}

// 13. Assinatura tipográfica no rodapé: sobe junto com a rolagem até assentar no fim da página.
function assinatura() {
  gsap.fromTo('.rodape__assinatura span', { yPercent: 70 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.rodape', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}
