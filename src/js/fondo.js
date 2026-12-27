// Fondo vivo. En un plató la pantalla croma se sustituye por otra imagen;
// aquí el verde se sustituye por una pantalla de puntos generada en directo.
//
// Dos pasadas de WebGL:
//  1. Un campo de ruido que fluye (fbm con deformación de dominio), calculado
//     una vez por celda en una textura pequeña. Es barato: unos pocos miles de
//     texeles por fotograma.
//  2. Por cada píxel, un punto de semitono cuyo tamaño y color dependen del
//     campo, con una luz suave debajo, el puntero como lente y ondas al tocar.
//
// Solo se dibuja mientras alguna zona con fondo vivo está en pantalla.

import { quieto, alCambiarMovimiento } from './movimiento.js?v=5d1d3fe94b';

const VERTICES = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

const PRECISION = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;

const CAMPO = PRECISION + `
uniform float uT;
uniform float uDesp;
uniform float uEsc;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1.,0.)),u.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);
  for(int i=0;i<5;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,gl_FragCoord.y-uDesp)*uEsc;
  float t=uT;
  vec2 q=vec2(fbm(p+vec2(0.,t*.07)),fbm(p+vec2(5.2,1.3)-t*.06));
  vec2 r=vec2(fbm(p+3.2*q+vec2(1.7,9.2)+t*.05),fbm(p+3.2*q+vec2(8.3,2.8)-t*.04));
  float f=fbm(p+2.6*r);
  gl_FragColor=vec4(smoothstep(.32,.82,f),0.,0.,1.);
}`;

const PANTALLA = PRECISION + `
uniform sampler2D uC;
uniform vec2 uCR;
uniform vec2 uP;
uniform float uCel;
uniform float uDpr;
uniform vec3 uR;
uniform vec4 uO[5];
uniform vec4 uZ[8];
uniform float uZf[8];
uniform vec2 uFoco;
uniform float uSesgo;
uniform float uBorde;
uniform float uT;
void main(){
  vec2 px=gl_FragCoord.xy;
  vec2 g=px/uCel;
  vec2 id=floor(g);
  vec2 lc=fract(g)-.5;
  vec2 ce=(id+.5)*uCel;
  float f=texture2D(uC,(id+.5)/uCR).r;
  float luz=texture2D(uC,g/uCR).r;

  vec2 dm=ce-uR.xy;
  float dd=length(dm);
  float radio=170.*uDpr;
  float lente=exp(-dd*dd/(radio*radio))*uR.z;

  float onda=0.,frente=0.;
  for(int i=0;i<5;i++){
    vec4 o=uO[i];
    float e=uT-o.z;
    if(e>0.&&e<3.4){
      float ra=e*440.*uDpr;
      float an=46.*uDpr;
      float x=(length(ce-o.xy)-ra)/an;
      float fin=(1.-e/3.4)*o.w;
      onda+=exp(-x*x)*fin;
      frente+=exp(-(x-1.)*(x-1.)*5.)*fin;
    }
  }

  // Un foco que sigue al titular a la vista y deriva despacio: la luz
  // siempre pasa por detrás de las letras grandes, en cualquier pantalla.
  vec2 foco=uFoco+uP.y*vec2(.06*sin(uT*.13),.05*cos(uT*.11));
  float sesgo=uSesgo*exp(-pow(length((ce-foco)/max(uP.x,uP.y)),2.)*4.);

  // Zonas de calma: la luz rodea los textos en vez de pasar por debajo.
  float calma=0.;
  for(int i=0;i<8;i++){
    vec4 z=uZ[i];
    vec2 cz=(z.xy+z.zw)*.5, hz=(z.zw-z.xy)*.5;
    float d=length(max(abs(ce-cz)-hz,0.));
    calma=max(calma,uZf[i]*(1.-smoothstep(0.,uBorde*uDpr,d)));
  }

  float v=(f+sesgo+lente*.62+onda)*(1.-.85*calma);
  luz*=1.-.85*calma;
  vec2 empuje=dd>0.?dm/dd*lente*.2:vec2(0.);
  float r=mix(.13,.47,smoothstep(.04,1.,v));
  float aa=1.3/uCel;
  float punto=smoothstep(r+aa,r-aa,length(lc-empuje));

  vec3 tinta=vec3(.027,.071,.043);
  vec3 apagado=vec3(.06,.115,.08);
  vec3 hondo=vec3(.04,.21,.115);
  vec3 croma=vec3(0.,.753,.294);
  vec3 claro=vec3(.36,.94,.56);
  vec3 magenta=vec3(1.,.24,.58);

  vec3 col=mix(apagado,hondo,smoothstep(.06,.3,v));
  col=mix(col,croma,smoothstep(.58,.95,v));
  col=mix(col,claro,smoothstep(.98,1.32,v));
  col=mix(col,magenta,clamp(frente*(1.-calma),0.,1.)*.9);

  vec2 uv=px/uP;
  float vineta=1.-smoothstep(.38,1.08,length((uv-.5)*vec2(1.2,1.)));
  vec3 fondo=tinta+croma*(.06*smoothstep(.2,1.,luz)+.08*lente*(1.-calma))+claro*.05*onda*(1.-calma);
  vec3 c=mix(fondo,col,punto);
  c=mix(tinta,c,.5+.5*vineta);
  gl_FragColor=vec4(c,1.);
}`;

const ONDAS = 5;

export function iniciarFondo() {
  const raiz = document.documentElement;
  // Lo crea este módulo: sin él no hay ningún hueco vacío en la página.
  const lienzo = document.createElement('canvas');
  lienzo.id = 'fondo';
  lienzo.setAttribute('aria-hidden', 'true');
  document.body.prepend(lienzo);
  const zonas = [...document.querySelectorAll('.croma')];
  const gl = lienzo.getContext('webgl', {
    alpha: false, antialias: false, depth: false, stencil: false,
    premultipliedAlpha: false, powerPreference: 'low-power',
  });
  if (!gl) { raiz.classList.add('sin-fondo'); return; }

  // --- Programas ---
  const compilar = (tipo, codigo) => {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, codigo);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const vertices = compilar(gl.VERTEX_SHADER, VERTICES);
  const programa = (codigo, nombres) => {
    const p = gl.createProgram();
    gl.attachShader(p, vertices);
    gl.attachShader(p, compilar(gl.FRAGMENT_SHADER, codigo));
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (const nombre of nombres) u[nombre] = gl.getUniformLocation(p, nombre);
    return { p, u };
  };
  const campo = programa(CAMPO, ['uT', 'uDesp', 'uEsc']);
  const pantalla = programa(PANTALLA, ['uC', 'uCR', 'uP', 'uCel', 'uDpr', 'uR', 'uO', 'uZ', 'uZf', 'uFoco', 'uSesgo', 'uBorde', 'uT']);
  const titulares = [document.querySelector('.portada h1'), document.querySelector('.contacto h2')];
  function foco() {
    for (const el of titulares) {
      const r = el?.getBoundingClientRect();
      if (r && r.bottom > 0 && r.top < innerHeight) return [(r.left + r.width * 0.72) * dpr, H - (r.top + r.height * 0.5) * dpr];
    }
    return [W * 0.75, H * 0.6];
  }

  // Textos que el fondo rodea, con cuánta calma pide cada uno.
  const CALMA = [
    ['.marca', 0.55], ['.cabecera nav', 0.55], ['.idiomas', 0.55], ['.lema', 0.9],
    ['.portada-lado', 0.9], ['.contacto-cuerpo > p', 0.9], ['.contacto-cuerpo > div', 0.9], ['.pie', 0.8],
  ].map(([sel, f]) => [document.querySelector(sel), f]);
  const zonasCalma = new Float32Array(32), fuerzaCalma = new Float32Array(8);
  function medirCalma() {
    const m = celdaCss < 12 ? 6 : 14;
    CALMA.forEach(([el, f], i) => {
      const r = el?.getBoundingClientRect();
      if (!r || !r.width) { zonasCalma.set([-1e5, -1e5, -1e5, -1e5], i * 4); fuerzaCalma[i] = 0; return; }
      zonasCalma.set([(r.left - m) * dpr, H - (r.bottom + m) * dpr, (r.right + m) * dpr, H - (r.top - m) * dpr], i * 4);
      fuerzaCalma[i] = f;
    });
  }

  // Un triángulo que cubre toda la pantalla.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  // Textura del campo y el framebuffer que la rellena.
  const textura = gl.createTexture();
  const fbo = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, textura);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  // --- Medidas ---
  let W = 0, H = 0, dpr = 1, celda = 12, celdaCss = 12, cols = 1, filas = 1;
  function medir() {
    const cw = lienzo.clientWidth, ch = lienzo.clientHeight;
    if (!cw || !ch) return false;
    dpr = Math.min(window.devicePixelRatio || 1, cw < 760 ? 1.75 : 2);
    if (cw * ch * dpr * dpr > 4.5e6) dpr = Math.sqrt(4.5e6 / (cw * ch));
    const w = Math.round(cw * dpr), h = Math.round(ch * dpr);
    celdaCss = cw < 600 ? 10 : 12;
    const c = celdaCss * dpr;
    if (w === W && h === H && c === celda) return true;
    W = w; H = h; celda = c;
    lienzo.width = W; lienzo.height = H;
    cols = Math.ceil(W / celda); filas = Math.ceil(H / celda);
    gl.bindTexture(gl.TEXTURE_2D, textura);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols, filas, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, textura, 0);
    return true;
  }

  // --- Estado del puntero y de las ondas ---
  const raton = { x: -1e4, y: -1e4, ox: -1e4, oy: -1e4, fuerza: 0, objetivo: 0, ultimo: -10 };
  const ondas = new Float32Array(ONDAS * 4).fill(-100);
  let siguienteOnda = 0, tiempo = 0;
  const lanzarOnda = (x, y, fuerza) => {
    ondas.set([x, y, tiempo, fuerza], siguienteOnda * 4);
    siguienteOnda = (siguienteOnda + 1) % ONDAS;
  };

  function dibujar() {
    const desp = quieto() ? 0 : (scrollY * dpr * 0.35) / celda;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, cols, filas);
    gl.useProgram(campo.p);
    gl.uniform1f(campo.u.uT, tiempo * 1.9);
    gl.uniform1f(campo.u.uDesp, desp);
    gl.uniform1f(campo.u.uEsc, 0.052 * (celdaCss / 12));
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.useProgram(pantalla.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, textura);
    gl.uniform1i(pantalla.u.uC, 0);
    gl.uniform2f(pantalla.u.uCR, cols, filas);
    gl.uniform2f(pantalla.u.uP, W, H);
    gl.uniform1f(pantalla.u.uCel, celda);
    gl.uniform1f(pantalla.u.uDpr, dpr);
    gl.uniform3f(pantalla.u.uR, raton.x, raton.y, raton.fuerza);
    gl.uniform4fv(pantalla.u.uO, ondas);
    medirCalma();
    gl.uniform4fv(pantalla.u.uZ, zonasCalma);
    gl.uniform1fv(pantalla.u.uZf, fuerzaCalma);
    gl.uniform2fv(pantalla.u.uFoco, foco());
    gl.uniform1f(pantalla.u.uSesgo, celdaCss < 12 ? 0.55 : 0.28);
    gl.uniform1f(pantalla.u.uBorde, celdaCss < 12 ? 16 : 64);
    gl.uniform1f(pantalla.u.uT, tiempo);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // --- Interacción ---
  const interactivo = 'a,button,input,select,textarea,label,summary,[role=group]';
  addEventListener('pointermove', (e) => {
    if (quieto()) return;
    raton.ox = e.clientX * dpr;
    raton.oy = H - e.clientY * dpr;
    raton.objetivo = 1;
    raton.ultimo = tiempo;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { raton.objetivo = 0; });
  addEventListener('pointerdown', (e) => {
    if (quieto() || !e.target.closest?.('.croma') || e.target.closest(interactivo)) return;
    lanzarOnda(e.clientX * dpr, H - e.clientY * dpr, 1);
    raton.ultimo = tiempo;
  }, { passive: true });

  // --- Bucle: solo mientras se ve alguna zona con fondo vivo ---
  const enVista = new Set();
  let andando = false, anterior = 0, proximaSola = 2.5;
  function cuadro(ahora) {
    if (!andando) return;
    const dt = Math.min(0.05, (ahora - anterior) / 1000 || 0);
    anterior = ahora;
    tiempo += dt;

    // El puntero llega con suavidad y se apaga si se queda quieto.
    if (tiempo - raton.ultimo > 1.6) raton.objetivo = 0;
    const k = 1 - Math.exp(-dt * 9);
    raton.x = raton.fuerza < 0.01 ? raton.ox : raton.x + (raton.ox - raton.x) * k;
    raton.y = raton.fuerza < 0.01 ? raton.oy : raton.y + (raton.oy - raton.y) * k;
    raton.fuerza += (raton.objetivo - raton.fuerza) * (1 - Math.exp(-dt * 4));

    // Si nadie toca nada, de vez en cuando sale una onda sola.
    if (tiempo > proximaSola && tiempo - raton.ultimo > 5) {
      lanzarOnda(W * (0.35 + Math.random() * 0.6), H * (0.25 + Math.random() * 0.6), 0.7);
      proximaSola = tiempo + 6 + Math.random() * 4;
    }

    dibujar();
    requestAnimationFrame(cuadro);
  }
  function decidir() {
    const debe = enVista.size > 0 && !document.hidden && !quieto();
    if (debe && !andando) { andando = true; anterior = performance.now(); requestAnimationFrame(cuadro); }
    else if (!debe) andando = false;
  }
  const observador = new IntersectionObserver((entradas) => {
    for (const e of entradas) e.isIntersecting ? enVista.add(e.target) : enVista.delete(e.target);
    decidir();
  });
  zonas.forEach((z) => observador.observe(z));
  document.addEventListener('visibilitychange', decidir);
  new ResizeObserver(() => { medir(); if (!andando) dibujar(); }).observe(lienzo);
  addEventListener('scroll', () => { if (!andando && enVista.size) dibujar(); }, { passive: true });

  lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); andando = false; raiz.classList.replace('con-fondo', 'sin-fondo'); });

  // Quieta: un fotograma fijo. Al activarla, arranca con una onda.
  alCambiarMovimiento(() => {
    if (quieto()) { raton.fuerza = raton.objetivo = 0; ondas.fill(-100); }
    else lanzarOnda(W * 0.72, H * 0.42, 1);
    decidir();
    dibujar();
  });

  medir();
  if (quieto()) tiempo = 7; else lanzarOnda(W * 0.72, H * 0.42, 1);
  dibujar();
  raiz.classList.add('con-fondo');
}
