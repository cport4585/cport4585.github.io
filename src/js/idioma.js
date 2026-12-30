// Español e inglés. El español vive en index.html y aquí solo está su traducción;
// los textos que genera JavaScript están en los dos idiomas en textos.js.
import { INGLES, DINAMICOS } from './textos.js?v=e9ac56d0a8';

const raiz = document.documentElement;
const original = new Map();
const oyentes = [];
let actual = 'es';

export const idioma = () => actual;

// texto('clave', { dato: 'x' }) devuelve el texto dinámico con sus datos puestos.
export function texto(clave, datos = {}) {
  const frase = DINAMICOS[actual][clave] ?? DINAMICOS.es[clave] ?? clave;
  return frase.replace(/\{(\w+)\}/g, (_, d) => datos[d] ?? '');
}

export const numero = (n) => n.toLocaleString(actual === 'es' ? 'es-ES' : 'en-GB', { useGrouping: 'always' });

// Registra una función que se repinta cada vez que cambia el idioma.
export function alCambiarIdioma(fn) { oyentes.push(fn); }

function cambiar(nuevo, guardar) {
  actual = nuevo;
  raiz.lang = nuevo;
  for (const el of document.querySelectorAll('[data-t]')) {
    if (!original.has(el)) original.set(el, el.innerHTML);
    el.innerHTML = nuevo === 'es' ? original.get(el) : INGLES[el.dataset.t] ?? original.get(el);
  }
  for (const [marca, atributo] of [['tAria', 'aria-label'], ['tAlt', 'alt']]) {
    for (const el of document.querySelectorAll(marca === 'tAria' ? '[data-t-aria]' : '[data-t-alt]')) {
      const nodo = el.attributes[atributo];
      if (!original.has(nodo)) original.set(nodo, nodo.value);
      nodo.value = nuevo === 'es' ? original.get(nodo) : INGLES[el.dataset[marca]] ?? original.get(nodo);
    }
  }
  document.title = texto('titulo');
  document.querySelector('meta[name=description]').content = texto('descripcion');
  // En el móvil se abre la aplicación de correo. En el ordenador muchos navegadores
  // no tienen ninguna asociada y dejan una pestaña en blanco, así que se abre Gmail.
  const correo = document.getElementById('correo'), dir = correo.textContent.trim();
  const asunto = encodeURIComponent(texto('correo.asunto'));
  const tactil = matchMedia('(pointer: coarse)').matches;
  [correo, document.getElementById('escribir-correo')].forEach((a) => {
    a.href = tactil ? `mailto:${dir}?subject=${asunto}`
      : `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(dir)}&su=${asunto}`;
    if (!tactil) { a.target = '_blank'; a.rel = 'noopener'; }
  });
  for (const b of document.querySelectorAll('[data-idioma-boton]')) {
    b.setAttribute('aria-pressed', String(b.dataset.idiomaBoton === nuevo));
  }
  if (guardar) { try { localStorage.setItem('idioma', nuevo); } catch { /* sin almacenamiento */ } }
  oyentes.forEach((fn) => fn());
}

export function iniciarIdioma() {
  for (const b of document.querySelectorAll('[data-idioma-boton]')) {
    b.addEventListener('click', () => cambiar(b.dataset.idiomaBoton, true));
  }
  cambiar(raiz.dataset.idioma === 'en' ? 'en' : 'es', false);
  raiz.classList.remove('traduciendo');
}
