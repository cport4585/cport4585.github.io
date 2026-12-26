---
name: testeo_local
description: Probar la web en local antes de publicarla
---

# Probar en local
Los módulos de JavaScript no funcionan abriendo el archivo directamente. Hay que servirlo:

```bash
python3 -m http.server 8000
```

Después, abre `http://localhost:8000`. Con `?lang=en` o `?lang=es` se fuerza el idioma.

## Qué revisar
1. Móvil (360 y 390 px), tableta (820 px) y escritorio (1440 px), en los dos idiomas.
2. Todas las demostraciones, también solo con teclado y con las animaciones desactivadas.
3. Que la consola no muestre errores.
4. Que no se haya colado nada de lo que prohíbe la norma de privacidad.
