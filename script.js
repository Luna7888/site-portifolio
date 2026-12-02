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
