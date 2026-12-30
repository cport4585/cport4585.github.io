// Mesa de edición: un planificador reparte el trabajo entre 8 agentes.
// Todo se calcula a partir del instante t, así que se puede avanzar, retroceder
// y provocar fallos sin guardar estados intermedios.
import { texto, alCambiarIdioma } from './idioma.js?v=747beeee7d';
import { COLORES } from './colores.js?v=747beeee7d';
import { quieto, alCambiarMovimiento } from './movimiento.js?v=747beeee7d';

// Los 8 agentes de ClipReactor (clipreactor/agents/ en su repositorio). El respaldo no
// tiene tarea propia: solo entra cuando la verificación marca un fallo.
const TAREAS = [
  { id: 'campana', dura: 7, tras: [] },
  { id: 'tareas', dura: 5, tras: ['campana'] },
  { id: 'ideas', dura: 9, tras: ['tareas'] },
  { id: 'editor', dura: 22, tras: ['ideas'] },
  { id: 'publicar', dura: 8, tras: ['editor'] },
  { id: 'resultados', dura: 7, tras: ['publicar'] },
  { id: 'aprender', dura: 8, tras: ['editor'], espera: 5 },
];
const RESPALDO = 'respaldo';
const AGENTES = [...TAREAS.map((q) => q.id), RESPALDO];
// Lo que pasa dentro del trabajo del editor, en fracciones de su bloque.
const PASOS = { transcripcion: [0, 0.3], encuadre: [0.05, 0.35], musica: [0.3, 0.5], subtitulos: [0.42, 0.68], montaje: [0.6, 0.85], control: [0.85, 1] };
const AVISOS_EDITOR = [['paso1', 0.08], ['paso2', 0.35], ['paso3', 0.62], ['paso4', 0.85]];
const REVISION = 2.6;
const VELOCIDAD = 5; // unidades del plan por segundo
const FILAS = AGENTES.length + 2;

function planificar(fallos) {
  const listo = {};
  const bloques = [];
  const sucesos = [];
  for (const { id, dura, tras, espera = 0 } of TAREAS) {
    let ini = tras.length ? Math.max(...tras.map((x) => listo[x])) + 1.2 + espera : 0.6;
    const intentos = fallos.has(id) ? [{ d: dura, bien: false }, { d: dura * 0.7, bien: true }] : [{ d: dura, bien: true }];
    for (const [vez, { d, bien }] of intentos.entries()) {
      const fin = ini + d;
      const visto = fin + REVISION;
      bloques.push({ id, ini, fin, visto, bien });
      sucesos.push({ t: ini, clase: vez ? 'repite' : 'encarga', id }, { t: fin, clase: 'valida', id }, { t: visto, clase: bien ? 'guarda' : 'rechaza', id });
      if (id === 'editor') for (const [clase, parte] of AVISOS_EDITOR) sucesos.push({ t: ini + d * parte, clase, id });
      ini = visto + 1.2;
      listo[id] = visto;
      if (!bien) {
        const sale = ini + 4;
        bloques.push({ id: RESPALDO, ini, fin: sale, visto: sale, bien: true, ayuda: true });
        sucesos.push({ t: ini, clase: 'respalda', id });
        ini = sale + 1.2;
      }
    }
  }
  sucesos.sort((a, b) => a.t - b.t);
  return { bloques, sucesos, total: Math.max(...Object.values(listo)) + 2 };
}

const tramo = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const suave = (x) => x * x * (3 - 2 * x);

export function iniciarAgentes() {
  const pistas = document.getElementById('pistas');
  const boton = document.getElementById('agentes-play');
  const botonFallo = document.getElementById('agentes-fallo');
  const barra = document.getElementById('agentes-tiempo');
  const narracion = document.getElementById('agentes-narracion');
  const aviso = document.getElementById('agentes-aviso');
  const monitor = document.getElementById('monitor');

  const fallos = new Set();
  let plan = planificar(fallos);
  let t = quieto() ? 46 : 0;
  let andando = false;
  let anterior = 0;
  let marcas = [];

  // --- Pistas --- (los colores son los mismos que en las órbitas de la portada)
  function construir() {
    const x = (v) => (v / plan.total) * 100;
    const filas = [
      `<div class="pista pista-guia"><span>${texto('ag.plan')}</span><div class="carril" data-carril="plan"></div></div>`,
      ...AGENTES.map((id) => `<div class="pista"><span>${texto('ag.' + id)}</span><div class="carril" data-carril="${id}">${id === RESPALDO && !fallos.size ? `<em class="carril-nota">${texto('ag.reserva')}</em>` : ''}</div></div>`),
      `<div class="pista pista-guia"><span>${texto('ag.git')}</span><div class="carril" data-carril="git"></div></div>`,
    ];
    pistas.innerHTML = `<svg class="hilos" viewBox="0 0 100 ${FILAS}" preserveAspectRatio="none" aria-hidden="true"></svg>${filas.join('')}<div class="cabezal"></div>`;
    const hilos = pistas.querySelector('.hilos');
    const carril = (id) => pistas.querySelector(`[data-carril="${id}"]`);
    marcas = [];
    let color = '#fff';
    const linea = (en, y1, y2, clase, desde = en) => {
      const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      for (const [k, v] of Object.entries({ x1: x(desde), x2: x(en), y1, y2 })) l.setAttribute(k, v);
      l.style.setProperty('--c', color);
      hilos.append(l);
      marcas.push({ el: l, en, clase });
    };
    const punto = (en, donde, tipo, clase) => {
      const p = document.createElement('i');
      p.className = tipo;
      p.style.left = `${x(en)}%`;
      p.style.setProperty('--c', color);
      carril(donde).append(p);
      marcas.push({ el: p, en, clase });
    };
    for (const b of plan.bloques) {
      const fila = AGENTES.indexOf(b.id) + 1.5;
      color = COLORES[fila - 1.5];
      const el = document.createElement(b.ayuda ? 'span' : 'button');
      el.className = 'bloque';
      el.style.setProperty('--c', color);
      if (!b.ayuda) { el.type = 'button'; el.dataset.id = b.id; }
      el.style.left = `${x(b.ini)}%`;
      el.style.width = `${x(b.fin - b.ini)}%`;
      if (!b.ayuda) el.setAttribute('aria-label', texto(fallos.has(b.id) ? 'ag.arregla' : 'ag.falla', { t: texto('ag.' + b.id) }));
      carril(b.id).append(el);
      b.el = el;
      linea(b.ini, 0.5, fila, 'vivo');
      linea(b.visto, fila, fila, b.bien ? 'vivo' : 'malo', b.fin); // el tiempo de validación
      punto(b.ini, 'plan', 'marca-plan', 'vivo');
      if (b.ayuda) continue;
      if (b.bien) {
        linea(b.visto, fila, FILAS - 0.5, 'vivo');
        punto(b.visto, 'git', 'marca-git', 'vivo');
      } else {
        linea(b.visto, 0.5, fila, 'malo');
        punto(b.visto, 'plan', 'marca-plan', 'malo');
      }
    }
  }

  // --- Monitor vertical: el vídeo se va montando ---
  monitor.innerHTML = `
    <defs><clipPath id="m-corte"><rect width="180" height="320" rx="0"/></clipPath></defs>
    <g clip-path="url(#m-corte)">
      <rect width="180" height="320" fill="#17191f"/>
      <g id="m-escena">
        <g id="m-boceto" fill="none" stroke="#b3b8c4" stroke-width="2.5">
          <rect x="-195" y="0" width="570" height="320"/>
          <circle cx="118" cy="92" r="30"/>
          <path d="M-195 214 L-120 150 L-70 188 L-10 112 L40 170 L74 138 L130 196 L196 128 L262 190 L320 152 L375 206"/>
          <path d="M-195 236 H375"/>
        </g>
        <g id="m-color" opacity="0">
          <rect x="-195" width="570" height="320" fill="#bff5d1"/>
          <rect x="-195" y="120" width="570" height="116" fill="#e6fbec"/>
          <circle cx="118" cy="92" r="30" fill="#ff3d94"/>
          <path d="M-195 214 L-120 150 L-70 188 L-10 112 L40 170 L74 138 L130 196 L196 128 L262 190 L320 152 L375 206 V236 H-195Z" fill="#00994a"/>
          <path d="M-10 112 L40 170 L20 176 L4 160 L-6 182 L-26 236 H-60Z M74 138 L130 196 L112 200 L92 180 L70 236 H52Z M196 128 L262 190 L236 196 L206 170 L190 236 H160Z" fill="#00602a"/>
          <rect x="-195" y="236" width="570" height="84" fill="#0b3d23"/>
          <path d="M96 246 h44 M88 258 h60 M102 270 h32 M94 282 h48" stroke="#ff3d94" stroke-width="4"/>
        </g>
      </g>
      <g id="m-onda"></g>
      <g id="m-musica"></g>
      <g id="m-sub"></g>
      <g id="m-control" fill="none" stroke="#fff" stroke-width="3" opacity="0">
        <path d="M14 40 V14 H40 M140 14 H166 V40 M166 280 V306 H140 M40 306 H14 V280"/>
      </g>
      <g id="m-pub"></g>
    </g>`;
  const parte = (id) => monitor.querySelector('#m-' + id);
  const ondas = [4, 9, 16, 11, 20, 26, 14, 8, 18, 24, 12, 6, 15, 22, 10, 5];

  function pintarMonitor() {
    const hecho = {};
    for (const b of plan.bloques) if (b.bien && !b.ayuda) hecho[b.id] = tramo(t, b.ini, b.fin);
    for (const [paso, [a, z]] of Object.entries(PASOS)) hecho[paso] = tramo(hecho.editor, a, z);
    const z = 0.316 + 0.684 * suave(hecho.encuadre);
    parte('escena').setAttribute('transform', `translate(${90 - 90 * z} ${160 - 160 * z}) scale(${z})`);
    parte('escena').setAttribute('opacity', Math.max(0.45, hecho.ideas));
    parte('color').setAttribute('opacity', hecho.montaje);
    parte('onda').innerHTML = hecho.transcripcion > 0 && hecho.subtitulos < 1
      ? ondas.map((h, i) => `<rect x="${20 + i * 9}" y="${288 - h / 2}" width="5" height="${h}" fill="${i / 16 < hecho.transcripcion ? '#ffffff' : '#555a66'}"/>`).join('') : '';
    parte('musica').innerHTML = hecho.musica > 0
      ? [0, 1, 2, 3].map((i) => { const h = (6 + 12 * Math.abs(Math.sin(t * 0.9 + i * 1.3))) * hecho.musica; return `<rect x="${136 + i * 7}" y="${42 - h}" width="4" height="${h}" fill="${hecho.montaje > 0.5 ? '#0b0c10' : '#fff'}"/>`; }).join('') : '';
    const [uno, dos] = texto('ag.frase').split('|');
    parte('sub').innerHTML = hecho.subtitulos > 0
      ? `<g font-family="Archivo, sans-serif" font-weight="850" font-size="21" text-anchor="middle">
          <rect x="14" y="${200}" width="152" height="28" fill="#fff" opacity="${tramo(hecho.subtitulos, 0, 0.3)}"/>
          <text x="90" y="221" fill="#0b0c10" opacity="${tramo(hecho.subtitulos, 0, 0.3)}">${uno}</text>
          <rect x="24" y="230" width="132" height="28" fill="#ffc53d" opacity="${tramo(hecho.subtitulos, 0.5, 0.8)}"/>
          <text x="90" y="251" fill="#0b0c10" opacity="${tramo(hecho.subtitulos, 0.5, 0.8)}">${dos}</text></g>` : '';
    parte('control').setAttribute('opacity', hecho.control > 0 && hecho.publicar < 0.05 ? 1 : 0);
    parte('pub').innerHTML = ['Instagram', 'TikTok', 'YouTube'].map((r, i) => {
      const o = tramo(hecho.publicar, i * 0.3, i * 0.3 + 0.25);
      return o ? `<g opacity="${o}"><rect x="14" y="${14 + i * 29}" width="92" height="25" rx="3" fill="#0b0c10"/><text x="24" y="${31.5 + i * 29}" font-family="Archivo, sans-serif" font-weight="700" font-size="14" fill="#fff">${r}</text></g>` : '';
    }).join('');
  }

  function contar() {
    if (t >= plan.total - 0.05) return texto('ag.fin');
    let ultimo = plan.sucesos[0];
    for (const s of plan.sucesos) if (s.t <= t) ultimo = s;
    return texto('ag.' + ultimo.clase, { t: texto('ag.' + ultimo.id), e: texto('el.' + ultimo.id) });
  }

  function pintar() {
    for (const b of plan.bloques) {
      b.el.style.setProperty('--p', tramo(t, b.ini, b.fin));
      b.el.classList.toggle('bien', b.bien && t >= b.visto);
      b.el.classList.toggle('mal', !b.bien && t >= b.visto);
    }
    for (const m of marcas) m.el.classList.toggle(m.clase, t >= m.en);
    pistas.style.setProperty('--t', t / plan.total);
    barra.value = Math.round((t / plan.total) * 1000);
    barra.setAttribute('aria-valuetext', `${texto('ag.avance', { n: Math.round((t / plan.total) * 100) })}. ${contar()}`);
    const frase = contar();
    if (narracion.textContent !== frase) narracion.textContent = frase;
    pintarMonitor();
  }

  function rotular() {
    botonFallo.textContent = texto(fallos.size ? 'ag.quitar' : 'ag.provocar');
    boton.textContent = texto(andando ? 'ag.pausa' : t >= plan.total ? 'ag.repetir' : 'ag.play');
  }

  function cuadro(ahora) {
    if (!andando) return;
    t = Math.min(plan.total, t + Math.min(0.1, (ahora - anterior) / 1000) * VELOCIDAD);
    anterior = ahora;
    pintar();
    if (t >= plan.total) { andando = false; rotular(); return; }
    requestAnimationFrame(cuadro);
  }
  function arrancar() {
    if (andando) return;
    if (t >= plan.total) t = 0;
    andando = true;
    anterior = performance.now();
    rotular();
    requestAnimationFrame(cuadro);
  }
  function parar() { andando = false; rotular(); }

  let tocado = false;
  boton.addEventListener('click', () => { tocado = true; andando ? parar() : arrancar(); });
  barra.addEventListener('input', () => { tocado = true; parar(); t = (barra.value / 1000) * plan.total; pintar(); rotular(); });

  // Un clic en un bloque lo hace fallar (o lo arregla) y rehace todo el plan.
  function alternarFallo(id) {
    tocado = true;
    fallos.has(id) ? fallos.delete(id) : fallos.add(id);
    plan = planificar(fallos);
    construir();
    const primero = plan.bloques.find((b) => b.id === id);
    t = fallos.has(id) ? Math.max(0, primero.ini - 0.5) : Math.min(t, plan.total);
    if (quieto() && fallos.has(id)) t = primero.visto + 0.5;
    pintar();
    rotular();
    aviso.textContent = texto(fallos.has(id) ? 'ag.avisofallo' : 'ag.avisobien', { e: texto('el.' + id) });
    if (!quieto() && fallos.has(id)) arrancar();
  }
  pistas.addEventListener('click', (e) => {
    const id = e.target.closest?.('.bloque')?.dataset.id;
    if (!id) return;
    alternarFallo(id);
    plan.bloques.find((b) => b.id === id).el.focus({ preventScroll: true });
  });
  botonFallo.addEventListener('click', () => {
    if (!fallos.size) { alternarFallo('editor'); return; }
    tocado = true;
    fallos.clear();
    plan = planificar(fallos);
    t = Math.min(t, plan.total);
    construir();
    pintar();
    rotular();
    aviso.textContent = texto('ag.limpio');
  });

  alCambiarIdioma(() => { construir(); pintar(); rotular(); });

  // Empieza sola al verse, se detiene al salir de la pantalla y nunca se repite sin permiso.
  let pausadaPorVista = false, visible = false;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !quieto() && (!tocado || pausadaPorVista) && t < plan.total) { pausadaPorVista = false; arrancar(); }
    else if (!visible && andando) { pausadaPorVista = true; parar(); }
  }, { threshold: 0.25 }).observe(pistas);

  // Botón de la portada: al parar se detiene; al activar empieza desde el principio.
  alCambiarMovimiento(() => {
    if (quieto()) { parar(); return; }
    if (tocado) return;
    t = 0;
    pintar();
    if (visible) arrancar();
  });
}
