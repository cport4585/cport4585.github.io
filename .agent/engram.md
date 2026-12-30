# Memoria del proyecto

## Normas vigentes
1. **Sin compilar y sin dependencias.** HTML, CSS y JavaScript (módulos ES) tal cual los sirve GitHub Pages. Nada de NPM, bibliotecas ni peticiones a otros servidores.
2. **Contenido verificado.** No se inventan cifras, clientes ni testimonios. Lo que enseña datos de ejemplo o simulados lleva la palabra «Simulación» (`<span class="demo">`) en su panel, no una frase explicativa: las frases largas del tipo «Simulación en el navegador. No instala nada…» se retiraron en diciembre de 2026 porque sonaban a texto generado. Llevan marca: mesa de agentes, instalador, tiendas, MCP, buscador y nube.
3. **Privacidad.** La web y el repositorio son públicos: ni edad, ni teléfono, ni dirección, ni centro de estudios, ni nombres de su tienda, clientes, creadores o cuentas de redes sociales, ni enlaces a repositorios privados. Contacto: el correo de la web y GitHub (`cport4585`).
4. **Dos idiomas.** Cada texto con `data-t` en `index.html` necesita su traducción en `src/js/textos.js`.
5. **Accesible.** Todo se maneja con teclado, contraste AA y un botón para parar las animaciones. Sin sonido.

## Decisiones
* **Un mundo 3D detrás de toda la página (diciembre de 2026).** Sustituye al verde plano y al fondo de puntos de luz, que solo estaba en la portada. Detalle en `.agent/specs/mundo_3d.md`. Base casi negra, un color de luz por proyecto (`COLOR` en `fondo.js`, los mismos que `--acento` en `variables.css`) y uno por agente (`colores.js`). El rojo se reserva para los fallos.
* **La animación está activa siempre desde el principio**, por petición expresa, también si el sistema pide menos movimiento. A cambio hay un botón fijo para pararla y la elección se recuerda.
* **Calidad adaptable:** si el equipo va justo, `fondo.js` baja solo el número de partículas y la resolución. Sin WebGL queda un fondo oscuro con brillo verde.
* **Tipografía:** Archivo, con anchura variable, y Martian Mono solo para código. Las dos están en el repositorio con su licencia.
* **La mesa de agentes se calcula entera a partir del instante `t`.** Por eso se puede avanzar, retroceder y provocar fallos sin estados intermedios.
* **Los 8 agentes de la demo son los de verdad** (carpeta `clipreactor/agents/` de ClipReactor). El respaldo solo aparece cuando hay un fallo. Los tiempos son ilustrativos, y así lo dice la página.
* **El titular (h1) no lleva el nombre**, por petición suya. El nombre aparece en la marca, el pie, el `<title>` y las etiquetas para compartir, pero no en el titular grande ni en la imagen de redes. El h1 dice el rol: «Desarrolladora de software».
* **Dos perfiles, un comando (`herramientas/perfil.py`).** La web puede firmarse como **Aitor Portales Crespí** (abre en castellano) o como **Irene Portales Crespí** (abre en inglés). El script cambia el nombre, las palabras con género del castellano, el correo, el idioma por defecto y las etiquetas para compartir; la ida y vuelta deja los archivos idénticos. Tras cambiarlo hay que regenerar `src/img/compartir.png` y ejecutar `versionar.py`. **Activo ahora: aitor.** El estado de Irene está guardado en la rama `version-irene`.
* El cuerpo del HTML está escrito en castellano y el JS lo traduce al inglés; sin JS se ve en castellano.
* El contenido sale de su CV (`src/js/textos.js` tiene las dos versiones). Inglés C1; alemán B1 de comprensión y A2 al hablar y escribir. Correo: `ireportales@gmail.com`.
* Se retiraron la terminal, el monitor con datos falsos, el sonido, el cursor propio y la práctica de clase.

* **Los archivos van con versión (`?v=`).** En diciembre de 2026 se publicó sin ella y se vio la página nueva con los estilos viejos: una franja blanca y ningún fondo. Por eso existe `herramientas/versionar.py`.

* **Revisión con la skill `frontend-design` (diciembre de 2026).** Se quitó lo que delata a una web generada: un único verde sobre negro, bloques que entran deslizándose, etiquetas encima de los títulos y cifras repetidas. No volver a ponerlo.
* **Revisión con las skills UI/UX Pro Max y TasteSkill (diciembre de 2026).** Aplicado: tres composiciones nuevas para romper la fila de secciones iguales (`data-plano` en `index.html`, `PLANO` en `fondo.js`), cabecera fija que marca la sección, aspa y visto además del color, respuesta al pulsar y una escala de esquinas (`--r`, `--r-medio`, `--r-panel`). Regla: no poner más de tres secciones seguidas con texto a un lado y figura al otro.
  Descartado a propósito: un solo color para toda la web (aquí cada proyecto tiene el suyo), respetar siempre «menos movimiento» (petición expresa; está el botón), texto que entra deslizándose y la estructura de página de documentación que proponía el buscador de UI/UX Pro Max.
* **El documento del N22 también va por perfil** (`n22` en `perfil.py`): cada uno enlaza el suyo.
* **Trayectoria, idiomas y disponibilidad son de cada persona** y viven en `herramientas/perfil.py`. No mezclar los de un perfil con los del otro.

* **«Con qué trabajo» se queda como tabla con rayas.** Se probó en dos columnas y prefirió la tabla.
* **El correo abre Gmail en el ordenador y la aplicación de correo en el móvil** (`idioma.js`). `mailto:` dejaba una pestaña «Sin título» cuando el navegador no tiene ninguna aplicación asociada.
* **Captura real de ClipReactor** (`src/img/panel-clipreactor*.webp`). Los títulos, notas y rutas no están desenfocados: se borraron y se pintó un desenfoque falso encima. No subir nunca la captura original. Si se cambia, repetir ese método.

* **«En seis semanas ha publicado lo mismo que yo en un año».** La cifra a mano (unas 800 publicaciones desde noviembre de 2025) la dio Aitor. La API de Whop no deja contar los envíos de Content Rewards; solo se comprobó que hay actividad desde diciembre de 2025. Se compara publicación con publicación, no con un equipo de editores, porque no hay datos fiables de cuánto tarda un editor. Va por perfil (`ritmo` en `perfil.py`): en el de Irene se oculta.

## Estado
* Web rediseñada en diciembre de 2026. La versión anterior está en la rama `version-anterior`.
* El proyecto principal se llama ClipReactor. Usa Git para comprobar lo que cambia cada agente, no para guardar los cambios.
* **Pendiente:** rellenar el enlace del proyecto principal en `src/js/configuracion.js` cuando su repositorio sea público.
