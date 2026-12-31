// Figuras que forman las partículas del fondo. Cada partícula son 4 números.
// En las figuras quietas: x, y, z y tono. En las que se mueven solas (órbita,
// carriles y terreno), el shader de fondo.js interpreta los tres primeros.
//
// Tono: 0 apagado, 1 color de la sección, 2 su tono claro, 3 el de contraste.
// En la órbita, los carriles y el terreno el color es el de cada agente.
// El objeto cabe más o menos en una esfera de radio 1.

function azar(semilla) {
  let s = semilla;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}
const TAU = Math.PI * 2;
const elegir = (r, lista) => lista[Math.floor(r() * lista.length)];

// Puntos repartidos por el dibujo de un texto o un trazo.
function muestrear(pintar, ancho = 520, alto = 260) {
  const c = document.createElement('canvas');
  c.width = ancho; c.height = alto;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = g.strokeStyle = '#fff';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  pintar(g, ancho, alto);
  const px = g.getImageData(0, 0, ancho, alto).data;
  const lleno = (x, y) => x >= 0 && y >= 0 && x < ancho && y < alto && px[(y * ancho + x) * 4 + 3] > 120;
  const dentro = [], borde = [];
  for (let y = 0; y < alto; y += 1) for (let x = 0; x < ancho; x += 1) {
    if (!lleno(x, y)) continue;
    const p = [(x - ancho / 2) / (ancho / 2), -(y - alto / 2) / (ancho / 2)];
    dentro.push(p);
    if (!lleno(x - 2, y) || !lleno(x + 2, y) || !lleno(x, y - 2) || !lleno(x, y + 2)) borde.push(p);
  }
  return { dentro, borde };
}

// Texto con cuerpo: el contorno se extruye y brilla más que las caras.
function volumen({ dentro, borde }, r, fondo = 0.13, escala = 1.25) {
  if (r() < 0.52) {
    const [x, y] = elegir(r, borde);
    return [x * escala, y * escala, (r() * 2 - 1) * fondo, r() < 0.4 ? 1.8 : 1.05];
  }
  const [x, y] = elegir(r, dentro);
  return [x * escala + (r() - 0.5) * 0.006, y * escala, r() < 0.7 ? fondo : -fondo, 0.55 + r() * 0.5];
}

const aristaCaja = (r, [w, h, d]) => {
  const s = () => (r() < 0.5 ? -1 : 1), u = r() * 2 - 1;
  return elegir(r, [[u * w, s() * h, s() * d], [s() * w, u * h, s() * d], [s() * w, s() * h, u * d]]);
};

export const FIGURAS = {
  // Un disco duro abierto: tres platos con sus pistas, el eje y el brazo que lee.
  disco: {
    tipo: 0,
    punto(r) {
      const s = r(), a = r() * TAU, plato = (Math.floor(r() * 3) - 1) * 0.2;
      if (s < 0.5) { // pistas, con los datos agrupados en sectores
        const pista = Math.floor(r() * 15), q = 0.34 + pista * 0.041, sector = Math.floor((a / TAU) * 26);
        const dato = Math.abs(Math.sin(pista * 12.9 + sector * 78.2) * 43758.5) % 1;
        return [Math.cos(a) * q, plato, Math.sin(a) * q, dato < 0.06 ? 3 : dato < 0.42 ? 1.25 : 0.5];
      }
      if (s < 0.72) { const q = r() < 0.82 ? 1 : 0.28; return [Math.cos(a) * q, plato + (r() - 0.5) * 0.025, Math.sin(a) * q, 1.75]; }
      if (s < 0.8) { const q = 0.2; return [Math.cos(a) * q, r() * 0.62 - 0.27, Math.sin(a) * q, 1.2]; }
      if (s < 0.86) { const q = Math.sqrt(r()) * 0.2; return [Math.cos(a) * q, 0.35, Math.sin(a) * q, 1.5]; }
      if (s < 0.91) { const q = 0.17; return [1.12 + Math.cos(a) * q, r() * 0.62 - 0.27, 0.78 + Math.sin(a) * q, 1.6]; }
      // El brazo se estrecha desde el pivote hasta la cabeza lectora.
      const l = r(), ancho = 0.13 * (1 - l) + 0.025, lado = r() < 0.6 ? (r() < 0.5 ? -1 : 1) : r() * 2 - 1;
      return [1.12 - l * 0.66 + lado * ancho * 0.72, 0.3, 0.78 - l * 0.62 - lado * ancho * 0.7, l > 0.93 ? 3 : 1.95];
    },
  },
  // La ventana de un navegador con una página dentro.
  ventana: {
    tipo: 0,
    datos: () => muestrear((g, w, h) => {
      g.lineWidth = 9;
      g.strokeRect(20, 14, w - 40, h - 28);
      g.fillRect(20, 58, w - 40, 9);
      [46, 72, 98].forEach((x) => { g.beginPath(); g.arc(x, 37, 8, 0, TAU); g.fill(); });
      g.fillRect(48, 92, 190, 30); g.fillRect(48, 138, 150, 11); g.fillRect(48, 160, 170, 11); g.fillRect(48, 194, 84, 26);
      g.fillRect(278, 92, w - 326, 128);
      [0, 1, 2].forEach((i) => g.fillRect(48 + i * 146, 250, 132, 60));
    }, 520, 344),
    punto: (r, d) => volumen(d, r, 0.09, 1.2),
  },
  gigas: {
    tipo: 0,
    datos: () => muestrear((g, w, h) => {
      g.font = `900 ${h * 0.74}px Archivo, Arial, sans-serif`; g.fillText('30', w / 2, h * 0.34);
      g.font = `900 ${h * 0.4}px Archivo, Arial, sans-serif`; g.fillText('GB', w / 2, h * 0.84);
    }, 420, 380),
    punto: (r, d) => volumen(d, r, 0.16, 1.15),
  },
  terminal: {
    tipo: 0,
    datos: () => muestrear((g, w, h) => {
      g.lineWidth = h * 0.13; g.lineJoin = 'miter';
      g.beginPath(); g.moveTo(w * 0.2, h * 0.2); g.lineTo(w * 0.45, h * 0.5); g.lineTo(w * 0.2, h * 0.8); g.stroke();
      g.fillRect(w * 0.52, h * 0.72, w * 0.3, h * 0.13);
    }, 440, 320),
    punto: (r, d) => volumen(d, r, 0.15, 1.35),
  },
  // Un mar de luz hasta el horizonte.
  terreno: {
    tipo: 4,
    punto(r) {
      const c = Math.floor(r() * 150) / 149;
      return [(c - 0.5) * 8.5, r(), r(), r() < 0.1 ? 1.6 : 1];
    },
  },
};

export function generar(nombre, n) {
  const f = FIGURAS[nombre], r = azar(nombre.length * 977 + 13), d = f.datos?.();
  const v = new Float32Array(n * 4);
  for (let i = 0; i < n; i += 1) v.set(f.punto(r, d), i * 4);
  return v;
}
