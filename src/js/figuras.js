// Figuras que forman las partículas del fondo. Cada partícula son 4 números.
// En las figuras quietas: x, y, z y tono. En las que se mueven solas (órbita,
// carriles, barras y terreno), el shader de fondo.js interpreta los tres primeros.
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
  // Un núcleo (el planificador) y 8 agentes en órbita, cada uno con su estela.
  orbita: {
    tipo: 1,
    punto(r) {
      if (r() < 0.24) return [r() * TAU, r() * 2 - 1, -2, r() < 0.16 ? 2 : 0.9 + r() * 0.5];
      const anillo = Math.floor(r() * 8);
      const cola = Math.min(1, -Math.log(1 - r() * 0.985) * 0.24);
      const cabeza = cola < 0.035;
      return [-cola * TAU + anillo * 1.9, anillo, r() * 2 - 1, cabeza ? 1.7 : 1.25 * (1 - cola) + 0.12];
    },
  },
  // 8 carriles de trabajo que cruzan la pantalla.
  carriles: {
    tipo: 2,
    punto(r) {
      const carril = Math.floor(r() * 8);
      return [r(), carril, r() * 2 - 1, r() < 0.1 ? 1.5 : r() * 1.1];
    },
  },
  // Del caos (una respuesta sin revisar) al orden (la que se acepta).
  criba: {
    tipo: 0,
    punto(r) {
      const s = r();
      if (s < 0.34) {
        const a = r() * TAU, u = r() * 2 - 1, d = 0.2 + r() ** 0.5 * 0.55, k = Math.sqrt(1 - u * u);
        return [Math.cos(a) * k * d * 1.35, 0.78 + u * d * 0.62, Math.sin(a) * k * d, r() < 0.72 ? 3 : 0.5];
      }
      if (s < 0.44) {
        const y = r(), g = (0.05 + y * y * 0.5) * Math.sqrt(r()), a = r() * TAU;
        return [Math.cos(a) * g, -0.05 + y * 0.5, Math.sin(a) * g, 1 + (1 - y) * 0.9];
      }
      const n = 6, q = () => (Math.floor(r() * (n + 1)) / n) * 2 - 1, u = r() * 2 - 1;
      const [x, y, z] = elegir(r, [[u, q(), q()], [q(), u, q()], [q(), q(), u]]);
      const cara = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) > 0.99;
      return [x * 0.52, -0.62 + y * 0.52, z * 0.52, cara ? 1.35 : 0.6];
    },
  },
  // Las capas de un sistema: arranque, cifrado, disco, kernel y escritorio.
  capas: {
    tipo: 0,
    punto(r) {
      const capa = Math.floor(r() * 5), y = -0.86 + capa * 0.43;
      const tono = [0.7, 3, 1, 1.2, 1.9][capa];
      if (r() < 0.42) { const [x, dy, z] = aristaCaja(r, [1.05, 0.05, 0.75]); return [x, y + dy, z, Math.max(tono, 1.1)]; }
      const n = capa % 2 ? 14 : 10;
      const linea = r() < 0.5;
      const u = r() * 2 - 1, v = (Math.floor(r() * n) / (n - 1)) * 2 - 1;
      return [(linea ? u : v) * 1.05, y + 0.05, (linea ? v : u) * 0.75, tono * 0.62];
    },
  },
  moneda: {
    tipo: 0,
    datos: () => muestrear((g, w, h) => { g.font = `900 ${h * 0.98}px Archivo, Arial, sans-serif`; g.fillText('€', w / 2, h * 0.54); }),
    punto(r, d) {
      const s = r(), a = r() * TAU;
      if (s < 0.26) return [Math.cos(a), Math.sin(a), (r() * 2 - 1) * 0.11, Math.floor(a * 22) % 2 ? 1.4 : 0.6];
      if (s < 0.4) { const q = elegir(r, [0.86, 0.99]); return [Math.cos(a) * q, Math.sin(a) * q, r() < 0.5 ? 0.12 : -0.12, 1.2]; }
      if (s < 0.78) { const [x, y, z, t] = volumen(d, r, 0.17, 1.2); return [x, y, z, t + 0.35]; }
      const q = Math.sqrt(r()) * 0.84;
      return [Math.cos(a) * q, Math.sin(a) * q, r() < 0.5 ? 0.11 : -0.11, 0.35];
    },
  },
  // Un campo de barras: el histórico que crece.
  barras: {
    tipo: 3,
    punto(r) {
      const nx = 7, nz = 4, i = Math.floor(r() * nx), j = Math.floor(r() * nz);
      const ruido = Math.abs(Math.sin(i * 12.9 + j * 78.2)) * 0.32;
      const alto = 0.12 + (i / (nx - 1)) ** 1.5 * 1.2 * (0.7 + ruido) + ruido * 0.22;
      const b = 0.1, x0 = (i / (nx - 1) - 0.5) * 2, z0 = (j / (nz - 1) - 0.5) * 1.05;
      const s = () => (r() < 0.5 ? -b : b), u = (r() * 2 - 1) * b;
      const viva = j === 2;
      if (r() < 0.3) return [x0 + s(), r() * alto, z0 + s(), viva ? 1.9 : 1.2];
      if (r() < 0.45) { // caras
        const [x, z] = r() < 0.5 ? [u, s()] : [s(), u];
        return [x0 + x, r() * alto, z0 + z, viva ? 0.9 : 0.35];
      }
      const [x, z] = r() < 0.5 ? [u, s()] : [s(), u];
      return [x0 + x, r() < 0.82 ? alto : 0, z0 + z, viva ? 2 : 1.3];
    },
  },
  // 5.000 anuncios en una pared curva; unos pocos cumplen las reglas.
  anuncios: {
    tipo: 0,
    punto(r) {
      const i = Math.floor(r() * 5000), c = i % 100, f = Math.floor(i / 100);
      const marca = Math.abs(Math.sin(i * 91.7) * 43758.5) % 1 < 0.075;
      const a = (c / 99 - 0.5) * 2.5, radio = marca ? 1.02 : 1.24, t = marca ? 0.016 : 0.004;
      return [Math.sin(a) * radio + (r() - 0.5) * t, (f / 49 - 0.5) * 1.75 + (r() - 0.5) * t, 0.55 - Math.cos(a) * radio + (r() - 0.5) * t, marca ? (i % 3 ? 2 : 3) : 0.65];
    },
  },
  lupa: {
    tipo: 0,
    punto(r) {
      const s = r(), a = r() * TAU, b = r() * TAU, cx = -0.22, cy = 0.24;
      if (s < 0.5) { const q = 0.72 + Math.cos(b) * 0.065; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q, Math.sin(b) * 0.065, 1.15 + (Math.cos(a - 2.2) > 0.75 ? 0.8 : 0)]; }
      if (s < 0.74) { const l = 0.8 + r() * 0.72, g = 0.095; return [cx + l * 0.707 + Math.cos(b) * g * 0.7, cy - l * 0.707 + Math.cos(b) * g * 0.7, Math.sin(b) * g, 0.9]; }
      // Dentro del cristal, líneas de una lista; una es la que se buscaba.
      const fila = Math.floor(r() * 7), y = (fila - 3) * 0.16, mitad = Math.sqrt(Math.max(0, 0.34 - y * y));
      const largo = [0.8, 0.55, 0.9, 0.72, 0.95, 0.6, 0.85][fila];
      return [cx - mitad + r() * mitad * 2 * largo, cy + y + (r() - 0.5) * 0.045, 0, fila === 3 ? 3 : 0.75];
    },
  },
  nube: {
    tipo: 0,
    punto(r) {
      const bolas = [[-0.62, 0, 0, 0.42], [-0.18, 0.28, 0.05, 0.54], [0.38, 0.14, -0.04, 0.47], [0.78, -0.08, 0, 0.32], [0.05, -0.08, 0.16, 0.44]];
      if (r() < 0.17) {
        const c = Math.floor(r() * 9), p = r();
        return [-0.8 + c * 0.2, -0.42 - p * 0.75, (c % 3 - 1) * 0.22, c === 6 ? 3 : 1.5 * (1 - p)];
      }
      for (let n = 0; n < 12; n += 1) {
        const [bx, by, bz, q] = elegir(r, bolas), a = r() * TAU, u = r() * 2 - 1, k = Math.sqrt(1 - u * u);
        const p = [bx + Math.cos(a) * k * q, by + u * q, bz + Math.sin(a) * k * q];
        const tapado = bolas.some(([x, y, z, w]) => (p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2 < (w * 0.97) ** 2);
        if (!tapado && p[1] > -0.4) return [...p, 0.5 + Math.max(0, u) * 1.4];
      }
      return [-0.9 + r() * 1.9, -0.4, (r() - 0.5) * 0.5, 0.8];
    },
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
