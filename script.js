// Tudo aqui é enfeite: sem JS a página aparece inteira e os links funcionam.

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

// === ENTRADA AO ROLAR (reveal, clip-path da foto e sublinhado) ===
const targets = document.querySelectorAll('.reveal, .clip-reveal');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target); // roda 1x só
      }
    });
  }, { threshold: 0.15 });
  targets.forEach(el => observer.observe(el));
} else {
  targets.forEach(el => el.classList.add('active'));
}

// === LIQUID CURSOR REVEAL: o mouse "lava" a foto e mostra a versão terminal por baixo ===
const ring = document.getElementById('fotoLiquida');
const alt = ring && ring.querySelector('.profile-alt');
const temMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (alt && temMouse && !calmo) {
  const N = 10;                      // bolinhas do rastro (o "líquido")
  const pts = Array.from({ length: N }, () => ({ x: 0, y: 0 }));
  const alvo = { x: 0, y: 0 };
  let raio = 0, ativo = false, rodando = false;

  function quadro() {
    pts[0].x += (alvo.x - pts[0].x) * 0.35;
    pts[0].y += (alvo.y - pts[0].y) * 0.35;
    for (let i = 1; i < N; i++) {
      pts[i].x += (pts[i - 1].x - pts[i].x) * 0.32;
      pts[i].y += (pts[i - 1].y - pts[i].y) * 0.32;
    }
    raio += ((ativo ? 80 : 0) - raio) * 0.12;
    const m = pts.map((p, i) => {
      const r = Math.max(0, raio * (1 - i * 0.075));
      return `radial-gradient(circle at ${p.x}px ${p.y}px, #000 ${r * 0.6}px, transparent ${r}px)`;
    }).join(',');
    alt.style.webkitMaskImage = m;
    alt.style.maskImage = m;
    if (ativo || raio > 0.5) requestAnimationFrame(quadro);
    else { rodando = false; alt.style.webkitMaskImage = alt.style.maskImage = ''; }
  }

  function mover(e) {
    const b = alt.getBoundingClientRect();
    alvo.x = e.clientX - b.left;
    alvo.y = e.clientY - b.top;
  }

  ring.addEventListener('pointerenter', (e) => {
    mover(e);
    pts.forEach(p => { p.x = alvo.x; p.y = alvo.y; });
    ativo = true;
    if (!rodando) { rodando = true; requestAnimationFrame(quadro); }
  });
  ring.addEventListener('pointermove', mover);
  ring.addEventListener('pointerleave', () => { ativo = false; });
}
