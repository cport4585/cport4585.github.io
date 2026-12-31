# Guía para agentes

Portfolio de Aitor Portales Crespí, publicado con GitHub Pages en https://cport4585.github.io desde la raíz de `main`. Lee este archivo y `.agent/engram.md` antes de tocar nada.

* Habla en **castellano**, breve y claro. Los archivos nuevos se nombran en castellano.
* Nada destructivo sin confirmación. Trabaja en una rama y fusiona en `main` cuando esté probado.

| Ruta | Qué contiene |
| --- | --- |
| `index.html` | Toda la página |
| `cv.pdf` | El mismo CV que entrega Aitor en mano, sin el teléfono ni la fecha de nacimiento |
| `src/css/estilo.css` | Todos los estilos, con los colores del modo claro y del oscuro |
| `src/js/pagina.js` | Botón de claro y oscuro, visores de fotos (`data-visor`), interruptores de dos imágenes y vídeos |
| `src/img/` | Foto de Aitor, fotos del N22 y de las prácticas de clase (monitores, netbook y sobremesa), capturas de los proyectos e iconos |
| `src/video/` | Vídeos de los proyectos, sin sonido y en bucle. Su primera imagen está en `src/img/` con el mismo nombre |
| `herramientas/versionar.py` | Pone versión a los estilos, al código y a las fotos |
| `.agent/` | Memoria y recetas |

## Antes de publicar
1. Mira la página en móvil (360 y 390 px) y en ordenador.
2. Ejecuta `python3 herramientas/versionar.py`.
3. Mira `git status`: las capturas de prueba no se suben.
