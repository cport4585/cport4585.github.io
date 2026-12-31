#!/usr/bin/env python3
"""Pone la misma versión (?v=...) a todos los estilos, módulos e fotos.

GitHub Pages deja que el navegador guarde cada archivo unos minutos. Sin
versión, alguien puede recibir la página nueva con los estilos viejos. La
versión sale del contenido: si algo cambia, cambian todas las direcciones.

  python3 herramientas/versionar.py              actualiza la versión
  python3 herramientas/versionar.py --comprobar  avisa si está sin actualizar
"""
import hashlib
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
ARCHIVOS = [RAIZ / 'index.html', *sorted((RAIZ / 'src/css').glob('*.css')), *sorted((RAIZ / 'src/js').glob('*.js'))]
IMAGENES = [RAIZ / 'src/img/aitor.jpg', *sorted((RAIZ / 'src/img').glob('*.webp')), *sorted((RAIZ / 'src/video').glob('*.mp4'))]
REFERENCIA = re.compile(r'''((?:href|src|srcset|poster)="src/(?:css|js|img|video)/[\w-]+\.(?:css|js|webp|jpg|mp4)|from '\./[\w-]+\.js)(?:\?v=\w+)?''')

limpios = {a: REFERENCIA.sub(r'\1', a.read_text('utf-8')) for a in ARCHIVOS}
version = hashlib.sha256('\0'.join(limpios.values()).encode() + b''.join(i.read_bytes() for i in IMAGENES)).hexdigest()[:10]
atrasados = []
for archivo, limpio in limpios.items():
    nuevo = REFERENCIA.sub(rf'\1?v={version}', limpio)
    if nuevo != archivo.read_text('utf-8'):
        atrasados.append(archivo.relative_to(RAIZ).as_posix())
        if '--comprobar' not in sys.argv:
            archivo.write_text(nuevo, 'utf-8')

if atrasados and '--comprobar' in sys.argv:
    sys.exit('Falta ejecutar herramientas/versionar.py: ' + ', '.join(atrasados))
print('Versión', version)
