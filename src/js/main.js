import { PROYECTO_PRINCIPAL } from './configuracion.js?v=747beeee7d';
import { iniciarIdioma, alCambiarIdioma, texto } from './idioma.js?v=747beeee7d';
import { quieto, cambiarMovimiento, alCambiarMovimiento } from './movimiento.js?v=747beeee7d';
import { iniciarFondo } from './fondo.js?v=747beeee7d';
import { iniciarAgentes } from './demo-agentes.js?v=747beeee7d';
import { iniciarInstalador } from './demo-instalador.js?v=747beeee7d';
import {
  iniciarArchivos, iniciarRespuestas, iniciarFinanzas, iniciarTiendas,
  iniciarAnuncios, iniciarBuscador, iniciarVigia, iniciarPortatil,
} from './demos.js?v=747beeee7d';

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

const copiar = document.getElementById('copiar-correo');
copiar.addEventListener('click', async () => {
  let clave = 'copiado';
  try { await navigator.clipboard.writeText('aitorp2009@gmail.com'); } catch { clave = 'copiar.no'; }
  document.getElementById('copiar-aviso').textContent = texto(clave);
  if (clave !== 'copiado') { getSelection().selectAllChildren(document.getElementById('correo')); return; }
  const antes = copiar.textContent;
  copiar.textContent = texto(clave);
  setTimeout(() => { if (copiar.textContent === texto('copiado')) copiar.textContent = antes; }, 1800);
});

iniciarIdioma();
