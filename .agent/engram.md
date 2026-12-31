# Memoria del proyecto

## Normas vigentes
1. **La web es solo de Aitor Portales Crespí.** Hay una única versión, con su nombre, sus datos y su correo.
2. **Sin compilar y sin dependencias.** HTML, CSS y JavaScript (módulos ES) tal cual los sirve GitHub Pages. Nada de NPM, bibliotecas ni peticiones a otros servidores.
3. **Contenido verificado.** No se inventan cifras, clientes ni testimonios. Lo que enseña datos de ejemplo lleva la palabra «Simulación» (`<span class="demo">`), sin frases que lo expliquen: mesa de agentes, instalador, buscador y nube. El conector RJ45 no la lleva, porque el orden de los hilos es el real.
4. **Privacidad.** La web y el repositorio son públicos: ni edad, ni teléfono, ni dirección, ni centro de estudios, ni nombres de negocios, clientes, creadores o cuentas de redes sociales, ni enlaces a repositorios privados. Contacto: el correo de la web y GitHub (`cport4585`).
5. **Dos idiomas.** Abre en castellano. Cada texto con `data-t`, `data-t-aria` o `data-t-alt` en `index.html` necesita su traducción en `src/js/textos.js`.
6. **Accesible.** Todo se maneja con teclado, contraste AA y un botón para parar las animaciones. Sin sonido.
7. **Textos escritos como una persona.** Ver `.agent/skills/redaccion_personal.md`.

## Contenido
* **Enfoque:** la web acompaña a su CV para trabajar en tiendas y talleres de informática. Primero va lo de taller (Lenovo N22, reparación, redes y webs) y después lo de programar.
* **Titular (h1):** «Técnico informático en formación». No lleva el nombre, por petición suya; el nombre está en la cabecera, el pie, el `<title>` y las etiquetas para compartir.
* **Idiomas:** castellano y catalán, inglés B1-B2 y alemán A1. **Disponibilidad:** mañanas, fines de semana y festivos. Vive en Mallorca; no se dice el pueblo.
* **Correo:** `aitorp2009@gmail.com`. En el ordenador se abre Gmail y en el móvil la aplicación de correo (`idioma.js`), porque `mailto:` dejaba una pestaña «Sin título» en los navegadores sin aplicación asociada.
* **Webs:** la del colegio de Menorca la hizo con un compañero en las prácticas; la de la clínica dental es una propuesta suya. Sin nombres ni enlaces.
* **ClipReactor** es el proyecto principal. Usa Git para comprobar lo que cambia cada agente, no para guardar los cambios. Los agentes de la demostración salen de su código; el respaldo solo aparece cuando hay un fallo.
* **Captura real de ClipReactor** (`src/img/panel-clipreactor*.webp`). Los textos privados no están desenfocados: se borraron y se pintó un desenfoque falso encima. No subir nunca la captura original y, si se cambia, repetir ese método.
* **Sin comparaciones con trabajo a mano ni con equipos humanos** en ClipReactor: Aitor no quiere mostrar esa información.
* **«Con qué trabajo» es una tabla con rayas.** Se probó en dos columnas y prefirió la tabla.

## Decisiones técnicas y de diseño
* **Un mundo 3D detrás de toda la página.** Detalle en `.agent/specs/mundo_3d.md`. Base casi negra, un color por proyecto (`COLOR` en `fondo.js`, los mismos que `--acento` en `variables.css`) y uno por agente (`colores.js`). El rojo se reserva para los fallos.
* **La animación está activa siempre desde el principio**, por petición expresa, también si el sistema pide menos movimiento. A cambio hay un botón fijo para pararla y la elección se recuerda.
* **Calidad adaptable:** si el equipo va justo, `fondo.js` baja solo el número de partículas y la resolución. Sin WebGL queda un fondo oscuro.
* **Tipografía:** Archivo, con anchura variable, y Martian Mono solo para código. Las dos están en el repositorio con su licencia.
* **La mesa de agentes se calcula entera a partir del instante `t`.** Por eso se puede avanzar, retroceder y provocar fallos sin estados intermedios.
* El HTML está escrito en castellano y el JS lo traduce al inglés; sin JS se ve en castellano.
* **Los archivos van con versión (`?v=`).** Se publicó una vez sin ella y se vio la página nueva con los estilos viejos. Por eso existe `herramientas/versionar.py`.
* **Lo que delata a una web generada, fuera** (revisado con las skills `frontend-design`, UI/UX Pro Max y TasteSkill): un único verde sobre negro, texto que entra deslizándose, etiquetas encima de los títulos y cifras repetidas. Tampoco más de tres secciones seguidas con texto a un lado y figura al otro.
* **Esquinas:** `--r` en lo que se pulsa, `--r-medio` en lo que se mira y `--r-panel` en los paneles.

## Estado
* Web rediseñada en diciembre de 2026. La versión anterior está en la rama `version-anterior`.
* **Pendiente:** rellenar el enlace del proyecto principal en `src/js/configuracion.js` cuando su repositorio sea público.
