// Protótipo de direções — dados e desenho compartilhados (DEMO Nuvola)
export const SABORES = {
  pistache:      { nome: 'Pistache siciliano', curto: 'Pistache', nota: 'Pasta pura de pistache tostado, um toque de flor de sal.', bg: '#E4EDD9', scoop: '#B7CE97', bits: '#7E9A5A', deep: '#33402A', preco: 48, tags: ['cremoso', 'especial'] },
  morango:       { nome: 'Morango & manjericão', curto: 'Morango', nota: 'Morango maduro com manjericão da horta. Fresco e vivo.', bg: '#F9E1E3', scoop: '#F1AAB4', bits: '#C9586B', deep: '#62283A', preco: 42, tags: ['fruta', 'vegano'] },
  maracuja:      { nome: 'Maracujá azedinho', curto: 'Maracujá', nota: 'Sorbet de polpa inteira, com sementes crocantes.', bg: '#FBF0CD', scoop: '#F3D37C', bits: '#4A3A14', deep: '#56430F', preco: 42, tags: ['fruta', 'vegano'] },
  mirtilo:       { nome: 'Mirtilo & iogurte', curto: 'Mirtilo', nota: 'Iogurte cremoso com calda de mirtilo em veios.', bg: '#E7E4F5', scoop: '#C4BCE6', bits: '#5B4C9E', deep: '#352E62', preco: 42, tags: ['cremoso', 'fruta'] },
  'doce-de-leite': { nome: 'Doce de leite & flor de sal', curto: 'Doce de leite', nota: 'Doce de leite de tacho, cozido devagar por 6 horas.', bg: '#F6E8D9', scoop: '#E4BF94', bits: '#A8743F', deep: '#55371C', preco: 42, tags: ['cremoso'] },
  cacau:         { nome: 'Cacau 70%', curto: 'Cacau', nota: 'Chocolate amargo de origem, intenso e sedoso.', bg: '#ECE1DA', scoop: '#94705E', bits: '#4B2E22', deep: '#3A2419', preco: 42, tags: ['cremoso', 'vegano'] },
};
export const ORDEM = Object.keys(SABORES);

// Pote de gelato em SVG: mesma geometria, luz e escala para todos os sabores (R1).
export function pote(id, { titulo = true } = {}) {
  const s = SABORES[id];
  return `<svg viewBox="0 0 400 480" role="img" aria-label="Pote de gelato sabor ${s.nome}" style="--scoop:${s.scoop};--bits:${s.bits}">
  ${titulo ? `<title>Pote de ${s.nome}</title>` : ''}
  <defs>
    <linearGradient id="cup-${id}" x1="0" x2="1"><stop offset="0" stop-color="#F3ECE0"/><stop offset=".45" stop-color="#FFFDF8"/><stop offset="1" stop-color="#E7DDCD"/></linearGradient>
    <radialGradient id="hl-${id}" cx=".35" cy=".25" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse cx="200" cy="452" rx="118" ry="13" fill="#000" opacity=".09"/>
  <path d="M112 262 L288 262 L268 432 Q266 446 252 446 L148 446 Q134 446 132 432 Z" fill="url(#cup-${id})"/>
  <rect x="122" y="318" width="156" height="58" rx="4" fill="var(--scoop)" opacity=".28"/>
  <text x="200" y="353" text-anchor="middle" font-family="Georgia, serif" font-size="22" letter-spacing="5" fill="#3a2f26" opacity=".72">nuvola</text>
  <path d="M96 262 C92 196 132 150 168 146 C176 120 214 112 236 132 C270 128 306 168 304 226 C304 240 302 252 300 262 Z" style="fill:var(--scoop)"/>
  <path d="M120 224 C150 206 176 216 196 204 C222 190 252 200 282 188" fill="none" stroke="#000" stroke-opacity=".08" stroke-width="7" stroke-linecap="round"/>
  <path d="M112 248 C146 232 182 242 214 230 C244 220 268 228 296 220" fill="none" stroke="#000" stroke-opacity=".07" stroke-width="7" stroke-linecap="round"/>
  <path d="M96 262 C92 196 132 150 168 146 C176 120 214 112 236 132 C270 128 306 168 304 226 C304 240 302 252 300 262 Z" fill="url(#hl-${id})"/>
  <g fill="var(--bits)" opacity=".8"><ellipse cx="158" cy="196" rx="5" ry="3.4"/><ellipse cx="226" cy="168" rx="4" ry="3"/><ellipse cx="262" cy="214" rx="5" ry="3.2"/><ellipse cx="190" cy="236" rx="4" ry="2.8"/><ellipse cx="136" cy="230" rx="3.4" ry="2.4"/></g>
  <path d="M218 262 C218 276 222 290 230 290 C238 290 240 276 240 262 Z" style="fill:var(--scoop)"/>
  <rect x="104" y="254" width="192" height="16" rx="8" fill="#FFFDF8" stroke="#E6DCCB"/>
  <g transform="rotate(-24 276 132)"><rect x="262" y="58" width="22" height="120" rx="11" fill="#EBCB94"/><path d="M262 82h22M262 106h22M262 130h22M262 154h22" stroke="#C99D5E" stroke-width="3"/></g>
</svg>`;
}

// Troca de cena mínima para o protótipo (a versão de produção segue a R1 completa).
export function seletor({ raiz, aoTrocar }) {
  const botoes = [...raiz.querySelectorAll('[role="radio"]')];
  const escolher = (b, foco) => {
    botoes.forEach((x) => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; });
    if (foco) b.focus();
    aoTrocar(b.dataset.id);
  };
  botoes.forEach((b, i) => {
    b.addEventListener('click', () => escolher(b));
    b.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return; e.preventDefault();
      escolher(botoes[(i + d + botoes.length) % botoes.length], true);
    });
  });
}
export const wa = (s) => `https://wa.me/5511900000000?text=${encodeURIComponent(`Olá, Nuvola! Quero encomendar um pote de 500 ml com ${s.nome}. (pedido feito pelo site — demo)`)}`;
