// La página se anima siempre. El botón fijo de la esquina la para, y la
// elección se recuerda.
// La clase .quieto se pone en el <head> de index.html, antes de pintar.
const raiz = document.documentElement;
const oyentes = [];

export const quieto = () => raiz.classList.contains('quieto');
export function alCambiarMovimiento(fn) { oyentes.push(fn); }

export function cambiarMovimiento() {
  const parada = raiz.classList.toggle('quieto');
  try { localStorage.setItem('animacion', parada ? 'no' : 'si'); } catch { /* sin almacenamiento */ }
  oyentes.forEach((fn) => fn());
}
