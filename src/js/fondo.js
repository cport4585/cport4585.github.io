// El mundo de la página: miles de partículas en 3D, detrás de todo, que forman
// una figura distinta en cada sección. Al bajar, la figura se deshace y se
// convierte en la siguiente. WebGL a pelo, sin bibliotecas.
//
// Cada sección dice en el HTML qué figura quiere y dónde:
//   data-figura="moneda" data-lado="izq|dcha|centro"
// Las figuras están en figuras.js.
import { quieto, alCambiarMovimiento } from './movimiento.js?v=9850e4ccec';
import { FIGURAS, generar } from './figuras.js?v=9850e4ccec';
import { COLORES, rgb } from './colores.js?v=9850e4ccec';

const PRECISION = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;

const PUNTOS_V = `precision highp float;
attribute vec4 aA, aB, aR;
uniform float uTa, uTb, uP, uT, uAsp, uTam, uBrillo;
uniform vec4 uPos;   // x, y (en pantalla), escala, desorden
uniform vec3 uGiro;  // x, y, z
uniform vec3 uRaton; // x, y (en pantalla), fuerza
uniform vec4 uOnda[3];
uniform vec3 uCa[3], uCb[3], uAg[8]; // color, claro y contraste; y los 8 agentes
varying vec4 vCol;

mat2 gira(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}

vec3 forma(vec4 d,float tipo){
  if(tipo<.5)return d.xyz;
  if(tipo<1.5){
    if(d.z<-1.5){ // el núcleo
      float k=sqrt(1.-d.y*d.y);
      float q=.37+.012*sin(uT*1.7+d.y*9.)+.006*sin(d.x*8.+uT);
      return vec3(cos(d.x+uT*.25)*k,d.y,sin(d.x+uT*.25)*k)*q;
    }
    float n=d.y;
    float a=d.x+uT*(.42+.055*mod(n*3.,8.));
    float q=.58+n*.088;
    vec3 p=vec3(cos(a)*q,0.,sin(a)*q);
    p.y+=d.z*.012; p.xz*=1.+d.z*.012;
    p.xy=gira(n*.79+.35)*p.xy;
    p.yz=gira(n*1.13-.5)*p.yz;
    return p;
  }
  if(tipo<2.5){
    float x=(fract(d.x+uT*(.018+.006*mod(d.y*5.,8.)))-.5)*7.;
    float y=(d.y-3.5)*.27;
    y+=sin(x*1.15+d.y*.55+uT*.5)*.2+d.z*d.z*d.z*.05;
    return vec3(x,y,cos(x*.9+d.y*.8+uT*.3)*.5);
  }
  if(tipo<3.5){
    float o=.86+.14*sin(uT*1.3+d.x*2.6+d.z*3.);
    return vec3(d.x,d.y*o-.62,d.z);
  }
  float z=1.9-fract(d.y+uT*.012)*6.4;
  float x=d.x;
  float y=sin(x*1.1+uT*.55)*.17+sin(z*1.7-uT*.7+x*.5)*.15+sin(x*2.7-z*1.3+uT*.9)*.055;
  return vec3(x,y-.62,z);
}

vec3 agente(float n){
  int i=int(mod(n+.5,8.));
  for(int k=0;k<8;k++)if(k==i)return uAg[k];
  return uAg[0];
}
vec3 color(vec4 d,float tipo,vec3 base,vec3 claro,vec3 otro){
  float t=d.w;
  if((tipo>.5&&tipo<1.5&&d.z>-1.5)||(tipo>1.5&&tipo<2.5)){base=agente(d.y);claro=mix(base,vec3(1.),.4);}
  if(tipo>3.5){
    float x=clamp((d.x+4.25)/8.5,0.,.999)*7.;
    base=mix(agente(floor(x)),agente(floor(x)+1.),fract(x));claro=mix(base,vec3(1.),.6);
  }
  vec3 c=mix(base*.28,base,clamp(t,0.,1.));
  c=mix(c,claro,clamp(t-1.,0.,1.));
  return mix(c,otro,clamp(t-2.,0.,1.));
}

void main(){
  // Cada partícula sale y llega a su ritmo; a mitad de camino hace un remolino.
  float p=smoothstep(aR.x*.45,.55+aR.x*.45,uP);
  vec3 q=mix(forma(aA,uTa),forma(aB,uTb),p);
  float viaje=sin(p*3.14159);
  vec3 g=aR.yzw*2.-1.;
  q+=viaje*(g*.55+vec3(sin(q.y*3.+aR.z*6.),cos(q.x*3.+aR.y*6.),sin(q.z*3.+aR.w*6.))*.28);
  q+=uPos.w*g*1.6;
  q+=vec3(sin(uT*.8+aR.y*40.),cos(uT*.7+aR.z*40.),sin(uT*.9+aR.w*40.))*.006;

  q.xz=gira(uGiro.y)*q.xz;
  q.yz=gira(uGiro.x)*q.yz;
  q.xy=gira(uGiro.z)*q.xy;
  q*=uPos.z;

  float w=3.4-q.z;
  vec2 s=q.xy*2.55/max(w,.2);
  s.x/=uAsp;
  s+=uPos.xy;

  // El puntero aparta las partículas; un clic lanza una onda.
  vec2 dm=(s-uRaton.xy)*vec2(uAsp,1.);
  float cerca=exp(-dot(dm,dm)*13.)*uRaton.z;
  s+=normalize(dm+1e-4)*cerca*.13/vec2(uAsp,1.);
  float golpe=0.;
  for(int i=0;i<3;i++){
    float e=uT-uOnda[i].z;
    if(e>0.&&e<2.6){
      vec2 dp=(s-uOnda[i].xy)*vec2(uAsp,1.);
      float l=length(dp),k=exp(-pow(abs(l-e*1.25)*7.,2.))*(1.-e/2.6);
      golpe+=k; s+=dp/(l+1e-3)*k*.09/vec2(uAsp,1.);
    }
  }

  float tono=mix(aA.w,aB.w,p);
  vec3 c=mix(color(aA,uTa,uCa[0],uCa[1],uCa[2]),color(aB,uTb,uCb[0],uCb[1],uCb[2]),p);
  c=mix(c,vec3(1.),clamp(cerca*.7,0.,1.));
  c=mix(c,vec3(1.),clamp(golpe,0.,1.));
  float chispa=step(.985,aR.w);
  float hondura=smoothstep(6.6,2.3,w);
  float titila=.78+.22*sin(uT*(1.+aR.y*2.)+aR.z*40.);
  float a=min(uBrillo,2.)*hondura*titila*(.42+.3*min(tono,2.)+chispa*.6+golpe*.8+cerca*.4);
  vCol=vec4(c,w<.3?0.:a);
  gl_Position=vec4(s,0.,1.);
  gl_PointSize=clamp(uTam*(.75+aR.y*.7+chispa*1.6+golpe*1.2)*(3.4/max(w,.2)),1.,22.);
}`;

const PUNTOS_F = PRECISION + `
varying vec4 vCol;
void main(){
  float d=length(gl_PointCoord-.5)*2.;
  float a=smoothstep(1.,.35,d)*.75+exp(-d*d*5.)*.5;
  gl_FragColor=vec4(vCol.rgb*a*vCol.a,1.);
}`;

// El aire: oscuro, con luz que nace de la figura y dos velos que se mueven.
const AIRE_V = 'attribute vec4 aA;void main(){gl_Position=vec4(aA.xy,0.,1.);}';
const AIRE_F = PRECISION + `
uniform vec2 uRes; uniform vec2 uLuz; uniform vec3 uTinte; uniform float uT,uBrillo,uDesp;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1.,0.)),u.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),u.x),u.y);}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes*2.-1.;
  float asp=uRes.x/uRes.y;
  vec2 p=uv*vec2(asp,1.);
  vec2 d=p-uLuz*vec2(asp,1.);
  vec2 v=p*.7+vec2(0.,-uDesp);
  float velo=n(v+n(v*1.3+uT*.05)*1.6+vec2(uT*.03,-uT*.02));
  velo=velo*.65+n(v*2.3-uT*.04)*.35;
  vec3 c=vec3(.022,.024,.031);
  c+=uTinte*.2*exp(-dot(d,d)*1.15)*(.35+.65*uBrillo);
  c+=(uTinte*.055+.012)*smoothstep(.42,.95,velo);
  c*=1.-.17*dot(uv,uv);
  c+=(h(gl_FragCoord.xy+fract(uT))-.5)/150.;
  gl_FragColor=vec4(c,1.);
}`;

const suave = (x) => { const v = Math.min(1, Math.max(0, x)); return v * v * (3 - 2 * v); };

// Cómo se presenta cada figura: escala, inclinación, giro base y vaivén.
const POSE = {
  orbita: { e: 1.06, x: -0.3, y: 0, v: 0.35 },
  carriles: { e: 1.15, x: -0.2, y: 0.1, v: 0.12 },
  criba: { e: 0.98, x: -0.28, y: 0.6, v: 0.7 },
  capas: { e: 0.92, x: -0.45, y: 0.65, v: 0.45 },
  moneda: { e: 0.95, x: 0.12, y: 0, v: 0.95 },
  barras: { e: 1, x: -0.34, y: 0.42, v: 0.35 },
  anuncios: { e: 1, x: 0.05, y: 0, v: 0.35 },
  lupa: { e: 1, x: 0.05, y: 0, v: 0.55 },
  nube: { e: 1, x: 0.15, y: 0, v: 0.5 },
  gigas: { e: 1, x: 0.05, y: 0, v: 0.6 },
  terminal: { e: 1, x: 0.08, y: 0, v: 0.6 },
  terreno: { e: 1.05, x: -0.1, y: 0, v: 0.06 },
};

// Color, tono claro y contraste de cada figura. Los dos primeros son los mismos
// que --acento y --acento-claro en variables.css.
const COLOR = {
  orbita: ['#8f98ad', '#dfe5f2', '#ffffff'],
  carriles: ['#1fd267', '#7bf0a5', '#ffffff'],
  criba: ['#4db8ff', '#d3eeff', '#ff4657'],
  capas: ['#1793d1', '#a5dbff', '#ffc53d'],
  moneda: ['#ffab1a', '#fff0c9', '#ffffff'],
  barras: ['#1fd3b4', '#d2fff6', '#ff8a4c'],
  anuncios: ['#7d62f5', '#e6deff', '#ff8fc7'],
  lupa: ['#ff7a36', '#ffe0cf', '#ffffff'],
  nube: ['#8db8e6', '#ffffff', '#1fd267'],
  gigas: ['#45c840', '#d8ffd4', '#ffffff'],
  terminal: ['#aab2c2', '#ffffff', '#ffffff'],
  terreno: ['#7d86a0', '#ffffff', '#ffffff'],
};

// Composiciones que no son «texto a un lado, figura al otro» (data-plano).
// alto: cuánto queda el centro de la figura por encima del panel, en pantallas.
const PLANO = {
  ancho: { alto: 0.2, e: 0.8 },
  centro: { alto: 0.55, e: 0.66 },
  cruz: { alto: 0.3, e: 0.5 },
};

export function iniciarFondo() {
  const raiz = document.documentElement;
  const lienzo = document.createElement('canvas');
  lienzo.id = 'fondo';
  lienzo.setAttribute('aria-hidden', 'true');
  document.body.prepend(lienzo);
  const gl = lienzo.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl) { raiz.classList.add('sin-fondo'); return; }

  const programa = (v, f) => {
    const p = gl.createProgram();
    for (const [tipo, codigo] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const sh = gl.createShader(tipo);
      gl.shaderSource(sh, codigo);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    ['aA', 'aB', 'aR'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i += 1) {
      const { name } = gl.getActiveUniform(p, i);
      u[name.replace('[0]', '')] = gl.getUniformLocation(p, name);
    }
    return { p, u };
  };
  const puntos = programa(PUNTOS_V, PUNTOS_F);
  const aire = programa(AIRE_V, AIRE_F);

  const memoria = (datos) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW);
    return b;
  };
  const pequena = Math.min(screen.width, innerWidth) < 760;
  const N = pequena ? 15000 : 38000;
  const triangulo = memoria(new Float32Array([-1, -1, 0, 0, 3, -1, 0, 0, -1, 3, 0, 0]));
  const suerte = memoria(Float32Array.from({ length: N * 4 }, Math.random));

  // --- Escenas: una por cada sección con data-figura ---
  const escenas = [...document.querySelectorAll('[data-figura]')].map((el) => ({
    el, nombre: el.dataset.figura, lado: el.dataset.lado || 'centro', plano: PLANO[el.dataset.plano],
    apoyo: el.querySelector('.panel, .n22-dibujo'), pose: POSE[el.dataset.figura],
  }));
  escenas.forEach((e) => { e.color = COLOR[e.nombre].map(rgb); });
  const agentes = new Float32Array(COLORES.flatMap(rgb));
  const figuras = {};
  const cargar = (nombre) => { figuras[nombre] = memoria(generar(nombre, N)); };
  escenas.forEach(({ nombre }) => figuras[nombre] || cargar(nombre));
  // Las figuras con letras se rehacen cuando llega la tipografía.
  document.fonts.load('900 100px Archivo', '30GB€').then(() => {
    escenas.forEach(({ nombre }) => {
      if (FIGURAS[nombre].datos) { gl.deleteBuffer(figuras[nombre]); cargar(nombre); }
    });
    if (!andando) dibujar();
  }).catch(() => {});
  const tapas = [...document.querySelectorAll('[data-tapa]')];

  // --- Medidas ---
  let W = 0, H = 0, vw = 1, vh = 1, dpr = 1, calidad = 1;
  function medir() {
    vw = lienzo.clientWidth; vh = lienzo.clientHeight;
    if (!vw || !vh) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.75) * (calidad < 1 ? 0.75 : 1);
    if (vw * vh * dpr * dpr > 5e6) dpr = Math.sqrt(5e6 / (vw * vh));
    W = lienzo.width = Math.round(vw * dpr);
    H = lienzo.height = Math.round(vh * dpr);
  }

  // Dónde va la figura de una escena, en coordenadas de pantalla (-1 a 1).
  function lugar({ el, lado, pose, nombre, plano, apoyo }) {
    if (nombre === 'terreno') return { x: 0, y: -0.2, e: pose.e, b: 1.9 };
    if (nombre === 'carriles') return { x: 0, y: 0, e: pose.e, b: 1.25 };
    if (vw >= 980) {
      if (nombre === 'orbita') return { x: 0.42, y: 0.32 + (scrollY / vh) * 0.5, e: pose.e, b: 1 };
      const x = Math.min(0.56, 666 / (vw / 2));
      // Con data-plano la figura no se queda quieta en pantalla: va apoyada en su panel.
      if (plano) {
        // offsetTop no cuenta la animación de entrada del panel; así la figura no da saltos.
        const centro = el.getBoundingClientRect().top + apoyo.offsetTop - el.offsetTop - vh * plano.alto;
        return { x: lado === 'dcha' ? x : 0, y: Math.min(1.5, Math.max(-1.3, 1 - (2 * centro) / vh)), e: pose.e * plano.e * (vw / vh < 1.35 ? 0.8 : 1), b: 1 };
      }
      return { x: lado === 'izq' ? -x : lado === 'dcha' ? x : 0, y: 0, e: pose.e * (vw / vh < 1.35 ? 0.72 : 0.9), b: 1 };
    }
    // En vertical, la figura ocupa el hueco que cada sección deja arriba.
    if (nombre === 'orbita') return { x: 0.1, y: 0.5 + (scrollY / vh) * 2, e: 0.52, b: 0.9 };
    // y baja la luz en cuanto el texto empieza a pasarle por encima.
    const { top } = el.getBoundingClientRect(), centro = top + vh * 0.25;
    const b = Math.min(1, Math.max(0.16, 1.15 + (top / vh) * 2.4));
    return { x: 0, y: Math.min(1.5, Math.max(1 - (2 * centro) / vh, -1.4)), e: pose.e * Math.min(0.62, (vw / vh) * 1.08), b };
  }

  // --- Estado ---
  let tiempo = 0, s = -1, brillo = 1, andando = false;
  const raton = { x: 0, y: 0, ox: 0, oy: 0, f: 0, of: 0, px: 0, py: 0 };
  const ondas = new Float32Array(12).fill(-99);
  let turno = 0;
  const lanzarOnda = (x, y) => { ondas.set([x, y, tiempo, 1], turno * 4); turno = (turno + 1) % 3; };

  // Posición continua en la secuencia: 2,4 es «de la escena 2 a la 3, al 40 %».
  function destino() {
    let i = 0, p = 0;
    for (let k = 1; k < escenas.length; k += 1) {
      const q = (vh * 0.98 - escenas[k].el.getBoundingClientRect().top) / (vh * 0.62);
      if (q <= 0) break;
      if (q < 1) { p = q; break; }
      i = k;
    }
    return Math.min(escenas.length - 1, i + p);
  }

  const enlazar = (indice, b) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.enableVertexAttribArray(indice);
    gl.vertexAttribPointer(indice, 4, gl.FLOAT, false, 0, 0);
  };

  function dibujar() {
    if (!W) return;
    if (s < 0 || quieto()) s = destino();
    const i = Math.min(escenas.length - 1, Math.floor(s)), j = Math.min(escenas.length - 1, i + 1);
    const p = s - i, m = suave(p);
    const A = escenas[i], B = escenas[j], la = lugar(A), lb = lugar(B);
    const mez = (a, b) => a + (b - a) * m;
    const x = mez(la.x, lb.x), y = mez(la.y, lb.y);

    // Detrás de los paneles grandes la figura baja la luz para dejar leer.
    let tapa = 1;
    for (const el of tapas) {
      const r = el.getBoundingClientRect();
      const cubre = Math.min(r.bottom, vh * 0.85) - Math.max(r.top, vh * 0.15);
      if (cubre > 0) tapa = Math.min(tapa, 1 - 0.62 * Math.min(1, cubre / (vh * 0.5)));
    }
    const luz = mez(la.b, lb.b) * tapa;
    brillo = andando ? brillo + (luz - brillo) * 0.12 : luz;

    gl.viewport(0, 0, W, H);
    gl.disable(gl.BLEND);
    gl.useProgram(aire.p);
    gl.disableVertexAttribArray(1);
    gl.disableVertexAttribArray(2);
    enlazar(0, triangulo);
    gl.uniform2f(aire.u.uRes, W, H);
    gl.uniform2f(aire.u.uLuz, x, y);
    gl.uniform3fv(aire.u.uTinte, A.color[0].map((v, k) => mez(v, B.color[0][k])));
    gl.uniform1f(aire.u.uT, tiempo % 600);
    gl.uniform1f(aire.u.uBrillo, brillo);
    gl.uniform1f(aire.u.uDesp, (scrollY / vh) * 0.35);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(puntos.p);
    enlazar(0, figuras[A.nombre]);
    enlazar(1, figuras[B.nombre]);
    enlazar(2, suerte);
    const { u } = puntos;
    gl.uniform1f(u.uTa, FIGURAS[A.nombre].tipo);
    gl.uniform1f(u.uTb, FIGURAS[B.nombre].tipo);
    gl.uniform3fv(u.uCa, A.color.flat());
    gl.uniform3fv(u.uCb, B.color.flat());
    gl.uniform3fv(u.uAg, agentes);
    gl.uniform1f(u.uP, p);
    gl.uniform1f(u.uT, tiempo);
    gl.uniform1f(u.uAsp, W / H);
    gl.uniform1f(u.uTam, (pequena ? 2.3 : 2.5) * dpr * Math.max(1, vh / 950));
    gl.uniform1f(u.uBrillo, brillo * (calidad < 1 ? 1.35 : 1));
    // Al entrar, las partículas llegan desde todas partes hasta formar la figura.
    gl.uniform4f(u.uPos, x, y, mez(la.e, lb.e), quieto() ? 0 : (1 - suave(tiempo / 2.1)) ** 2);
    const vaiven = (q) => q.y + q.v * Math.sin(tiempo * 0.38);
    gl.uniform3f(u.uGiro, mez(A.pose.x, B.pose.x) - raton.py * 0.16, mez(vaiven(A.pose), vaiven(B.pose)) + raton.px * 0.28, 0);
    gl.uniform3f(u.uRaton, raton.x, raton.y, raton.f);
    gl.uniform4fv(u.uOnda, ondas);
    gl.drawArrays(gl.POINTS, 0, Math.floor(N * calidad));
  }

  // --- Interacción ---
  const enPantalla = (e) => [(e.clientX / vw) * 2 - 1, 1 - (e.clientY / vh) * 2];
  addEventListener('pointermove', (e) => {
    [raton.ox, raton.oy] = enPantalla(e);
    raton.of = e.pointerType === 'mouse' ? 1 : 0;
  }, { passive: true });
  raiz.addEventListener('pointerleave', () => { raton.of = 0; });
  addEventListener('pointerdown', (e) => {
    if (!quieto() && !e.target.closest?.('a,button,input,select,label')) lanzarOnda(...enPantalla(e));
  }, { passive: true });

  // --- Bucle ---
  let anterior = 0, lentos = 0, cuadros = 0;
  function cuadro(ahora) {
    if (!andando) return;
    const real = (ahora - anterior) / 1000 || 0, dt = Math.min(0.05, real);
    anterior = ahora;
    tiempo += dt;
    const k = 1 - Math.exp(-dt * 8);
    raton.x += (raton.ox - raton.x) * k;
    raton.y += (raton.oy - raton.y) * k;
    raton.px += (raton.ox - raton.px) * k * 0.4;
    raton.py += (raton.oy - raton.py) * k * 0.4;
    raton.f += (raton.of - raton.f) * k;
    s += (destino() - s) * (1 - Math.exp(-dt * 7));
    dibujar();
    // Si el equipo va justo, menos partículas y menos resolución, en dos pasos.
    if (calidad > 0.3 && real < 0.5) {
      cuadros += 1;
      if (real > 0.03) lentos += 1;
      if (cuadros === 120) {
        if (lentos > 60) { calidad *= 0.55; medir(); }
        cuadros = lentos = 0;
      }
    }
    requestAnimationFrame(cuadro);
  }
  function decidir() {
    const debe = !document.hidden && !quieto();
    if (debe && !andando) {
      andando = true;
      anterior = performance.now();
      requestAnimationFrame(cuadro);
    } else if (!debe) andando = false;
  }
  document.addEventListener('visibilitychange', decidir);
  new ResizeObserver(() => { medir(); if (!andando) dibujar(); }).observe(lienzo);
  addEventListener('scroll', () => { if (!andando) dibujar(); }, { passive: true });
  alCambiarMovimiento(() => { raton.f = 0; decidir(); dibujar(); });
  lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); andando = false; raiz.classList.add('sin-fondo'); });

  medir();
  if (quieto()) tiempo = 5;
  dibujar();
  decidir();
}
