# Guía para agentes

Este repositorio es el portfolio web de Aitor Portales Crespí, publicado con GitHub Pages en https://cport4585.github.io desde la raíz de `main`. Lee este archivo y, después, `.agent/engram.md` antes de tocar nada.

## Trato y estilo
* Habla siempre en **castellano**, breve y claro.
* Los archivos nuevos se nombran en castellano.
* Nada destructivo sin confirmación. Trabaja en una rama y fusiona en `main` cuando esté probado.

## Mapa del proyecto
| Ruta | Qué contiene |
| --- | --- |
| `index.html` | Toda la página, con los textos en español |
| `src/js/configuracion.js` | **Nombre y enlace del proyecto principal.** Es el único sitio donde se cambian |
| `src/js/textos.js` | Traducción al inglés y textos de las demostraciones en los dos idiomas |
| `src/js/idioma.js` | Selector de idioma y enlaces para escribir (Gmail o aplicación de correo) |
| `herramientas/versionar.py` | Pone versión a estilos, módulos e imágenes `.webp` |
| `src/js/movimiento.js` | Parar y reactivar las animaciones |
| `src/js/main.js` | Arranca todo; cabecera, botón de animación y copiar el correo |
| `src/js/fondo.js` | Motor del mundo 3D: cámara, luz, transiciones, puntero |
| `src/js/figuras.js` | Figuras que forman las partículas |
| `src/js/colores.js` | El color de cada uno de los 8 agentes |
| `src/js/demo-agentes.js` | Mesa de edición con el planificador y los 8 agentes |
| `src/js/demo-instalador.js` | Simulación del instalador de Arch Linux |
| `src/js/demos.js` | Demostraciones pequeñas |
| `src/js/escritorios.js` | Dibujos de escritorios |
| `src/css/` | `variables`, `base`, `secciones` y `demos` |
| `src/fuentes/`, `src/img/` | Tipografías propias, imagen para redes, iconos y captura de ClipReactor |
| `.agent/engram.md` | Memoria: normas, decisiones y estado |
| `.agent/skills/` | Recetas: probar en local y redactar textos |
| `.agent/specs/` | Diseño de la web actual |

## Antes de publicar
1. Pasa la revisión de `.agent/skills/testeo_local.md`.
2. Si cambian el titular o la portada, regenera `src/img/compartir.png` (1200 x 630).
3. Ejecuta `python3 herramientas/versionar.py`. Pone la misma versión a todos los estilos, módulos e imágenes para que nadie reciba la página nueva con archivos viejos guardados en su navegador. Con `--comprobar` avisa si falta hacerlo.
4. Mira `git status` antes de confirmar: las capturas de prueba no se suben.

## Al terminar
Actualiza `.agent/engram.md` si cambia una norma, una decisión o el estado del proyecto.
