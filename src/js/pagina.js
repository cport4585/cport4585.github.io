// Claro u oscuro. Se recuerda para la próxima visita.
const raiz = document.documentElement;
document.getElementById('tema').addEventListener('click', () => {
  raiz.dataset.tema = raiz.dataset.tema === 'oscuro' ? 'claro' : 'oscuro';
  try { localStorage.setItem('tema', raiz.dataset.tema); } catch (e) { /* sin almacenamiento */ }
});

// Fotos del N22 a pantalla completa.
const visor = document.getElementById('visor'), tira = visor.querySelector('.tira');
const mover = (n) => tira.scrollBy({ left: n * tira.clientWidth, behavior: 'smooth' });
document.getElementById('abrir').addEventListener('click', () => { visor.showModal(); tira.scrollLeft = 0; tira.focus({ focusVisible: false }); });
visor.querySelector('.cer').addEventListener('click', () => visor.close());
visor.querySelector('.ant').addEventListener('click', () => mover(-1));
visor.querySelector('.sig').addEventListener('click', () => mover(1));
visor.addEventListener('keydown', (e) => {
  const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (n) { e.preventDefault(); mover(n); }
});
