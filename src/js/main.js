import { PROYECTO_PRINCIPAL } from './configuracion.js?v=1db008b4f1';
import { iniciarIdioma, alCambiarIdioma, texto } from './idioma.js?v=1db008b4f1';
import { quieto, cambiarMovimiento, alCambiarMovimiento } from './movimiento.js?v=1db008b4f1';
import { iniciarFondo } from './fondo.js?v=1db008b4f1';
import { iniciarAgentes } from './demo-agentes.js?v=1db008b4f1';
import { iniciarInstalador } from './demo-instalador.js?v=1db008b4f1';
import {
  iniciarArchivos, iniciarRespuestas, iniciarFinanzas, iniciarTiendas,
  iniciarAnuncios, iniciarBuscador, iniciarVigia, iniciarPortatil,
} from './demos.js?v=1db008b4f1';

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

// La cabecera coge fondo al bajar y subraya la parte de la página en la que estás.
const cabecera = document.querySelector('.cabecera');
new IntersectionObserver(([e]) => cabecera.classList.toggle('suelta', !e.isIntersecting), { rootMargin: '-70px 0px 0px' })
  .observe(document.querySelector('h1'));
const PARTES = { principal: 'principal', metodo: 'metodo', instalador: 'principal', mas: 'principal', n22: 'principal', herramientas: 'herramientas', contacto: 'contacto', inicio: '' };
const enVista = new IntersectionObserver((entradas) => entradas.filter((e) => e.isIntersecting).forEach((e) => {
  cabecera.querySelectorAll('nav a').forEach((a) => {
    if (a.hash === '#' + PARTES[e.target.id]) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
}), { rootMargin: '-45% 0px -54%' });
Object.keys(PARTES).forEach((id) => enVista.observe(document.getElementById(id)));

const copiar = document.getElementById('copiar-correo');
copiar.addEventListener('click', async () => {
  let clave = 'copiado';
  try { await navigator.clipboard.writeText(document.getElementById('correo').textContent.trim()); } catch { clave = 'copiar.no'; }
  document.getElementById('copiar-aviso').textContent = texto(clave);
  if (clave !== 'copiado') { getSelection().selectAllChildren(document.getElementById('correo')); return; }
  const antes = copiar.textContent;
  copiar.textContent = texto(clave);
  setTimeout(() => { if (copiar.textContent === texto('copiado')) copiar.textContent = antes; }, 1800);
});

iniciarIdioma();
