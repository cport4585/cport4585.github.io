// Español e inglés. El español vive en index.html y aquí solo está su traducción;
// los textos que genera JavaScript están en los dos idiomas en textos.js.
import { INGLES, DINAMICOS } from './textos.js?v=caabf8144d';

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
  for (const el of document.querySelectorAll('[data-t-aria]')) {
    if (!original.has(el.attributes['aria-label'])) original.set(el.attributes['aria-label'], el.getAttribute('aria-label'));
    const es = original.get(el.attributes['aria-label']);
    el.setAttribute('aria-label', nuevo === 'es' ? es : INGLES[el.dataset.tAria] ?? es);
  }
  document.title = texto('titulo');
  document.querySelector('meta[name=description]').content = texto('descripcion');
  document.getElementById('correo').href =
    `mailto:ireportales@gmail.com?subject=${encodeURIComponent(texto('correo.asunto'))}`;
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
