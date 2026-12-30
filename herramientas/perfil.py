#!/usr/bin/env python3
"""Cambia el perfil de la web: quién la firma y en qué idioma abre.

    python3 herramientas/perfil.py aitor
    python3 herramientas/perfil.py irene
    python3 herramientas/perfil.py            (dice cuál está puesto)

Toca el nombre, el género del titular, la trayectoria, los idiomas, el correo,
el documento del Lenovo N22, la comparación con el trabajo a mano,
el idioma por defecto y las etiquetas para compartir. Se puede ir y volver las veces que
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
        # La trayectoria y los idiomas son de cada persona: no se comparten.
        'quien': ('He aprendido a programar por mi cuenta y estudio Sistemas Microinformáticos y Redes. Vivo en Palma de Mallorca.',
                  'I taught myself to code and I study Microcomputer Systems and Networks. I live in Palma de Mallorca, Spain.'),
        'idiomas': ('Hablo castellano y catalán de toda la vida, inglés con un nivel B1-B2 y un poco de alemán (A1)',
                    'I grew up speaking Spanish and Catalan, my English is B1-B2 and I speak a little German (A1)'),
        'contacto': ('Si tienes un proyecto o un trabajo que me pueda encajar, mándame un correo. Tengo mucha flexibilidad, cualquier día de la semana.',
                     'If you have a project or a job that could suit me, send me an email. I’m very flexible, any day of the week.'),
        'correo': 'aitorp2009@gmail.com',
        'n22': 'https://docs.google.com/document/d/1iiWD7zhe7ZtOto3Xele8JX4efWFJFII2Ccg9QgNet0E/edit?usp=sharing',
        'ritmo': True,   # la comparación «lo mismo que yo en un año» solo es cierta para él
        'idioma': 'es',
    },
    'irene': {
        'nombre': 'Irene Portales Crespí',
        'rol': 'Desarrolladora',         # castellano, femenino
        'quien': ('He aprendido a programar por mi cuenta y vengo de la integración social y la atención al cliente. Vivo en Palma de Mallorca.',
                  'I taught myself to code, and I come from social integration and customer service. I live in Palma de Mallorca, Spain.'),
        'idiomas': ('Hablo castellano y catalán de toda la vida, inglés con un C1 y alemán con un B1 de comprensión y un A2 al hablar y escribir',
                    'I grew up speaking Spanish and Catalan, my English is C1 and my German is B1 for understanding and A2 for speaking and writing'),
        'contacto': ('Si tienes un proyecto o un trabajo que me pueda encajar, mándame un correo.',
                     'If you have a project or a job that could suit me, send me an email.'),
        'correo': 'ireportales@gmail.com',
        'n22': 'https://docs.google.com/document/d/1EobaE16ZxVZXCQwrL9xCZw3Q2LzynR4toyrAn9EW8JA/edit?usp=sharing',
        'ritmo': False,
        'idioma': 'en',
    },
}

# Textos que dependen del idioma en el que abre la web (los leen los buscadores
# y las redes sociales, que no ejecutan el selector de idioma).
DESCRIPCION = {
    'es': 'Hago mis propios programas con ayuda de la IA, sobre todo sistemas con varios agentes, automatizaciones, integraciones con APIs y herramientas para Linux.',
    'en': 'I build my own software with help from AI, mostly systems with several agents, automations, API integrations and tools for Linux.',
}
OG_DESC = {
    'es': 'ClipReactor, un instalador de Arch Linux y otros programas que he hecho con ayuda de la IA.',
    'en': 'ClipReactor, an Arch Linux installer and other programs I’ve built with help from AI.',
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
            (r'(<p data-t="portada\.quien">)[^<]*', r'\g<1>' + p['quien'][0]),
            (r'(<dd data-t="her\.idiomas\.d">)[^<]*', r'\g<1>' + p['idiomas'][0]),
            (r'(data-t="con\.texto">)[^<]*', r'\g<1>' + p['contacto'][0]),
            (r'(<a class="correo" id="correo" href="mailto:)[^"]*(">)[^<]*',
             r'\g<1>' + correo + r'\g<2>' + correo),
            (r'<div class="ritmo" id="ritmo"(?: hidden)?>', f'<div class="ritmo" id="ritmo"{"" if p["ritmo"] else " hidden"}>'),
            (r'https://docs\.google\.com/document/[^"]*', p['n22']),
            (r'<p>[^<]*Portales Crespí, Palma de Mallorca</p>',
             f'<p>{nombre}, Palma de Mallorca</p>'),
        ],
        'src/js/textos.js': [
            (r"'portada\.quien': '[^']*'", f"'portada.quien': '{p['quien'][1]}'"),
            (r"'her\.idiomas\.d': '[^']*'", f"'her.idiomas.d': '{p['idiomas'][1]}'"),
            (r"'con\.texto': '[^']*'", f"'con.texto': '{p['contacto'][1]}'"),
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
