# Memoria del proyecto

## Normas vigentes
1. **Sin compilar y sin dependencias.** HTML, CSS y JavaScript (módulos ES) tal cual los sirve GitHub Pages. Nada de NPM, bibliotecas ni peticiones a otros servidores.
2. **Contenido verificado.** No se inventan cifras, clientes ni testimonios. Toda simulación lleva una nota visible que dice que lo es.
3. **Privacidad.** La web y el repositorio son públicos: ni edad, ni teléfono, ni dirección, ni centro de estudios, ni nombres de su tienda, clientes, creadores o cuentas de redes sociales, ni enlaces a repositorios privados. Contacto: el correo de la web y GitHub (`cport4585`).
4. **Dos idiomas.** Cada texto con `data-t` en `index.html` necesita su traducción en `src/js/textos.js`.
5. **Accesible.** Todo se maneja con teclado, contraste AA y sin animaciones para quien las desactiva. Sin sonido.

## Decisiones
* **Dirección visual «croma» (diciembre de 2026).** El verde de los platós de vídeo une el proyecto principal con la terminal. Tinta casi negra y blanco de apoyo. El magenta se reserva para fallos y avisos. Sustituye a la estética neón anterior.
* **Tipografía:** Archivo, con anchura variable, y Martian Mono solo para código. Las dos están en el repositorio con su licencia.
* **La mesa de agentes se calcula entera a partir del instante `t`.** Por eso se puede avanzar, retroceder y provocar fallos sin estados intermedios.
* **Los 8 agentes de la demo son los de verdad** (carpeta `clipreactor/agents/` de ClipReactor). El respaldo solo aparece cuando hay un fallo. Los tiempos son ilustrativos, y así lo dice la página.
* **El titular (h1) no lleva el nombre**, por petición suya. El nombre aparece en la marca, el pie, el `<title>` y las etiquetas para compartir, pero no en el titular grande ni en la imagen de redes. El h1 dice el rol: «Desarrolladora de software».
* El contenido sale de su CV (`src/js/textos.js` tiene las dos versiones). Inglés C1, alemán B1. Correo: `ireportales@gmail.com`.
* Se retiraron la terminal, el monitor con datos falsos, el sonido, el cursor propio y la práctica de clase.

## Estado
* Web rediseñada en diciembre de 2026. La versión anterior está en la rama `version-anterior`.
* El proyecto principal se llama ClipReactor. Usa Git para comprobar lo que cambia cada agente, no para guardar los cambios.
* **Pendiente:** rellenar el enlace del proyecto principal en `src/js/configuracion.js` cuando su repositorio sea público.
