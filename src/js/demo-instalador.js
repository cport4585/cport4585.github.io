// Simulación del instalador de Arch: cada respuesta cambia el disco y la pantalla.
import { texto, alCambiarIdioma } from './idioma.js?v=373be359d0';
import { quieto } from './movimiento.js?v=373be359d0';
import { ESCRITORIOS } from './escritorios.js?v=373be359d0';

const NOMBRES = { gnome: 'GNOME', kde: 'KDE Plasma', xfce: 'XFCE', hyprland: 'Hyprland', i3: 'i3' };
const PREGUNTAS = [
  { id: 'cifrado', opciones: ['si', 'no'], rotulo: (o) => texto('ar.' + o) },
  { id: 'archivos', opciones: ['btrfs', 'ext4'], rotulo: (o) => (o === 'btrfs' ? 'Btrfs' : 'ext4') },
  { id: 'kernel', opciones: ['linux', 'linux-lts', 'linux-zen', 'linux-hardened'], rotulo: (o) => o },
  { id: 'escritorio', opciones: ['gnome', 'kde', 'xfce', 'hyprland', 'i3'], rotulo: (o) => NOMBRES[o] },
];

export function iniciarInstalador() {
  const form = document.getElementById('arch-form');
  const pantalla = document.getElementById('arch-pantalla');
  const disco = document.getElementById('arch-disco');
  const elegido = { cifrado: 'si', archivos: 'btrfs', kernel: 'linux-zen', escritorio: 'hyprland' };
  let paso = 0;         // 0 a 3: preguntas. 4: instalación.
  let hechos = 0;
  let reloj;

  const tareas = () => [
    texto('ar.p.disco'),
    ...(elegido.cifrado === 'si' ? [texto('ar.p.cifrar')] : []),
    texto(elegido.archivos === 'btrfs' ? 'ar.p.btrfs' : 'ar.p.ext4'),
    texto('ar.p.kernel', { k: elegido.kernel }),
    texto('ar.p.escritorio', { e: NOMBRES[elegido.escritorio] }),
  ];
  const listo = () => paso === 4 && hechos >= tareas().length;

  function pintarEquipo() {
    if (paso < 4 || listo()) {
      pantalla.innerHTML = ESCRITORIOS[elegido.escritorio];
    } else {
      const total = tareas().length;
      pantalla.innerHTML = `<rect width="320" height="200" fill="#0b0c10"/>
        <text x="160" y="92" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="700" font-size="15" fill="#fff">${texto('ar.instalando')}</text>
        <rect x="70" y="112" width="180" height="8" fill="#343842"/><rect x="70" y="112" width="${(180 * hechos) / total}" height="8" fill="var(--acento)"/>`;
    }
    pantalla.setAttribute('aria-label', texto('ar.pantalla', { e: NOMBRES[elegido.escritorio] }));
    const cifrado = elegido.cifrado === 'si';
    const vol = elegido.archivos === 'btrfs'
      ? `<span>@ ${texto('ar.d.sistema')}</span><span>@home ${texto('ar.d.datos')}</span><span class="copia">@snapshots ${texto('ar.d.copia')}</span>`
      : `<span>ext4 ${texto('ar.d.sistema')}</span>`;
    disco.innerHTML = `<div>${texto('ar.d.arranque')}</div>
      <div class="raiz${cifrado ? ' cifrada' : ''}">${texto(cifrado ? 'ar.d.cifrado' : 'ar.d.claro')}<div class="volumenes">${vol}<span class="copia">${elegido.kernel}</span></div></div>`;
  }

  function pintarForm(enfocar) {
    if (paso < 4) {
      const { id, opciones, rotulo } = PREGUNTAS[paso];
      form.innerHTML = `<fieldset><legend><small>${texto('ar.paso', { n: paso + 1 })}</small>${texto('ar.q.' + id)}</legend>
        ${opciones.map((o) => `<label class="opcion"><input type="radio" name="${id}" value="${o}"${elegido[id] === o ? ' checked' : ''}><span><b>${rotulo(o)}</b><span>${texto(`ar.${o}.d`)}</span></span></label>`).join('')}
        </fieldset><div class="arch-botones">
        ${paso ? `<button type="button" class="boton boton-linea" data-atras>${texto('ar.atras')}</button>` : ''}
        <button type="submit" class="boton boton-claro">${texto(paso === 3 ? 'ar.instalar' : 'ar.siguiente')}</button></div>`;
      if (enfocar) form.querySelector('input:checked').focus({ preventScroll: true });
    } else {
      form.innerHTML = `<fieldset><legend tabindex="-1" aria-live="polite">${texto(listo() ? 'ar.listo' : 'ar.instalando')}</legend>
        <ol class="pasos" style="margin:0;padding:0;list-style:none">${tareas().map((x, i) => `<li class="${i < hechos ? 'hecho' : i === hechos ? 'ahora' : ''}">${x}</li>`).join('')}</ol></fieldset>
        <div class="arch-botones">${listo() ? `<button type="submit" class="boton boton-claro">${texto('ar.otra')}</button>` : ''}</div>`;
      if (enfocar) form.querySelector(listo() ? 'button' : 'legend').focus({ preventScroll: true });
    }
    pintarEquipo();
  }

  form.addEventListener('change', (e) => { elegido[e.target.name] = e.target.value; pintarEquipo(); });
  form.addEventListener('click', (e) => { if (e.target.closest('[data-atras]')) { paso -= 1; pintarForm(true); } });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (paso === 4) { paso = 0; hechos = 0; pintarForm(true); return; }
    paso += 1;
    hechos = 0;
    if (paso === 4) {
      if (quieto()) { hechos = tareas().length; } else {
        clearInterval(reloj);
        reloj = setInterval(() => {
          hechos += 1;
          if (listo()) clearInterval(reloj);
          pintarForm(listo());
        }, 700);
      }
    }
    pintarForm(true);
  });

  alCambiarIdioma(() => pintarForm(false));
}
