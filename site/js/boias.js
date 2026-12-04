// Flutuações contínuas (hero, estação, recortes do título, ondas): só rodam com a seção na tela e a aba visível.
// Um botão de pausa único (WCAG 2.2.2) aparece só quando há algo flutuando na tela e sem movimento reduzido.
const raiz = document.documentElement;
const pausa = document.getElementById('pausa');
const reduzido = matchMedia('(prefers-reduced-motion: reduce)');
const visiveis = new Set();
let pausadoPeloUsuario = false;

function atualizar() {
  raiz.classList.toggle('boias-pausadas', pausadoPeloUsuario || document.hidden);
  if (pausa) pausa.hidden = reduzido.matches || !raiz.classList.contains('mov') || visiveis.size === 0;
}

export function iniciarBoias() {
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => {
      e.target.toggleAttribute('data-fora', !e.isIntersecting);
      if (e.isIntersecting) visiveis.add(e.target); else visiveis.delete(e.target);
    });
    atualizar();
  });
  document.querySelectorAll('[data-boia]').forEach((el) => { el.setAttribute('data-fora', ''); io.observe(el); });
  pausa?.addEventListener('click', () => {
    pausadoPeloUsuario = !pausadoPeloUsuario;
    pausa.setAttribute('aria-pressed', pausadoPeloUsuario);
    pausa.querySelector('.sr').textContent = pausadoPeloUsuario ? 'Retomar animações' : 'Pausar animações';
    atualizar();
  });
  document.addEventListener('visibilitychange', atualizar);
  reduzido.addEventListener('change', atualizar);
  atualizar();
}
