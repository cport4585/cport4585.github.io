import { iniciarFondo } from './fondo.js';
import { quieto, cambiarMovimiento, alCambiarMovimiento } from './movimiento.js';

try { iniciarFondo(); } catch (error) { console.error(error); }

// Botón para parar la animación.
const boton = document.getElementById('mover');
const rotular = () => {
  boton.setAttribute('aria-label', quieto() ? boton.dataset.activar : boton.dataset.parar);
  boton.classList.toggle('activar', quieto());
};
boton.addEventListener('click', cambiarMovimiento);
alCambiarMovimiento(rotular);
rotular();

// La cabecera coge fondo al dejar atrás la portada.
const cabecera = document.querySelector('.cabecera');
new IntersectionObserver(([e]) => cabecera.classList.toggle('suelta', !e.isIntersecting), { rootMargin: '-72px 0px 0px' })
  .observe(document.querySelector('h1'));

// En pantallas anchas la foto se queda fija y cambia según el paso que lees.
const pasos = [...document.querySelectorAll('.paso')], fotos = [...document.querySelectorAll('.escenario img')];
const activar = (i) => {
  pasos.forEach((p, n) => p.classList.toggle('activo', n === i));
  fotos.forEach((f, n) => f.classList.toggle('activa', n === i));
};
const vista = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) activar(pasos.indexOf(e.target)); }), { rootMargin: '-50% 0px -49%' });
pasos.forEach((p) => vista.observe(p));
activar(0);
