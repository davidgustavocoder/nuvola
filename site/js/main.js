// Nuvola (DEMO) — interações. Sem dependências.
import { SABORES, DESTAQUES, GRUPOS, SELOS, PRECO, preco500, poteSrc } from './sabores.js';

window.__nuvolaOk = true;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const porId = Object.fromEntries(SABORES.map((s) => [s.id, s]));
const reduzido = matchMedia('(prefers-reduced-motion: reduce)');
const real = (n) => `R$ ${n}`;
const NUMERO = '5511900000000'; // fictício (demo)
const wa = (texto) => `https://wa.me/${NUMERO}?text=${encodeURIComponent(`Olá, Nuvola! ${texto} (pedido de demonstração feito pelo site)`)}`;
const g1 = { classico: 'Clássico', fruta: 'Fruta', especial: 'Especial' };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- Topo e menu ---------- */
const topo = $('#topo'), menu = $('#menu'), botaoMenu = $('.topo__menu'), hero = $('#inicio');
const topoSolido = () => topo.classList.toggle('topo--solido', scrollY > 24);
addEventListener('scroll', topoSolido, { passive: true }); topoSolido();
const fecharMenu = (foco) => { menu.classList.remove('menu--aberto'); botaoMenu.setAttribute('aria-expanded', 'false'); botaoMenu.querySelector('.sr').textContent = 'Abrir menu'; if (foco) botaoMenu.focus(); };
botaoMenu.addEventListener('click', () => {
  const abrir = botaoMenu.getAttribute('aria-expanded') !== 'true';
  if (!abrir) return fecharMenu();
  menu.classList.add('menu--aberto'); botaoMenu.setAttribute('aria-expanded', 'true'); botaoMenu.querySelector('.sr').textContent = 'Fechar menu';
  menu.querySelector('a').focus();
});
menu.addEventListener('click', (e) => e.target.closest('a') && fecharMenu());
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && botaoMenu.getAttribute('aria-expanded') === 'true') fecharMenu(true); });

/* ---------- 1. Hero: vitrine de variantes (R1) ---------- */
const grupo = $('#seletor'), aviso = $('#seletor-aviso');
const botoes = $$('[role="radio"]', grupo);
const campo = (k) => $$(`[data-v="${k}"]`, hero);
const potes = { a: $('[data-pote="a"]', hero), b: $('[data-pote="b"]', hero) };
const camadas = { a: $('[data-camada="a"]', hero), b: $('[data-camada="b"]', hero) };
const palavra = $('.hero__palavra', hero);
const final = $('.final');
let pedido = 0, exibida = DESTAQUES[0].id, poteAtivo = 'a', camadaAtiva = 'a';

const marcar = (id, attr) => botoes.forEach((b) => b.toggleAttribute(attr, b.dataset.id === id));
function marcarSelecionada(id) {
  botoes.forEach((b) => { const sim = b.dataset.id === id; b.setAttribute('aria-checked', sim); b.tabIndex = sim ? 0 : -1; });
}
function aplicarCena(s, img) {
  const i = DESTAQUES.indexOf(s);
  // fundo: a nova camada entra por cima em opacity; a antiga sai depois
  const novaC = camadaAtiva === 'a' ? 'b' : 'a', velhaC = camadaAtiva;
  camadas[novaC].style.background = s.bg; camadas[novaC].style.zIndex = 1; camadas[velhaC].style.zIndex = 0;
  camadas[novaC].setAttribute('data-ativa', '');
  setTimeout(() => { if (camadaAtiva === novaC) camadas[velhaC].removeAttribute('data-ativa'); }, 480);
  camadaAtiva = novaC;
  // texto e ação: tudo da mesma variante, no mesmo quadro
  hero.style.setProperty('--bg', s.bg); hero.style.setProperty('--deep', s.deep);
  topo.style.setProperty('--deep', s.deep);
  if (final) { final.style.setProperty('--bg', s.bg); final.style.setProperty('--deep', s.deep);
    $('[data-v-final]').href = wa(`Quero encomendar um pote de 500 ml com ${s.nome}.`); $('[data-v-final-n]').textContent = s.curto; }
  document.querySelector('meta[name="theme-color"]').content = s.bg;
  campo('num').forEach((e) => (e.textContent = String(i + 1).padStart(2, '0')));
  campo('grupo').forEach((e) => (e.textContent = g1[s.grupo]));
  campo('nome').forEach((e) => (e.textContent = s.nome));
  campo('nota').forEach((e) => (e.textContent = s.nota));
  campo('preco').forEach((e) => (e.textContent = real(preco500(s))));
  campo('curto').forEach((e) => (e.textContent = s.curto));
  campo('cta').forEach((e) => (e.href = wa(`Quero encomendar um pote de 500 ml com ${s.nome}.`)));
  campo('selo').forEach((e) => (e.textContent = real(preco500(s))));
  // pote: o novo já está decodificado; o antigo sai pelo lado, inclinado, e o novo entra pelo outro (Ficha R1)
  const novoP = poteAtivo === 'a' ? 'b' : 'a', velhoP = potes[poteAtivo];
  const n = potes[novoP];
  n.getAnimations().forEach((a) => a.cancel()); velhoP.getAnimations().forEach((a) => a.cancel());
  n.src = img.src; n.alt = `Pote de gelato sabor ${s.nome}`; n.removeAttribute('aria-hidden'); n.hidden = false;
  velhoP.alt = ''; velhoP.setAttribute('aria-hidden', 'true');
  poteAtivo = novoP;
  if (reduzido.matches) {
    velhoP.hidden = true;
    palavra.firstElementChild.textContent = s.curto;
    trocarIngredientes(s);
    return;
  }
  const largo = innerWidth >= 960, k = largo ? 1 : 0.6;
  velhoP.animate([{ transform: 'none', opacity: 1, offset: 0 }, { opacity: 1, offset: .35 }, { transform: `translate(${-78 * k}%, ${-16 * k}%) rotate(-16deg) scale(.86)`, opacity: 0, offset: 1 }],
    { duration: 380, easing: 'cubic-bezier(.55,0,.8,.25)', fill: 'forwards' })
    .finished.then(() => { if (velhoP !== potes[poteAtivo]) velhoP.hidden = true; }).catch(() => {});
  n.animate([{ transform: `translate(${70 * k}%, ${20 * k}%) rotate(14deg) scale(.9)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
    { duration: 760, delay: 160, easing: 'cubic-bezier(.3,1.4,.55,1)', fill: 'backwards' });
  // selo: estoura e volta inclinado
  selo.getAnimations().forEach((a) => a.cancel());
  selo.animate([{ transform: 'rotate(-40deg) scale(.2)', opacity: 0 }, { transform: 'rotate(-12deg) scale(1)', opacity: 1 }],
    { duration: 520, delay: 380, easing: 'cubic-bezier(.3,1.6,.55,1)', fill: 'backwards' });
  // palavra gigante: a antiga sobe e some, a nova sobe de baixo
  const w = palavra.firstElementChild;
  w.getAnimations().forEach((a) => a.cancel());
  const saiW = w.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-40%)', opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' });
  saiW.finished.then(() => {
      w.textContent = s.curto; saiW.cancel();
      w.animate([{ transform: 'translateY(40%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: 'cubic-bezier(.2,.7,.1,1)' });
    }).catch(() => { w.textContent = s.curto; });
  // texto do sabor: entra pela esquerda
  $('.hero__sabor', hero).animate([{ transform: 'translateX(-18px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: 120, easing: 'cubic-bezier(.2,.7,.1,1)', fill: 'backwards' });
  trocarIngredientes(s);
}
// ingredientes: os antigos saem para fora, os novos estouram em sequência
const ingrs = $$('.ingr', hero), selo = $('.hero__selo', hero);
function trocarIngredientes(s) {
  const usar = (el, i) => el.querySelector('use').setAttribute('href', `assets/img/ingredientes.svg#${s.ingr[i]}`);
  if (reduzido.matches) { ingrs.forEach(usar); return; }
  ingrs.forEach((el, i) => {
    el.getAnimations().filter((a) => !(a instanceof CSSAnimation)).forEach((a) => a.cancel());
    const svg = el.firstElementChild;
    svg.getAnimations().forEach((a) => a.cancel());
    const dx = i === 1 ? 60 : -60;
    const sai = svg.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}%, -30%) scale(.3) rotate(-60deg)`, opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' });
    sai.finished.then(() => {
        usar(el, i); sai.cancel();
        svg.animate([{ transform: 'scale(0) rotate(90deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620, delay: 280 + i * 90, easing: 'cubic-bezier(.3,1.7,.55,1)', fill: 'backwards' });
      }).catch(() => usar(el, i));
  });
}
// profundidade: as camadas acompanham o cursor (só desktop com ponteiro fino)
const ponteiro = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 960px)');
let quadro = 0;
hero.addEventListener('pointermove', (e) => {
  if (!ponteiro.matches || reduzido.matches || quadro) return;
  quadro = requestAnimationFrame(() => {
    quadro = 0;
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  });
});
hero.addEventListener('pointerleave', () => { hero.style.setProperty('--px', 0); hero.style.setProperty('--py', 0); });
// flutuação contínua: botão de pausa (WCAG 2.2.2); pausa fora da tela e com a aba oculta
const pausa = $('.hero__pausa', hero);
let pausadoPeloUsuario = false, heroVisivel = true;
const aplicarPausa = () => hero.classList.toggle('hero--pausado', pausadoPeloUsuario || !heroVisivel || document.hidden);
if (document.documentElement.classList.contains('mov')) {
  pausa.hidden = false;
  pausa.addEventListener('click', () => {
    pausadoPeloUsuario = !pausadoPeloUsuario;
    pausa.setAttribute('aria-pressed', pausadoPeloUsuario);
    pausa.querySelector('.sr').textContent = pausadoPeloUsuario ? 'Retomar animação' : 'Pausar animação';
    aplicarPausa();
  });
  new IntersectionObserver(([e]) => { heroVisivel = e.isIntersecting; aplicarPausa(); }).observe(hero);
  document.addEventListener('visibilitychange', aplicarPausa);
}
async function selecionar(id) {
  if (id === exibida && !grupo.hasAttribute('aria-busy')) return;
  const meu = ++pedido, s = porId[id];
  grupo.setAttribute('aria-busy', 'true');
  marcar(id, 'data-pendente'); marcar(null, 'data-erro'); aviso.textContent = '';
  const img = new Image(); img.src = poteSrc(s);
  let ok = true;
  try { await img.decode(); } catch { ok = false; }
  if (meu !== pedido) return; // chegou outra seleção no meio: a última vence
  grupo.removeAttribute('aria-busy'); marcar(null, 'data-pendente');
  if (!ok) {
    marcar(id, 'data-erro');
    aviso.textContent = `Não foi possível carregar ${s.nome}. Mostrando ${porId[exibida].nome}.`;
    return;
  }
  exibida = id;
  marcarSelecionada(id);
  aplicarCena(s, img);
}
botoes.forEach((b, i) => {
  b.addEventListener('click', () => selecionar(b.dataset.id));
  b.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const alvo = e.key === 'Home' ? botoes[0] : e.key === 'End' ? botoes.at(-1) : d ? botoes[(i + d + botoes.length) % botoes.length] : null;
    if (!alvo) return;
    e.preventDefault(); alvo.focus(); selecionar(alvo.dataset.id);
  });
});
// pré-carrega os 6 potes do seletor depois da primeira pintura
addEventListener('load', () => setTimeout(() => DESTAQUES.slice(1).forEach((s) => { const i = new Image(); i.src = poteSrc(s); }), 600));

/* ---------- 2. Monte seu pote ---------- */
const form = $('#montador'), lista = $('#montador-lista'), vazio = $('#montador-vazio'), conta = $('#montador-conta');
const total = $('#montador-total'), ctaPote = $('#montador-cta'), barra = $('#barra-pote'), barraConta = $('#barra-conta');
const pote = { tamanho: '500', sabores: [] };
const limite = () => (pote.tamanho === '500' ? 2 : 3);
const statusPote = $('#montador-status');
function desenharPote(anuncio) {
  const lim = limite();
  if (pote.sabores.length > lim) {
    const fora = pote.sabores.slice(lim).map((id) => porId[id].nome);
    pote.sabores = pote.sabores.slice(0, lim);
    anuncio = `O pote de 500 ml leva até 2 sabores: tiramos ${fora.join(' e ')}.`;
  }
  statusPote.textContent = anuncio || '';
  lista.innerHTML = pote.sabores.map((id) => { const s = porId[id];
    return `<li style="--c:${s.bg};--d:${s.deep}">${s.nome}<button type="button" data-tirar="${id}" aria-label="Tirar ${s.nome} do pote">×</button></li>`; }).join('');
  vazio.hidden = pote.sabores.length > 0;
  conta.textContent = `(${pote.sabores.length} de ${lim})`;
  const extra = pote.sabores.some((id) => porId[id].grupo === 'especial') ? PRECO.especial : 0;
  const base = pote.tamanho === '500' ? PRECO.p500 : PRECO.p1000;
  total.textContent = real(base + extra);
  const tam = pote.tamanho === '500' ? '500 ml' : '1 litro';
  const nomes = pote.sabores.map((id) => porId[id].nome);
  ctaPote.href = nomes.length ? wa(`Quero encomendar um pote de ${tam} com: ${nomes.join(', ')}. Total ${real(base + extra)}.`) : '#sabores';
  ctaPote.textContent = nomes.length ? 'Enviar pedido no WhatsApp' : 'Escolher sabores';
  barraConta.textContent = `${pote.sabores.length} de ${lim} sabores`;
  atualizarBarra();
}
function adicionar(id) {
  if (pote.sabores.includes(id)) return { ok: true, msg: `${porId[id].nome} já está no seu pote.` };
  if (pote.sabores.length >= limite()) return { ok: false, msg: `Seu pote de ${pote.tamanho === '500' ? '500 ml' : '1 L'} já tem ${limite()} sabores. ${pote.tamanho === '500' ? 'Troque para 1 L ou tire um sabor.' : 'Tire um sabor para trocar.'}` };
  pote.sabores.push(id); desenharPote();
  return { ok: true, msg: `${porId[id].nome} entrou no pote (${pote.sabores.length} de ${limite()}).` };
}
form.addEventListener('change', (e) => { if (e.target.name === 'tamanho') { pote.tamanho = e.target.value; desenharPote(); } });
lista.addEventListener('click', (e) => {
  const b = e.target.closest('[data-tirar]'); if (!b) return;
  pote.sabores = pote.sabores.filter((x) => x !== b.dataset.tirar); desenharPote();
  (lista.querySelector('button') || ctaPote).focus();
});
let pedidoVisivel = false;
new IntersectionObserver(([e]) => { pedidoVisivel = e.isIntersecting; atualizarBarra(); }, { threshold: .15 }).observe($('#como-pedir'));
function atualizarBarra() { barra.hidden = !(pote.sabores.length && !pedidoVisivel); }
desenharPote();

/* ---------- 3. Catálogo: filtros e detalhe ---------- */
const cartoes = $$('.cartao'), contaCat = $('#catalogo-conta'), vazioCat = $('#catalogo-vazio');
const pilulas = $$('.filtros .pilula');
function filtrar(f) {
  pilulas.forEach((p) => p.setAttribute('aria-pressed', p.dataset.filtro === f));
  let n = 0;
  cartoes.forEach((c) => {
    const sim = f === 'todos' || c.dataset.grupo === f || c.dataset.selos.split(' ').includes(f);
    c.hidden = !sim; if (sim) { n++; c.setAttribute('data-visto', ''); }
  });
  const rot = { todos: '', classico: ' clássicos', fruta: ' de fruta', especial: ' especiais', vegano: ' veganos', zero: ' zero açúcar', estacao: ' da estação' }[f];
  contaCat.textContent = `${n} ${n === 1 ? 'sabor' : 'sabores'}${rot}`;
  vazioCat.hidden = n > 0;
  $$('.grade__grupo').forEach((g) => { g.hidden = !cartoes.some((c) => !c.hidden && c.dataset.grupo === g.dataset.cab); });
}
$$('[data-filtro]').forEach((p) => p.addEventListener('click', () => filtrar(p.dataset.filtro)));

const dlg = $('#detalhe'), dImg = $('#detalhe-img'), dStatus = $('#detalhe-status');
let origem = null, atual = null;
function abrirDetalhe(id, de) {
  const s = porId[id], i = SABORES.indexOf(s);
  atual = id; origem = de;
  dlg.style.setProperty('--d-bg', s.bg); dlg.style.setProperty('--d-deep', s.deep);
  dImg.src = poteSrc(s); dImg.alt = `Pote de gelato sabor ${s.nome}`;
  $('#detalhe-meta').textContent = `${String(i + 1).padStart(2, '0')} · ${GRUPOS[s.grupo]}`;
  $('#detalhe-nome').textContent = s.nome;
  $('#detalhe-nota').textContent = s.nota;
  $('#detalhe-selos').innerHTML = s.selos.map((x) => `<li class="selo">${SELOS[x]}</li>`).join('');
  $('#detalhe-ingr').textContent = s.ingredientes;
  $('#detalhe-origem').textContent = s.origem;
  $('#detalhe-preco').textContent = s.grupo === 'especial' ? `${real(preco500(s))} (com especial, o pote fica R$ 6 mais caro)` : real(preco500(s));
  $('#detalhe-wa').href = wa(`Quero encomendar um pote de 500 ml com ${s.nome}.`);
  dStatus.textContent = '';
  dlg.showModal();
  $('[data-fechar]', dlg).focus();
}
function fecharDetalhe() { if (dlg.open) dlg.close(); }
dlg.addEventListener('close', () => { origem?.focus(); });
dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-fechar]')) fecharDetalhe(); });
$('#detalhe-add').addEventListener('click', () => { const r = adicionar(atual); dStatus.textContent = r.msg; });
cartoes.forEach((c) => $('.cartao__btn', c).addEventListener('click', (e) => abrirDetalhe(c.dataset.id, e.currentTarget)));

/* ---------- Revelações por seção ---------- */
if (document.documentElement.classList.contains('mov')) {
  const io = new IntersectionObserver((entradas) => {
    entradas.filter((e) => e.isIntersecting).forEach((e, k) => {
      e.target.style.setProperty('--atraso', `${Math.min(k, 5) * 90}ms`);
      e.target.setAttribute('data-visto', ''); io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  $$('[data-reveal]').forEach((el) => io.observe(el));
}
