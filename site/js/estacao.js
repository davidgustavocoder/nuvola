// Vitrine da estação: três potes de safra; setas (teclado, toque, clique no pote do lado) trazem um lateral ao centro.
// O pote do meio define o tema da página (tema.js), os recortes, o título, o texto e o CTA da seção.
// Posição, escala e profundidade são transições CSS: cliques rápidos redirecionam o movimento e a última escolha vence.
import { ESTACAO, ingrSrc } from './sabores.js';
import { aplicarTema } from './tema.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function iniciarEstacao(wa) {
  const sec = $('#estacao');
  if (!sec) return;
  const slots = $$('.estacao__slot', sec), setas = $$('.estacao__seta', sec);
  const ingr = { fundo: $('[data-est-ingr="fundo"]', sec), frente: $('[data-est-ingr="frente"]', sec) };
  const campo = (k) => $(`[data-est="${k}"]`, sec);
  const status = $('#estacao-status');
  let centro = ESTACAO.findIndex((s) => s.id === 'maracuja'), pedido = 0, timer = 0;
  const em = (d) => ESTACAO[(centro + d + ESTACAO.length) % ESTACAO.length];

  function posicionar() {
    slots.forEach((el, i) => { el.dataset.pos = ['centro', 'dir', 'esq'][(i - centro + 3) % 3]; });
  }
  async function trocarIngredientes(s, meu) {
    const novos = Object.fromEntries(Object.keys(ingr).map((k) => { const i = new Image(); i.src = ingrSrc(s.ingr[k]); return [k, i]; }));
    sec.classList.add('estacao--ingr-saindo');
    await Promise.all(Object.values(novos).map((i) => i.decode().catch(() => {})));
    await new Promise((r) => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200));
    if (meu !== pedido) return; // outra escolha chegou: só a última troca os recortes
    Object.keys(ingr).forEach((k) => { ingr[k].src = novos[k].src; });
    sec.classList.remove('estacao--ingr-saindo');
  }
  function ir(passo) {
    centro = (centro + passo + ESTACAO.length) % ESTACAO.length;
    const s = ESTACAO[centro], meu = ++pedido;
    posicionar();
    // a flutuação espera o pote novo pousar
    sec.classList.add('estacao--trocando'); clearTimeout(timer);
    timer = setTimeout(() => sec.classList.remove('estacao--trocando'), 760);
    sec.style.setProperty('--bg', s.bg); sec.style.setProperty('--deep', s.deep); sec.style.setProperty('--scoop', s.scoop);
    campo('periodo').textContent = s.estacao.periodo;
    campo('titulo').textContent = s.estacao.titulo;
    campo('texto').textContent = s.estacao.texto;
    campo('curto').textContent = s.curto;
    campo('cta').href = wa(`Quero encomendar um pote de 500 ml com ${s.nome}.`);
    $$('.estacao__lista li', sec).forEach((li) => (li.dataset.id === s.id ? li.setAttribute('aria-current', 'true') : li.removeAttribute('aria-current')));
    $('.estacao__pos b', sec).textContent = centro + 1;
    rotular();
    const texto = $('.estacao__texto', sec);
    texto.classList.remove('estacao__texto--novo'); void texto.offsetWidth; texto.classList.add('estacao__texto--novo');
    status.textContent = `Em destaque: ${s.nome}, safra de ${s.estacao.periodo}.`;
    trocarIngredientes(s, meu);
    aplicarTema(s, wa);
  }
  function rotular() {
    $('.sr', setas[0]).textContent = `Sabor anterior: ${em(-1).nome}`;
    $('.sr', setas[1]).textContent = `Próximo sabor: ${em(1).nome}`;
  }
  setas.forEach((b) => b.addEventListener('click', () => ir(Number(b.dataset.dir))));
  $('.estacao__ctrl', sec).addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d) { e.preventDefault(); ir(d); setas[d < 0 ? 0 : 1].focus(); }
  });
  // toque/arrasto na cena e clique num pote lateral
  let x0 = null, arrastou = false;
  slots.forEach((el) => el.addEventListener('click', () => { if (!arrastou && el.dataset.pos !== 'centro') ir(el.dataset.pos === 'dir' ? 1 : -1); }));
  const cena = $('.estacao__cena', sec);
  cena.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
  cena.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) { ir(dx < 0 ? 1 : -1); arrastou = true; setTimeout(() => (arrastou = false), 0); }
  });
  cena.addEventListener('pointercancel', () => { x0 = null; });
  // mesmos recortes do sabor inicial (fonte: sabores.js)
  Object.keys(ingr).forEach((k) => { ingr[k].src = ingrSrc(ESTACAO[centro].ingr[k]); });
  posicionar(); rotular();
}
