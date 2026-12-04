// Nuvola (DEMO) — interações. Movimento em js/motion/ (GSAP + Lenis, modo carregado).
import { SABORES, DESTAQUES, GRUPOS, SELOS, PRECO, preco500, poteSrc, potePeq, ingrSrc } from './sabores.js';
import { iniciarLenis, gsap, ScrollTrigger } from './motion/base.js';
import { aplicarTema } from './tema.js';
import { iniciarEstacao } from './estacao.js';
import { iniciarBoias } from './boias.js';
import { iniciarHero, passagem, encerrarTroca } from './motion/hero.js';
import { iniciarSecoes, aoFiltrar } from './motion/secoes.js';

window.__nuvolaOk = true;
iniciarLenis();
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
const palavra = $('.palavra__txt', hero);
let pedido = 0, exibida = DESTAQUES[0].id, poteAtivo = 'a', camadaAtiva = 'a';

const marcar = (id, attr) => botoes.forEach((b) => b.toggleAttribute(attr, b.dataset.id === id));
function marcarSelecionada(id) {
  botoes.forEach((b) => { const sim = b.dataset.id === id; b.setAttribute('aria-checked', sim); b.tabIndex = sim ? 0 : -1; });
}
// Dados da cena: cor, sabor, preço e destino do CTA mudam juntos, num único ponto da passagem.
function dados(s) {
  const i = DESTAQUES.indexOf(s);
  const novaC = camadaAtiva === 'a' ? 'b' : 'a', velhaC = camadaAtiva;
  camadas[novaC].style.background = s.bg; camadas[novaC].style.zIndex = 1; camadas[velhaC].style.zIndex = 0;
  camadas[novaC].setAttribute('data-ativa', '');
  setTimeout(() => { if (camadaAtiva === novaC) camadas[velhaC].removeAttribute('data-ativa'); }, 480);
  camadaAtiva = novaC;
  hero.style.setProperty('--bg', s.bg); hero.style.setProperty('--deep', s.deep);
  topo.style.setProperty('--deep', s.deep);
  // o pote que viaja até "Feito aqui" é sempre o do hero; o tema comum (fecho, cor do navegador) segue a última escolha
  $$('.casa__pote, .viajante').forEach((img) => (img.src = poteSrc(s)));
  document.documentElement.style.setProperty('--cena', s.bg);
  aplicarTema(s, wa);
  campo('num').forEach((e) => (e.textContent = String(i + 1).padStart(2, '0')));
  campo('grupo').forEach((e) => (e.textContent = g1[s.grupo]));
  campo('nome').forEach((e) => (e.textContent = s.nome));
  campo('nota').forEach((e) => (e.textContent = s.nota));
  campo('preco').forEach((e) => (e.textContent = real(preco500(s))));
  campo('curto').forEach((e) => (e.textContent = s.curto));
  campo('cta').forEach((e) => (e.href = wa(`Quero encomendar um pote de 500 ml com ${s.nome}.`)));
  campo('selo').forEach((e) => (e.textContent = real(preco500(s))));
  palavra.textContent = s.curto;
}
// recortes do hero: fundo, frente e dois extras pequenos (um em cada plano), todos do sabor ativo
const recortes = $$('[data-ingr]', hero);
const fonteRecorte = (s, k) => ingrSrc(k.startsWith('extra') ? s.ingr.extra[Number(k.slice(6))] : s.ingr[k]);
const trocarIngredientes = (s) => recortes.forEach((img) => { img.src = fonteRecorte(s, img.dataset.ingr); });
function aplicarCena(s, img, dir) {
  encerrarTroca(); // uma troca ainda em curso termina na hora: a última escolha vence
  const novoP = poteAtivo === 'a' ? 'b' : 'a', velhoP = potes[poteAtivo], n = potes[novoP];
  n.src = img.src; n.hidden = false;
  poteAtivo = novoP;
  passagem({ velho: velhoP, novo: n, dir,
    aoCruzar: () => {
      dados(s);
      n.alt = `Pote de gelato sabor ${s.nome}`; n.removeAttribute('aria-hidden');
      velhoP.alt = ''; velhoP.setAttribute('aria-hidden', 'true');
    },
    ingredientes: () => trocarIngredientes(s),
    aoTerminar: () => { if (velhoP !== potes[poteAtivo]) { velhoP.hidden = true; gsap.set(velhoP, { clearProps: 'transform,opacity' }); } },
  });
}
async function selecionar(id) {
  if (id === exibida && !grupo.hasAttribute('aria-busy')) return;
  const meu = ++pedido, s = porId[id];
  grupo.setAttribute('aria-busy', 'true');
  marcar(id, 'data-pendente'); marcar(null, 'data-erro'); aviso.textContent = '';
  const img = new Image(); img.src = poteSrc(s);
  let ok = true;
  try { await img.decode(); } catch { ok = false; }
  // os recortes também chegam decodificados, para trocarem junto com o pote
  await Promise.all(recortes.map((r) => { const i = new Image(); i.src = fonteRecorte(s, r.dataset.ingr); return i.decode().catch(() => {}); }));
  if (meu !== pedido) return; // chegou outra seleção no meio: a última vence
  grupo.removeAttribute('aria-busy'); marcar(null, 'data-pendente');
  if (!ok) {
    marcar(id, 'data-erro');
    aviso.textContent = `Não foi possível carregar ${s.nome}. Mostrando ${porId[exibida].nome}.`;
    return;
  }
  const dir = DESTAQUES.indexOf(s) >= DESTAQUES.indexOf(porId[exibida]) ? 1 : -1;
  exibida = id;
  marcarSelecionada(id);
  aplicarCena(s, img, dir);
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

iniciarEstacao(wa);
iniciarBoias();

iniciarHero(hero);
iniciarSecoes();

/* ---------- 2. Monte seu pote ---------- */
const form = $('#montador'), lista = $('#montador-lista'), vazio = $('#montador-vazio'), conta = $('#montador-conta');
const total = $('#montador-total'), ctaPote = $('#montador-cta'), barra = $('#barra-pote'), barraConta = $('#barra-conta'), barraSlots = $('#barra-slots');
let novo = null; // sabor que acabou de entrar (anima só ele)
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
    return `<li style="--c:${s.bg};--d:${s.deep}"${id === novo ? ' data-novo' : ''}><img src="${potePeq(s)}" width="40" height="48" alt=""><span>${s.nome}</span><button type="button" data-tirar="${id}" aria-label="Tirar ${s.nome} do pote">×</button></li>`; }).join('');
  // barra: um espaço por sabor permitido; vazio mostra a silhueta do copo
  barraSlots.innerHTML = Array.from({ length: lim }, (_, k) => { const id = pote.sabores[k];
    return id ? `<li class="barra-slot barra-slot--cheio"${id === novo ? ' data-novo' : ''}><img src="${potePeq(porId[id])}" width="40" height="48" alt=""></li>` : '<li class="barra-slot"></li>'; }).join('');
  novo = null;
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
  if (pote.sabores.length >= limite()) return { ok: false, limite: true, msg: `Seu pote de ${pote.tamanho === '500' ? '500 ml' : '1 L'} já tem ${limite()} sabores. ${pote.tamanho === '500' ? 'Troque para 1 L ou tire um sabor.' : 'Tire um sabor para trocar.'}` };
  pote.sabores.push(id); novo = id;
  const msg = `${porId[id].nome} entrou no pote (${pote.sabores.length} de ${limite()}).`;
  desenharPote(msg);
  return { ok: true, novo: true, msg };
}
form.addEventListener('change', (e) => { if (e.target.name === 'tamanho') { pote.tamanho = e.target.value; desenharPote(); } });
lista.addEventListener('click', (e) => {
  const b = e.target.closest('[data-tirar]'); if (!b) return;
  pote.sabores = pote.sabores.filter((x) => x !== b.dataset.tirar);
  desenharPote(`${porId[b.dataset.tirar].nome} saiu do pote (${pote.sabores.length} de ${limite()}).`);
  (lista.querySelector('button') || ctaPote).focus({ preventScroll: true }); // o retorno não mexe na rolagem
});
let pedidoVisivel = false;
new IntersectionObserver(([e]) => { pedidoVisivel = e.isIntersecting; atualizarBarra(); }, { threshold: .15 }).observe(form);
function atualizarBarra() { barra.hidden = !(pote.sabores.length && !pedidoVisivel); }
desenharPote();

// Aviso do "+" no catálogo: retorno na hora, sem mover a rolagem; no limite, diz o motivo e oferece a saída.
const avisoPote = $('#aviso-pote'), avisoTxt = $('#aviso-pote-txt'), avisoAcao = $('#aviso-pote-acao'), avisoSr = $('#aviso-pote-sr');
let avisoTimer = 0, avisoFn = null;
function avisar(msg, acao) {
  avisoTxt.textContent = msg; avisoSr.textContent = ''; requestAnimationFrame(() => (avisoSr.textContent = msg));
  avisoAcao.hidden = !acao; avisoFn = acao?.fn || null; if (acao) avisoAcao.textContent = acao.rotulo;
  avisoPote.classList.add('aviso-pote--on'); esconderAviso(acao ? 7000 : 3200);
}
function esconderAviso(ms) { clearTimeout(avisoTimer); avisoTimer = setTimeout(() => { if (!avisoPote.matches(':hover, :focus-within')) avisoPote.classList.remove('aviso-pote--on'); else esconderAviso(1500); }, ms); }
avisoAcao.addEventListener('click', () => { const fn = avisoFn; avisoPote.classList.remove('aviso-pote--on'); fn?.(); });
$('#aviso-pote-fechar').addEventListener('click', () => avisoPote.classList.remove('aviso-pote--on'));
function pedirPeloMais(id, botao) {
  const r = adicionar(id);
  if (r.novo) { botao.setAttribute('data-ok', ''); setTimeout(() => botao.removeAttribute('data-ok'), 1400); return avisar(r.msg); }
  if (!r.limite) return avisar(r.msg);
  if (pote.tamanho === '500') {
    return avisar(r.msg, { rotulo: `Trocar para 1 L e pôr ${porId[id].curto}`, fn: () => {
      $('input[name="tamanho"][value="1000"]', form).checked = true; pote.tamanho = '1000'; desenharPote();
      pedirPeloMais(id, botao); botao.focus({ preventScroll: true });
    } });
  }
  avisar(r.msg, { rotulo: 'Ver meu pote', fn: () => { form.scrollIntoView({ block: 'center' }); (lista.querySelector('button') || ctaPote).focus({ preventScroll: true }); } });
}
$('#grade').addEventListener('click', (e) => { const b = e.target.closest('[data-add]'); if (b) pedirPeloMais(b.dataset.add, b); });

// Desktop: o painel do pedido acompanha a coluna da direita além de "Tamanhos" e para antes da grade de cartões.
gsap.matchMedia().add('(min-width: 960px)', () => {
  const st = ScrollTrigger.create({
    trigger: form, start: 'top 96px', endTrigger: '#grade', end: () => `top ${96 + form.offsetHeight + 40}px`,
    pin: true, pinSpacing: false, invalidateOnRefresh: true,
  });
  let alto = form.offsetHeight, t = 0;
  const ro = new ResizeObserver(() => { if (Math.abs(form.offsetHeight - alto) > 4) { alto = form.offsetHeight; clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 150); } });
  ro.observe(form);
  return () => { ro.disconnect(); st.kill(); };
});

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
  aoFiltrar(cartoes.filter((c) => !c.hidden));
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

/* ---------- 6. Faixa de ingredientes: botões do deslize (celular, tablet e movimento reduzido) ---------- */
const trilho = $('#trilho');
if (trilho) {
  const setas = $$('.trilho__btn');
  const passo = () => $('.ic', trilho).getBoundingClientRect().width + 12;
  const limites = () => {
    setas[0].setAttribute('aria-disabled', trilho.scrollLeft < 4);
    setas[1].setAttribute('aria-disabled', trilho.scrollLeft + trilho.clientWidth >= trilho.scrollWidth - 4);
  };
  setas.forEach((b) => b.addEventListener('click', () => {
    if (b.getAttribute('aria-disabled') === 'true') return;
    trilho.scrollBy({ left: passo() * Number(b.dataset.dir), behavior: reduzido.matches ? 'auto' : 'smooth' });
  }));
  trilho.addEventListener('scroll', limites, { passive: true }); addEventListener('resize', limites); limites();
}

/* ---------- 7. Qual é o seu gelato de hoje? (um painel aberto por vez) ---------- */
const perfis = $$('.perfil'), listaPerfis = $('.perfis__lista');
if (perfis.length) {
  $('.perfis').classList.add('perfis--js');
  const largo = matchMedia('(min-width: 960px)'), mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const abrirPerfil = (alvo, doToque) => {
    const jaAberto = alvo.hasAttribute('data-aberto');
    if (jaAberto && (largo.matches || !doToque)) return; // no desktop sempre fica um aberto
    perfis.forEach((p) => {
      const sim = p === alvo && !jaAberto;
      p.toggleAttribute('data-aberto', sim); $('.perfil__cab button', p).setAttribute('aria-expanded', sim);
    });
    listaPerfis.style.setProperty('--cols', perfis.map((p) => (p.hasAttribute('data-aberto') ? '3fr' : '1fr')).join(' '));
  };
  perfis.forEach((p) => {
    const b = $('.perfil__cab button', p);
    b.addEventListener('click', () => abrirPerfil(p, true));
    b.addEventListener('focus', () => largo.matches && abrirPerfil(p));
    p.addEventListener('mouseenter', () => largo.matches && mouse.matches && abrirPerfil(p));
  });
  // ao alargar a tela com todos fechados, o desktop volta a ter um painel aberto
  largo.addEventListener('change', () => { if (largo.matches && !perfis.some((p) => p.hasAttribute('data-aberto'))) abrirPerfil(perfis[0]); });
}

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
