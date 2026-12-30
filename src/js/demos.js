// Demostraciones pequeñas. Todos los datos son inventados y la página lo dice.
import { texto, numero, alCambiarIdioma } from './idioma.js?v=e9ac56d0a8';
import { quieto } from './movimiento.js?v=e9ac56d0a8';
import { ESCRITORIOS } from './escritorios.js?v=e9ac56d0a8';

const $ = (id) => document.getElementById(id);

// Números pseudoaleatorios con semilla: el dibujo es siempre el mismo.
function azar(semilla) {
  let s = semilla;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}
const marcar = (botones, activo) => botones.forEach((b) => b.setAttribute('aria-pressed', String(b === activo)));

export function iniciarArchivos() {
  $('archivos').innerHTML = Array.from({ length: 500 }, (_, i) => `<i${i < 200 ? ' class="prueba"' : ''}></i>`).join('');
}

export function iniciarRespuestas() {
  const botones = [...document.querySelectorAll('[data-respuesta]')];
  const salida = $('veredicto');
  let elegida = '';
  const pintar = () => {
    if (!elegida) return;
    salida.innerHTML = `<p><strong>${texto(elegida === 'b' ? 'rp.bien' : 'rp.mal')}</strong></p>
      <ul>${[1, 2, 3].map((n) => `<li class="${elegida === 'b' ? 'si' : ''}">${texto(`rp.${elegida}${n}`)}</li>`).join('')}</ul>
      <p class="regla-nueva"><b>${texto('rp.regla')}</b>${texto('rp.regla.d')}</p>`;
  };
  botones.forEach((b) => b.addEventListener('click', () => {
    elegida = b.dataset.respuesta;
    marcar(botones, b);
    botones.forEach((o) => o.classList.toggle(o.dataset.respuesta === 'b' ? 'buena' : 'mala', o === b));
    pintar();
  }));
  alCambiarIdioma(pintar);
}

export function iniciarFinanzas() {
  const botones = [...document.querySelectorAll('[data-fuente]')];
  const elegir = (b) => {
    marcar(botones, b);
    document.querySelectorAll('[data-celda]').forEach((c) => c.classList.toggle('viva', c.dataset.celda === b.dataset.fuente));
  };
  botones.forEach((b) => b.addEventListener('click', () => elegir(b)));
  elegir(botones[0]);
}

export function iniciarTiendas() {
  const DIAS = 28, UMBRAL = 14, SUBEN = [2, 5, 8];
  const r = azar(11);
  const datos = Array.from({ length: 11 }, (_, f) => Array.from({ length: DIAS }, (_, d) =>
    SUBEN.includes(f) ? Math.min(1, 0.12 + (d / DIAS) * 0.8 + (r() - 0.5) * 0.22) : 0.06 + r() * 0.42));
  $('matriz').innerHTML = datos.map((fila) => `<div>${fila.map((v) => `<i style="--v:${Math.max(0.05, v).toFixed(2)}"></i>`).join('')}</div>`).join('');
  const filas = [...$('matriz').children];
  const barra = $('dias');
  const pintar = () => {
    const n = Number(barra.value);
    filas.forEach((f, i) => {
      f.classList.toggle('sube', n >= UMBRAL && SUBEN.includes(i));
      [...f.children].forEach((c, d) => c.classList.toggle('v', d < n));
    });
    $('dias-valor').textContent = n;
    $('tiendas-lectura').textContent = texto(n >= UMBRAL ? 'ti.mucho' : 'ti.poco', { n: texto(n === 1 ? 'ti.dia' : 'ti.dias', { n }) });
  };
  barra.addEventListener('input', pintar);
  alCambiarIdioma(pintar);
}

export function iniciarAnuncios() {
  const TOTAL = 5000;
  const r = azar(7);
  const anuncios = Array.from({ length: TOTAL }, () => [r() < 0.62, r() < 0.48, r() < 0.27]);
  const lienzo = $('puntos');
  const botones = [...document.querySelectorAll('[data-regla]')];
  const activas = new Set([0]);
  const pintar = () => {
    const ancho = lienzo.clientWidth;
    if (!ancho) return;
    const columnas = 100;
    const filas = TOTAL / columnas;
    const paso = ancho / (columnas + 3);
    const alto = paso * (filas + 3);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    lienzo.style.height = `${alto}px`;
    lienzo.width = ancho * dpr;
    lienzo.height = alto * dpr;
    const c = lienzo.getContext('2d');
    const acento = getComputedStyle(lienzo).getPropertyValue('--acento-claro').trim();
    c.scale(dpr, dpr);
    let pasan = 0;
    anuncios.forEach((a, i) => {
      const bien = [...activas].every((k) => a[k]);
      if (bien) pasan += 1;
      c.fillStyle = !activas.size ? '#b3b8c4' : bien ? acento : '#343842';
      const lado = paso * (bien ? 0.74 : 0.42);
      c.fillRect(paso * (2 + (i % columnas)) - lado / 2, paso * (2 + Math.floor(i / columnas)) - lado / 2, lado, lado);
    });
    $('mcp-lectura').textContent = activas.size ? texto('mc.filtro', { n: numero(pasan) }) : texto('mc.todos');
  };
  botones.forEach((b) => b.addEventListener('click', () => {
    const k = Number(b.dataset.regla);
    activas.has(k) ? activas.delete(k) : activas.add(k);
    b.setAttribute('aria-pressed', String(activas.has(k)));
    pintar();
  }));
  let anchoPrevio = 0;
  new ResizeObserver(() => { if (lienzo.clientWidth !== anchoPrevio) { anchoPrevio = lienzo.clientWidth; pintar(); } }).observe(lienzo);
  alCambiarIdioma(pintar);
}

export function iniciarBuscador() {
  const ARCHIVOS = [
    ['documentos/informe-anual.pdf', 4.2], ['documentos/informe-anual-borrador.docx', 1.1], ['documentos/presupuesto.xlsx', 0.3],
    ['videos/entrevista-final.mp4', 812], ['videos/informe-en-video.mp4', 164], ['videos/pruebas-camara.mov', 1240],
    ['fotos/mallorca-verano.jpg', 6.8], ['fotos/portada-informe.png', 2.4], ['codigo/generar_informe.py', 0.02],
    ['codigo/copia-de-seguridad.sh', 0.01], ['codigo/analisis.py', 0.04], ['musica/ambiente.wav', 58],
    ['copias/sistema.iso', 2900], ['notas/ideas.md', 0.01], ['notas/informe-reunion.md', 0.02],
  ];
  const campo = $('bus-texto'), ext = $('bus-ext'), tam = $('bus-tam'), lista = $('bus-lista');
  const extensiones = [...new Set(ARCHIVOS.map(([n]) => n.split('.').pop()))].sort();
  const llano = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const peso = (mb) => (mb >= 1000 ? `${numero(mb / 1000)} GB` : mb < 1 ? `${Math.round(mb * 1000)} KB` : `${numero(mb)} MB`);

  function pintar() {
    const palabras = llano(campo.value).split(/\s+/).filter(Boolean);
    const hallados = ARCHIVOS.filter(([n, mb]) => palabras.every((p) => llano(n).includes(p))
      && (!ext.value || n.endsWith('.' + ext.value)) && mb >= Number(tam.value));
    lista.replaceChildren(...hallados.map(([n, mb]) => {
      const li = document.createElement('li');
      const nombre = document.createElement('span');
      const p = palabras[0] ? n.indexOf(palabras[0]) : -1;
      if (p >= 0) {
        const m = document.createElement('mark');
        m.textContent = n.slice(p, p + palabras[0].length);
        nombre.append(n.slice(0, p), m, n.slice(p + palabras[0].length));
      } else nombre.textContent = n;
      const t = document.createElement('span');
      t.textContent = peso(mb);
      li.append(nombre, t);
      return li;
    }));
    $('bus-cuenta').textContent = hallados.length ? texto(hallados.length === 1 ? 'bu.uno' : 'bu.varios', { n: hallados.length }) : texto('bu.nada');
  }
  function opciones() {
    const antes = ext.value;
    ext.innerHTML = `<option value="">${texto('bu.todas')}</option>${extensiones.map((e) => `<option value="${e}">.${e}</option>`).join('')}`;
    ext.value = antes;
  }
  [campo, ext, tam].forEach((el) => el.addEventListener('input', pintar));
  alCambiarIdioma(() => { opciones(); pintar(); });
}

export function iniciarVigia() {
  const racks = $('racks'), boton = $('vigia-boton'), estado = $('vigia-estado');
  racks.innerHTML = '<div><i></i><i></i><i></i><i></i><i></i></div>'.repeat(6);
  const luces = [...racks.querySelectorAll('i')];
  let vueltas = 0, clave = 'or.inicio', ocupado = false;
  const decir = () => { estado.innerHTML = `<span${clave === 'or.si' ? ' class="aviso"' : ''}>${texto(clave)}</span>`; };
  function terminar() {
    vueltas += 1;
    const hay = vueltas % 3 === 0; // A la tercera siempre aparece un hueco.
    luces.forEach((l) => l.classList.remove('mirado'));
    if (hay) luces[17].classList.add('libre');
    clave = hay ? 'or.si' : 'or.no';
    ocupado = false;
    decir();
  }
  boton.addEventListener('click', () => {
    if (ocupado) return;
    ocupado = true;
    luces.forEach((l) => l.classList.remove('libre'));
    clave = 'or.mirando';
    decir();
    if (quieto()) { terminar(); return; }
    luces.forEach((l, i) => setTimeout(() => l.classList.add('mirado'), Math.floor(i / 5) * 130));
    setTimeout(terminar, 1050);
  });
  alCambiarIdioma(decir);
}

export function iniciarPortatil() {
  const svg = $('n22-portatil');
  const botones = [...document.querySelectorAll('[data-sistema]')];
  let sistema = 'arch';
  const pintar = () => {
    svg.innerHTML = `
      <defs><clipPath id="n22-corte"><rect width="320" height="200"/></clipPath></defs>
      <ellipse cx="240" cy="304" rx="226" ry="9" fill="#0b0c10" opacity=".16"/>
      <rect x="52" y="8" width="376" height="250" rx="14" fill="#343842"/>
      <rect x="52" y="8" width="376" height="250" rx="14" fill="none" stroke="#555a66" stroke-width="2"/>
      <circle cx="240" cy="19" r="2.5" fill="#8b909d"/>
      <g transform="translate(68 30) scale(1.075 1.06)" clip-path="url(#n22-corte)">${ESCRITORIOS[sistema === 'arch' ? 'hyprland' : 'windows']}</g>
      <path d="M22 258 H458 L474 288 Q474 302 460 302 H20 Q6 302 6 288Z" fill="#17191f"/>
      <path d="M22 258 H458 L462 266 H18Z" fill="#555a66"/>
      <path d="M192 266 H288 L284 274 H196Z" fill="#0b0c10"/>`;
    svg.setAttribute('aria-label', texto('n22.' + sistema));
  };
  botones.forEach((b) => b.addEventListener('click', () => { sistema = b.dataset.sistema; marcar(botones, b); pintar(); }));
  alCambiarIdioma(pintar);
}
