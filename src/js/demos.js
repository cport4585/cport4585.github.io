// Demostraciones pequeñas. Donde los datos son inventados, la página lo dice.
import { texto, numero, alCambiarIdioma } from './idioma.js?v=d1a63c884a';
import { quieto } from './movimiento.js?v=d1a63c884a';
import { ESCRITORIOS } from './escritorios.js?v=d1a63c884a';

const $ = (id) => document.getElementById(id);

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

// Conector RJ45: al cambiar de norma, los hilos que cambian de sitio se mueven.
export function iniciarCable() {
  const NORMAS = { b: ['bn', 'n', 'bv', 'az', 'ba', 'v', 'bm', 'm'], a: ['bv', 'v', 'bn', 'az', 'ba', 'n', 'bm', 'm'] };
  const COLOR = { n: '#ff8a1f', v: '#2fb457', az: '#2f7bea', m: '#9a6236' };
  const svg = $('cable-dibujo'), botones = [...document.querySelectorAll('[data-norma]')];
  const PASO = 20, sitio = (i) => 90 + i * PASO;
  let norma = 'b';
  const hilo = (h) => {
    const liso = h.length === 1 || h === 'az', c = COLOR[liso ? h : { bn: 'n', bv: 'v', ba: 'az', bm: 'm' }[h]];
    const rayas = liso ? '' : Array.from({ length: 6 }, (_, i) => `<path d="M-6 ${62 + i * 21}l12 -7v8l-12 7z" fill="${c}"/>`).join('');
    return `<g class="hilo" data-hilo="${h}"><rect x="-6" y="34" width="12" height="136" fill="${liso ? c : '#f1f3f7'}"/>${rayas}</g>`;
  };
  svg.innerHTML = `
    ${NORMAS.b.map(hilo).join('')}
    <path d="M70 26q0-8 8-8h164q8 0 8 8v92H70z" fill="#c9d4ea" fill-opacity=".2" stroke="#dfe5f2" stroke-width="2"/>
    ${NORMAS.b.map((_, i) => `<rect x="${sitio(i) - 4}" y="22" width="8" height="26" rx="1.5" fill="#e8b84a"/>`).join('')}
    <path d="M70 100h180" stroke="#dfe5f2" stroke-width="2"/>
    <path d="M74 160h172l-14 22v28H88v-28z" fill="#5b6275"/>`;
  const pintar = () => {
    NORMAS[norma].forEach((h, i) => { svg.querySelector(`[data-hilo=${h}]`).style.transform = `translateX(${sitio(i)}px)`; });
    svg.setAttribute('aria-label', texto('ca.' + norma));
    $('cable-lectura').textContent = texto('ca.orden', { o: NORMAS[norma].map((h) => texto('ca.' + h)).join(', ') });
  };
  botones.forEach((b) => b.addEventListener('click', () => { norma = b.dataset.norma; marcar(botones, b); pintar(); }));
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
