import { PROYECTO_PRINCIPAL } from './configuracion.js?v=5388d9d623';
import { iniciarIdioma, alCambiarIdioma, texto } from './idioma.js?v=5388d9d623';
import { quieto, cambiarMovimiento, alCambiarMovimiento } from './movimiento.js?v=5388d9d623';
import { iniciarFondo } from './fondo.js?v=5388d9d623';
import { iniciarAgentes } from './demo-agentes.js?v=5388d9d623';
import { iniciarInstalador } from './demo-instalador.js?v=5388d9d623';
import {
  iniciarArchivos, iniciarRespuestas, iniciarFinanzas, iniciarTiendas,
  iniciarAnuncios, iniciarBuscador, iniciarVigia, iniciarPortatil,
} from './demos.js?v=5388d9d623';

// Si una demostración falla, el resto de la página sigue funcionando.
const probar = (fn) => { try { fn(); } catch (error) { console.error(error); } };

[
  iniciarFondo, iniciarArchivos, iniciarAgentes, iniciarRespuestas, iniciarInstalador, iniciarFinanzas,
  iniciarTiendas, iniciarAnuncios, iniciarBuscador, iniciarVigia, iniciarPortatil,
].forEach(probar);

// Nombre y enlace del proyecto principal: se cambian en configuracion.js.
alCambiarIdioma(() => {
  const { nombre, enlace } = PROYECTO_PRINCIPAL;
  if (nombre) {
    const titulo = document.getElementById('principal-titulo');
    document.getElementById('principal-antetitulo').textContent = titulo.textContent;
    titulo.textContent = nombre;
  }
  if (enlace) {
    const boton = document.getElementById('principal-enlace');
    boton.href = enlace;
    boton.hidden = false;
  }
});

// Botón para activar o parar las animaciones.
const botonMovimiento = document.getElementById('boton-movimiento');
const rotularMovimiento = () => {
  const rotulo = texto(quieto() ? 'mov.activar' : 'mov.parar');
  botonMovimiento.setAttribute('aria-label', rotulo);
  botonMovimiento.title = rotulo;
  botonMovimiento.classList.toggle('activar', quieto());
};
botonMovimiento.addEventListener('click', cambiarMovimiento);
alCambiarMovimiento(rotularMovimiento);
alCambiarIdioma(rotularMovimiento);

// Los bloques que quedan más abajo entran con suavidad al llegar a ellos.
if (!quieto()) {
  const entrada = new IntersectionObserver((vistos) => {
    for (const { target, isIntersecting } of vistos) {
      if (!isIntersecting) continue;
      target.classList.add('visto');
      target.classList.remove('por-ver');
      entrada.unobserve(target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  for (const el of document.querySelectorAll('.columna > *, .mesa, .principal-resumen, .principal-partes > div, .instalador, .contacto h2, .contacto-cuerpo > *')) {
    if (el.getBoundingClientRect().top < innerHeight) continue;
    el.classList.add('por-ver');
    entrada.observe(el);
  }
}

const copiar = document.getElementById('copiar-correo');
copiar.addEventListener('click', async () => {
  let clave = 'copiado';
  try { await navigator.clipboard.writeText('ireportales@gmail.com'); } catch { clave = 'copiar.no'; }
  document.getElementById('copiar-aviso').textContent = texto(clave);
  if (clave !== 'copiado') { getSelection().selectAllChildren(document.getElementById('correo')); return; }
  const antes = copiar.textContent;
  copiar.textContent = texto(clave);
  setTimeout(() => { if (copiar.textContent === texto('copiado')) copiar.textContent = antes; }, 1800);
});

iniciarIdioma();
