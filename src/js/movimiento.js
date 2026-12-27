// Si la página se anima o se queda quieta. Por defecto manda el ajuste del
// sistema («reducir movimiento»); el botón de la portada lo cambia y se recuerda.
// La clase .quieto se pone en el <head> de index.html, antes de pintar.
const raiz = document.documentElement;
const oyentes = [];

export const quieto = () => raiz.classList.contains('quieto');
export function alCambiarMovimiento(fn) { oyentes.push(fn); }

export function cambiarMovimiento() {
  const parada = raiz.classList.toggle('quieto');
  try { localStorage.setItem('movimiento', parada ? 'no' : 'si'); } catch { /* sin almacenamiento */ }
  oyentes.forEach((fn) => fn());
}
