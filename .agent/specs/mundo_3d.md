# Diseño de la web actual: el mundo 3D

**Objetivo:** que en diez segundos quede claro quién es Aitor, qué construye y cuál es su mejor proyecto, y que toda la página impresione, no solo la portada.

**Idea:** un único lienzo WebGL fijo detrás de todo. Miles de partículas forman una figura en cada sección y se convierten en la siguiente al bajar. Ninguna sección tiene fondo propio; solo los paneles, para leer bien.

| Sección | Figura | Demostración |
| --- | --- | --- |
| Portada | `disco`: un disco duro abierto | |
| Lenovo N22 | `gigas`: 30 GB | Elegir sistema |
| Taller y redes | `orbita`: un núcleo y 8 equipos | Conector RJ45, T568B o T568A |
| Páginas web | `ventana` de un navegador | |
| ClipReactor | `carriles`: 8 líneas de trabajo | Mesa de agentes, con fallos, y captura real del panel |
| Cómo trabajo | `criba`: del caos al orden | Elegir entre dos respuestas |
| Instalador de Arch | `capas` del sistema | Instalador simulado |
| Buscador | `lupa` | Búsqueda en directo |
| Nube | `nube` | Aviso cuando hay hueco |
| Herramientas | `terminal` | |
| Contacto | `terreno` | |

## Composiciones
Por defecto, el texto va a un lado y la figura al otro (`data-lado`). Para que no se repita, dos secciones usan `data-plano`, y su figura va apoyada en su panel (`PLANO` en `fondo.js`, estilos en `secciones.css`). Solo cambia a partir de 980 px; en vertical todas empiezan con la figura.

| `data-plano` | Sección | Cómo es |
| --- | --- | --- |
| `centro` | Nube | Nube arriba y todo centrado debajo |
| `cruz` | Lenovo N22 | Titular a lo ancho, portátil grande y texto al lado |

Los paneles se enderezan en 3D al entrar en pantalla, solo con CSS. El texto no se mueve.

## Añadir una sección
1. En `index.html`, `<section class="escena banda" data-figura="..." data-lado="izq|dcha">` con el contenido dentro de `.columna`.
2. La figura, en `src/js/figuras.js`, y su postura, en `POSE` de `src/js/fondo.js`.
3. `data-tapa` en un panel ancho baja la luz de las partículas que tiene detrás.
