// Claro u oscuro. Se recuerda para la próxima visita.
const raiz = document.documentElement;
document.getElementById('tema').addEventListener('click', () => {
  raiz.dataset.tema = raiz.dataset.tema === 'oscuro' ? 'claro' : 'oscuro';
  try { localStorage.setItem('tema', raiz.dataset.tema); } catch (e) { /* sin almacenamiento */ }
});

// Fotos a pantalla completa. Cada botón «Ver las fotos» abre su visor.
document.querySelectorAll('.visor').forEach((visor) => {
  const tira = visor.querySelector('.tira'), mover = (n) => tira.scrollBy({ left: n * tira.clientWidth, behavior: 'smooth' });
  document.querySelector(`[data-visor=${visor.id}]`).addEventListener('click', () => { visor.showModal(); tira.scrollLeft = 0; tira.focus({ focusVisible: false }); });
  visor.querySelector('.cer').addEventListener('click', () => visor.close());
  visor.querySelector('.ant').addEventListener('click', () => mover(-1));
  visor.querySelector('.sig').addEventListener('click', () => mover(1));
  visor.addEventListener('keydown', (e) => {
    const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (n) { e.preventDefault(); mover(n); }
  });
});

// Vídeos de los proyectos: se ponen en marcha al verlos y se paran al dejar de verlos.
const vigia = new IntersectionObserver((entradas) => entradas.forEach(({ target: v, isIntersecting }) => {
  if (document.fullscreenElement === v) return;
  if (!isIntersecting) v.pause();
  else if (!v.dataset.parado && !v.closest('.primero')) v.play().catch(() => {});
}), { threshold: 0.1 });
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

// N22: primero la foto con Windows y, a los tres segundos de verla, el vídeo con Arch Linux. El interruptor cambia entre los dos.
const n22 = document.getElementById('n22'), arch = n22.querySelector('video'), [bWindows, bArch] = n22.querySelectorAll('.interruptor button');
let turno;
const poner = (windows) => {
  clearTimeout(turno); mirar.disconnect();
  n22.classList.toggle('primero', windows);
  bWindows.setAttribute('aria-pressed', windows); bArch.setAttribute('aria-pressed', !windows);
  delete arch.dataset.parado;
  if (windows) arch.pause(); else { arch.currentTime = 0; arch.play().catch(() => {}); }
};
const mirar = new IntersectionObserver(([e]) => {
  clearTimeout(turno);
  if (e.isIntersecting) { arch.preload = 'auto'; turno = setTimeout(poner, 3000, false); }
}, { threshold: 0.6 });
mirar.observe(n22.querySelector('.cambia'));
bWindows.addEventListener('click', () => poner(true)); bArch.addEventListener('click', () => poner(false));

// Monitor: el interruptor cambia entre la foto desmontado y montado.
const monitor = document.querySelector('#monitor > div'), estados = [...monitor.querySelectorAll('.interruptor button')];
estados.forEach((b, i) => b.addEventListener('click', () => {
  monitor.classList.toggle('primero', !i); estados.forEach((x) => x.setAttribute('aria-pressed', x === b));
}));
