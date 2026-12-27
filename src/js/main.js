import { PROYECTO_PRINCIPAL } from './configuracion.js';
import { iniciarIdioma, alCambiarIdioma, texto } from './idioma.js';
import { iniciarFondo } from './fondo.js';
import { iniciarAgentes } from './demo-agentes.js';
import { iniciarInstalador } from './demo-instalador.js';
import {
  iniciarArchivos, iniciarRespuestas, iniciarFinanzas, iniciarTiendas,
  iniciarAnuncios, iniciarBuscador, iniciarVigia, iniciarPortatil,
} from './demos.js';

const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Si una demostración falla, el resto de la página sigue funcionando.
const probar = (fn) => { try { fn(quieto); } catch (error) { console.error(error); } };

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
