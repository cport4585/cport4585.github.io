# Mundo 3D (en curso, sin publicar)

**Petición:** que toda la web impresione, no solo la portada. Animada desde que se entra, sin pulsar nada y sin fondos planos en ninguna sección.

**Idea:** un único lienzo WebGL fijo con miles de partículas que forman una figura por sección y se transforman al bajar.

## Hecho
* `src/js/figuras.js`: las figuras.
* `src/js/fondo.js`: motor nuevo, escenas, cámara, luz, puntero, ondas y calidad adaptable. Sin probar todavía.

## Falta
1. `index.html`: poner `data-figura` y `data-lado` en cada sección, y `data-tapa` en los paneles anchos (mesa, detalle del proyecto e instalador).
   Orden: orbita (portada), carriles (principal), criba (método, dcha), capas (instalador, dcha), moneda (finanzas, izq), barras (tiendas, dcha), anuncios (MCP, izq), lupa (buscador, dcha), nube (nube, izq), gigas (N22, dcha), terminal (herramientas, izq), terreno (contacto).
2. Separar buscador y monitor de la nube en dos escenas propias.
3. Portada a pantalla completa, con ClipReactor y sus cifras a la vista.
4. CSS oscuro en toda la página: fuera los fondos blancos y grises. En móvil, un hueco arriba en cada sección para la figura.
5. Animación activa por defecto para todo el mundo, con un botón fijo y discreto para pararla. Cambiar la clave guardada a `animacion`.
6. Aparición suave de los bloques al bajar.
7. Pruebas en móvil y escritorio, los dos idiomas, contraste y consola. Después `herramientas/versionar.py`, fusionar en `main` y comprobar la publicación.
