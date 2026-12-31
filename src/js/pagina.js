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

// Vídeos de los proyectos: se ponen en marcha al verlos y se paran al dejar de verlos.
const vigia = new IntersectionObserver((entradas) => entradas.forEach(({ target: v, isIntersecting }) => {
  if (document.fullscreenElement === v) return;
  if (!isIntersecting) v.pause();
  else if (!v.dataset.parado) v.play().catch(() => {});
}), { threshold: 0.25 });
document.querySelectorAll('.video').forEach((caja) => {
  const v = caja.querySelector('video'), pausa = caja.querySelector('.pausa');
  const pintar = () => { caja.classList.toggle('rodando', !v.paused); pausa.setAttribute('aria-label', v.paused ? 'Reproducir el vídeo' : 'Parar el vídeo'); };
  const ampliar = () => {
    if (document.fullscreenElement === v) return;
    if (v.requestFullscreen) v.requestFullscreen().catch(() => {}); else v.webkitEnterFullscreen?.();
    v.play().catch(() => {});
  };
  v.addEventListener('play', pintar); v.addEventListener('pause', pintar);
  v.addEventListener('click', ampliar); caja.querySelector('.ampliar').addEventListener('click', ampliar);
  v.addEventListener('fullscreenchange', () => { v.controls = document.fullscreenElement === v; });
  pausa.addEventListener('click', () => { if (v.paused) { delete v.dataset.parado; v.play(); } else { v.dataset.parado = 'si'; v.pause(); } });
  vigia.observe(v);
});
