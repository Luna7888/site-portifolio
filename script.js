// Tudo aqui é enfeite: sem JS a página aparece inteira e os links funcionam.
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const temMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

// === MENU DO CELULAR ===
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

function setNav(open) {
  navLinks.classList.toggle('open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}

navToggle.addEventListener('click', () => setNav(!navLinks.classList.contains('open')));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setNav(false)));

// === ENTRADA AO ROLAR (reveal, fotos que abrem, sublinhados, números) ===
const alvos = document.querySelectorAll('.reveal, .clip-reveal, .scan-reveal, .underline-draw');

function contar(el) {
  const fim = Number(el.dataset.count), suf = el.dataset.suffix || '';
  if (calmo) { el.textContent = fim + suf; return; }
  const t0 = performance.now(), dur = 1200;
  (function passo(t) {
    const p = Math.min(1, (t - t0) / dur);
    el.textContent = Math.round(fim * (1 - Math.pow(1 - p, 3))) + suf;
    if (p < 1) requestAnimationFrame(passo);
  })(t0);
}

if ('IntersectionObserver' in window) {
  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('active');
      e.target.querySelectorAll('[data-count]').forEach(contar);
      obs.unobserve(e.target);                // roda 1x só
    });
  }, { threshold: 0.15 });
  alvos.forEach(el => obs.observe(el));
} else {
  alvos.forEach(el => el.classList.add('active'));
}

// === CARGO SE DIGITANDO ===
const typed = document.getElementById('typed');

if (typed && !calmo) {
  const frases = typed.dataset.frases.split('|');
  let f = 0, i = frases[0].length, apagando = true;
  setTimeout(function tick() {
    const frase = frases[f];
    if (apagando) {
      i--;
      typed.textContent = frase.slice(0, i);
      if (i === 0) { apagando = false; f = (f + 1) % frases.length; }
      setTimeout(tick, 35);
    } else {
      i++;
      typed.textContent = frases[f].slice(0, i);
      if (i === frases[f].length) { apagando = true; setTimeout(tick, 2200); }
      else setTimeout(tick, 65);
    }
  }, 2600);
}

// === CARTÃO 3D: a foto do topo inclina seguindo o mouse e o brilho acompanha ===
const card = document.getElementById('fotoCard');

if (card && temMouse && !calmo) {
  card.addEventListener('pointermove', (e) => {
    const b = card.getBoundingClientRect();
    const px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
    card.style.setProperty('--ry', ((px - 0.5) * 14).toFixed(2) + 'deg');
    card.style.setProperty('--rx', ((0.5 - py) * 14).toFixed(2) + 'deg');
    card.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
    card.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
  });
  card.addEventListener('pointerleave', () => {
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  });
}

// === FILTRO DOS TRABALHOS ===
const filtros = document.getElementById('filters');
const tiles = document.querySelectorAll('.work-tile');

if (filtros) {
  filtros.hidden = false;
  filtros.addEventListener('click', (e) => {
    const b = e.target.closest('.filter');
    if (!b) return;
    filtros.querySelectorAll('.filter').forEach(x => {
      const on = x === b;
      x.classList.toggle('is-on', on);
      x.setAttribute('aria-pressed', String(on));
    });
    const cat = b.dataset.filtro;
    tiles.forEach(t => {
      const mostra = cat === 'tudo' || t.dataset.cat === cat;
      t.classList.toggle('is-out', !mostra);
      t.classList.remove('is-in');
      if (mostra && !calmo) { void t.offsetWidth; t.classList.add('is-in'); }
    });
  });
}

// === CARDS INCLINAM NO MOUSE (3D leve) ===
if (temMouse && !calmo) {
  tiles.forEach(t => {
    t.addEventListener('pointermove', (e) => {
      const b = t.getBoundingClientRect();
      const px = (e.clientX - b.left) / b.width - 0.5;
      const py = (e.clientY - b.top) / b.height - 0.5;
      t.style.setProperty('--ry', (px * 8).toFixed(2) + 'deg');
      t.style.setProperty('--rx', (-py * 8).toFixed(2) + 'deg');
    });
    t.addEventListener('pointerleave', () => { t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); });
  });
}

// === FAIXA DA STACK: duplica os itens pra rolar sem emenda ===
if (!calmo) {
  document.querySelectorAll('.marquee-track').forEach(tr => {
    const originais = [...tr.children];
    const copiar = () => originais.forEach(c => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); tr.appendChild(k); });
    // repete até a metade da faixa cobrir a tela inteira, depois duplica tudo (a animação anda 50%)
    let voltas = 1;
    while (tr.scrollWidth < innerWidth + 200 && voltas < 8) { copiar(); voltas++; }
    const metade = [...tr.children];
    metade.forEach(c => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); tr.appendChild(k); });
  });
}

// === LINHA DA TRAJETÓRIA se desenha conforme rola ===
const tl = document.getElementById('timeline');

if (tl && !calmo) {
  tl.style.setProperty('--tl', 0);
  let pedido = false;
  const medir = () => {
    pedido = false;
    const b = tl.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.75 - b.top) / b.height));
    tl.style.setProperty('--tl', p.toFixed(3));
  };
  addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(medir); } }, { passive: true });
  medir();
}
