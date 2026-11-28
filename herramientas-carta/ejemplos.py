#!/usr/bin/env python3
"""ejemplos.py · dtorh™ Carta (28-nov-2026)
Publica los restaurantes de muestra como ejemplos INDEPENDIENTES en el taller (desarrollador.click):
cada uno en su propia dirección, sin pasar a los otros, con la barra "restaurante ficticio" y sin ubicación real.

  <taller>/dtorhdemo/carta-gourmet/        Salitre (tema Velada)
  <taller>/dtorhdemo/carta-comida-rapida/  Fogón Smash (tema Brasa)
  <taller>/dtorhdemo/carta-cafe/           Café Almendro (tema Mañana)
  <taller>/dtorhdemo/carta-fotos/          fotos compartidas de los ejemplos
  <taller>/dtorhdemo/carta/                redirige al Laboratorio (dirección vieja)

El motor fuente es herramientas-carta/motor.html (no se publica). Las fotos viven en el taller, en dtorhdemo/carta-fotos/.
Uso: python3 herramientas-carta/ejemplos.py [--taller ../conoce-tu-equipo]
"""
import argparse, os, re, shutil

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
MOTOR = os.path.join(AQUI, 'motor.html')
EJEMPLOS = [  # slug del dato, carpeta, título corto
    ('salitre', 'carta-gourmet', 'Salitre'),
    ('fogon', 'carta-comida-rapida', 'Fogón Smash'),
    ('almendro', 'carta-cafe', 'Café Almendro'),
]


def una_sola(m, slug):
    """Deja en el bloque de datos solo el restaurante pedido."""
    ini = m.index('<script>\n/* dtorh™ Carta — datos')
    fin = m.index('</script>', ini)
    bloque = m[ini:fin]
    partes = re.split(r'(?=/\* ───────────── Tema )', bloque)
    cabeza, temas = partes[0], partes[1:]
    quedan = [t for t in temas if ('window.CARTAS.%s = ' % slug) in t]
    assert len(quedan) == 1, 'no encontré el ejemplo ' + slug
    return m[:ini] + cabeza + quedan[0].rstrip() + '\n' + m[fin:]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--taller', default=os.path.join(os.path.dirname(RAIZ), 'conoce-tu-equipo'))
    a = ap.parse_args()
    base = os.path.join(os.path.abspath(a.taller), 'dtorhdemo')
    motor = open(MOTOR, encoding='utf-8').read()
    # fotos compartidas: viven en el taller (la primera vez se mudan desde dtorhdemo/carta/fotos/)
    dfotos, vieja = os.path.join(base, 'carta-fotos'), os.path.join(base, 'carta', 'fotos')
    if not os.path.isdir(dfotos) and os.path.isdir(vieja):
        shutil.move(vieja, dfotos)
    assert os.path.isdir(dfotos), 'faltan las fotos en ' + dfotos
    for slug, carpeta, nombre in EJEMPLOS:
        m = una_sola(motor, slug)
        url = 'https://desarrollador.click/dtorhdemo/%s/' % carpeta
        conf = re.search(r'<script>window\.CARTA_CTA = .*?</script>', m).group(0)
        m = m.replace(conf, '<script>window.CARTA_CTA = {"url": "https://datos.dtorh.click/?ref=carta-%s", "texto": "Quiero una carta así"}; '
                             'window.CARTA_DEMO = true; window.CARTA_EJEMPLO = true; window.CARTA_SLUG = "%s"; window.CARTA_FOTOS = "../carta-fotos/";</script>' % (carpeta, slug))
        m = re.sub(r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="%s">' % url, m)
        m = re.sub(r'<title>.*?</title>', '<title>%s · Ejemplo de dtorh™ Carta</title>' % nombre, m)
        os.makedirs(os.path.join(base, carpeta), exist_ok=True)
        open(os.path.join(base, carpeta, 'index.html'), 'w', encoding='utf-8').write(m)
        print('Listo →', url)
    # la dirección vieja con los tres juntos ya no existe: lleva al Laboratorio
    viejo = os.path.join(base, 'carta')
    shutil.rmtree(viejo, ignore_errors=True)
    os.makedirs(viejo)
    open(os.path.join(viejo, 'index.html'), 'w', encoding='utf-8').write(
        '<!doctype html><html lang="es-CO"><head><meta charset="utf-8"><meta name="robots" content="noindex">'
        '<title>dtorh™ Carta</title><meta http-equiv="refresh" content="0; url=https://dtorh.click/laboratorio/">'
        '<link rel="canonical" href="https://dtorh.click/laboratorio/"></head><body>'
        '<p>Los ejemplos de dtorh™ Carta están en el <a href="https://dtorh.click/laboratorio/">Laboratorio</a>.</p></body></html>')
    print('dtorhdemo/carta/ → Laboratorio')


if __name__ == '__main__':
    main()
