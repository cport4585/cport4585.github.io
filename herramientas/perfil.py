#!/usr/bin/env python3
"""Cambia el perfil de la web: quién la firma y en qué idioma abre.

    python3 herramientas/perfil.py aitor
    python3 herramientas/perfil.py irene
    python3 herramientas/perfil.py            (dice cuál está puesto)

Toca el nombre, las palabras con género del castellano, el correo, el idioma
por defecto y las etiquetas para compartir. Se puede ir y volver las veces que
haga falta. Después hay que regenerar la imagen de compartir y ejecutar
herramientas/versionar.py.
"""
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent

PERFILES = {
    'aitor': {
        'nombre': 'Aitor Portales Crespí',
        'rol': 'Desarrollador',          # castellano, masculino
        'dueno': 'Soy su único dueño.',
        'correo': 'ireportales@gmail.com',
        'idioma': 'es',
    },
    'irene': {
        'nombre': 'Irene Portales Crespí',
        'rol': 'Desarrolladora',         # castellano, femenino
        'dueno': 'Soy su única dueña.',
        'correo': 'ireportales@gmail.com',
        'idioma': 'en',
    },
}

# Textos que dependen del idioma en el que abre la web (los leen los buscadores
# y las redes sociales, que no ejecutan el selector de idioma).
DESCRIPCION = {
    'es': 'Diseño, construyo y mantengo mi propio software con asistentes de IA: sistemas multiagente, automatización, integraciones con API y herramientas de Linux. Palma de Mallorca.',
    'en': 'I design, build and maintain my own software with AI assistants: multi-agent systems, automation, API integrations and Linux tools. Palma de Mallorca, Spain.',
}
OG_DESC = {
    'es': 'Ocho agentes de IA que convierten una idea en un vídeo publicado, un instalador de Arch Linux y más software propio.',
    'en': 'Eight AI agents that turn an idea into a published video, an Arch Linux installer, and more software I have built.',
}


def cambios(p):
    rol, nombre, correo, idioma = p['rol'], p['nombre'], p['correo'], p['idioma']
    pila = nombre.split()[0]
    rol_min = rol.lower()
    titulo = {
        'es': f'{nombre}, {rol_min} de sistemas multiagente y automatización',
        'en': f'{nombre}, developer of multi-agent systems and automation',
    }[idioma]
    og_titulo = {'es': f'{rol} de software: IA, automatización y Linux',
                 'en': 'Software developer: AI, automation and Linux'}[idioma]
    og_alt = {'es': f'{rol} de software. Sistemas multiagente, automatización y herramientas de Linux.',
              'en': 'Software developer. Multi-agent systems, automation and Linux tools.'}[idioma]
    otro = 'es_ES' if idioma == 'en' else 'en_GB'
    nota = {'es': 'Castellano por defecto', 'en': 'Inglés por defecto'}[idioma]
    return {
        'index.html': [
            (r'<html lang="[^"]*">', f'<html lang="{idioma}">'),
            (r'<title>[^<]*</title>', f'<title>{titulo}</title>'),
            (r'<meta name="description" content="[^"]*">',
             f'<meta name="description" content="{DESCRIPCION[idioma]}">'),
            (r'<meta property="og:site_name" content="[^"]*">',
             f'<meta property="og:site_name" content="{nombre}">'),
            (r'<meta property="og:title" content="[^"]*">',
             f'<meta property="og:title" content="{og_titulo}">'),
            (r'<meta property="og:description" content="[^"]*">',
             f'<meta property="og:description" content="{OG_DESC[idioma]}">'),
            (r'<meta property="og:image:alt" content="[^"]*">',
             f'<meta property="og:image:alt" content="{og_alt}">'),
            (r'<meta property="og:locale" content="[^"]*">',
             f'<meta property="og:locale" content="{"en_GB" if idioma == "en" else "es_ES"}">'),
            (r'<meta property="og:locale:alternate" content="[^"]*">',
             f'<meta property="og:locale:alternate" content="{otro}">'),
            (r"if \(i !== 'es' && i !== 'en'\) i = '[^']*';[^\n]*",
             f"if (i !== 'es' && i !== 'en') i = '{idioma}'; // {nota}; el botón y ?lang= cambian y se recuerda."),
            (r'(<a class="marca" href="#inicio">)[^<]*', r'\g<1>' + nombre),
            (r'(<span data-t="hero\.1">)[^<]*', r'\g<1>' + rol),
            (r'(<p data-t="portada\.quien">)[^<]*',
             r'\g<1>' + f'{rol} de software autodidacta, con experiencia en integración social y atención al cliente. En Palma de Mallorca.'),
            (r'Soy su únic[ao] dueñ[ao]\.', p['dueno']),
            (r'(<a class="correo" id="correo" href="mailto:)[^"]*(">)[^<]*',
             r'\g<1>' + correo + r'\g<2>' + correo),
            (r'<p>[^<]*Portales Crespí, Palma de Mallorca</p>',
             f'<p>{nombre}, Palma de Mallorca</p>'),
        ],
        'src/js/textos.js': [
            (r"'titulo': '[^']*sistemas multiagente[^']*'",
             f"'titulo': '{nombre}, {rol_min} de sistemas multiagente y automatización'"),
            (r"'titulo': '[^']*multi-agent systems[^']*'",
             f"'titulo': '{nombre}, developer of multi-agent systems and automation'"),
            (r"'correo\.asunto': 'Hola, [^']*'",
             f"'correo.asunto': 'Hola, {pila}. He visto tu portfolio'"),
            (r"'correo\.asunto': 'Hi [^']*'",
             f"'correo.asunto': 'Hi {pila}, I have seen your portfolio'"),
        ],
    }


def aplicar(nombre_perfil):
    p = PERFILES[nombre_perfil]
    for archivo, reglas in cambios(p).items():
        ruta = RAIZ / archivo
        s = ruta.read_text('utf-8')
        for patron, nuevo in reglas:
            s, n = re.subn(patron, nuevo, s)
            if n != 1:
                sys.exit(f'ERROR en {archivo}: {patron} coincidió {n} veces (esperaba 1)')
        ruta.write_text(s, 'utf-8')
    # El correo aparece suelto en varios sitios; se cambia en todos a la vez.
    for archivo in ('index.html', 'src/js/textos.js', 'src/js/main.js', 'src/js/idioma.js'):
        ruta = RAIZ / archivo
        s = ruta.read_text('utf-8')
        ruta.write_text(re.sub(r'[\w.+-]+@gmail\.com', p['correo'], s), 'utf-8')
    print(f"Perfil puesto: {nombre_perfil} ({p['nombre']}, abre en {p['idioma']}).")
    print('Ahora: regenera src/img/compartir.png y ejecuta herramientas/versionar.py.')


def actual():
    s = (RAIZ / 'index.html').read_text('utf-8')
    for clave, p in PERFILES.items():
        if f'>{p["nombre"]}</a>' in s:
            return clave
    return 'desconocido'


if __name__ == '__main__':
    if len(sys.argv) < 2:
        print(f'Perfil actual: {actual()}. Opciones: {", ".join(PERFILES)}')
    elif sys.argv[1] in PERFILES:
        aplicar(sys.argv[1])
    else:
        sys.exit(f'Perfil desconocido. Opciones: {", ".join(PERFILES)}')
