# Páginas de servicio, "Cómo trabajamos", sitemap e IndexNow. Lo ejecuta build.py al final
# (usa head, nav, FOOTER, SCRIPTS, SPRITE, I, wa, form de build.py).
# Regla: todo lo que se afirma aquí sale del portafolio aprobado (00-estrategia/portafolio-y-tarifas.md).
# Sin precios en la web: "Cotiza gratis" (decisión de David, 31-oct-2026). Oferta vigente: la del 21-dic-2026 (Pedidos, Catálogo, Citas; 50 % y 50 %).
import json, datetime

HOY = datetime.date.today().isoformat()
BASE = 'https://dtorh.click'
ORG_ID = BASE + '/#org'
ZONAS = ['Colombia']  # 19-dic-2026 (David): sin limitar a una ciudad

def ld(*objs):
    return ''.join('<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False, separators=(',', ':')) + '</script>\n' for o in objs)

def migas(items):
    return {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': BASE + u} for i, (n, u) in enumerate(items)]}

def faq_ld(faqs):
    return {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faqs]}

SERVICIOS = [
  # 21-dic-2026 (David): oferta "Sistema por tipo de negocio": un sistema según cómo le entra la plata al negocio.
  # Pago solo 50 % al empezar y 50 % al entregar (ya no hay 3 cuotas). Plan Al día opcional después de entregar.
  dict(slug='carta-digital-restaurantes', id='pedidos', grupo='mesa', icono='qr', nombre='Pedidos',
    titulo='Pedidos: carta digital con QR y pedidos a WhatsApp para restaurantes',
    desc='Tu carta en el celular del cliente, con QR, y el pedido armado directo a tu WhatsApp, sin comisión de apps. Para restaurantes, cafés y comidas rápidas. Listo en 7 días.',
    h1='Tu carta en el celular del cliente, y el pedido directo a tu WhatsApp.',
    lead='Una carta con el estilo de tu restaurante, que se lee bien en el celular y arma el pedido solo. Sin descargar apps y sin comisión por pedido. Listo en 7 días y a tu nombre.',
    plazo='7 días', tipo='Carta digital y pedidos por WhatsApp para restaurantes',
    para=['Tu carta es un PDF o una foto que en el celular toca agrandar.', 'Te piden por apps de domicilio y te quedas con menos de cada pedido.', 'Cambias precios o platos y tienes que reimprimir la carta.', 'Tienes restaurante, comida rápida, café o bar.'],
    incluye=['Carta digital con tu estilo, tus platos, fotos y precios', 'Pedido armado que llega a tu WhatsApp, para domicilio, recoger o mesa', 'QR impreso para mesas y mostrador', 'Tus redes potenciadas (perfil y bio, si lo requieren) y sincronizadas con tu web', 'Todo a tu nombre y sin mensualidad'],
    faqs=[('¿El cliente tiene que descargar algo?', 'No. Escanea el QR o abre el enlace y la carta se abre en su navegador.'),
          ('¿Cobran comisión por pedido?', 'No. El pedido llega a tu WhatsApp y el cliente te paga directo, por ejemplo con Bre-B. No hay comisión por pedido.'),
          ('¿Cómo se paga?', 'Pagas 50 % para empezar y 50 % al entregar, con Bre-B desde cualquier banco o billetera, o con tarjeta, PSE o Nequi. Sin mensualidad: todo queda a tu nombre.'),
          ('¿Puedo cambiar precios después?', 'Sí. Si quieres que lo hagamos nosotros cada mes, existe el plan opcional Al día, que tomas solo si quieres, después de la entrega.')]),
  dict(slug='pagina-web-con-catalogo', id='catalogo', grupo='tienda', icono='catalogo', nombre='Catálogo',
    titulo='Catálogo: página web con catálogo y pedidos a WhatsApp para tiendas',
    desc='Tu web con catálogo: tus clientes ven qué vendes y cuánto cuesta, y te piden directo por WhatsApp. Para tiendas, mercados y reposterías. Lista en 10 días.',
    h1='Tu tienda abierta en internet, con los pedidos directo a tu WhatsApp.',
    lead='Una web propia, hecha para el celular, con tus productos, fotos y precios. El cliente arma su pedido y te llega a WhatsApp. Lista en 10 días, a tu nombre y sin mensualidad.',
    plazo='10 días', tipo='Página web con catálogo y pedidos por WhatsApp',
    para=['Te preguntan precios todo el día y respondes lo mismo una y otra vez.', 'Tus productos solo están en historias de Instagram que se borran en 24 horas.', 'Quieres vender a gente que no conoce tu local.', 'Tienes tienda, mercado, repostería u otro negocio con producto, y aún no tienes web propia.'],
    incluye=['Web adaptada a celular con tus productos, fotos y precios', 'Pedido armado que llega a tu WhatsApp', 'Mapa y horario a la vista', 'Tus redes potenciadas (perfil y bio, si lo requieren) y sincronizadas con tu web', 'Alojamiento en una cuenta a tu nombre, sin mensualidad'],
    faqs=[('¿Hay que pagar mensualidad?', 'No. La web queda alojada sin costo en una cuenta a tu nombre. El dominio no está incluido: lo compras tú directamente con el proveedor, a tu nombre y a su precio.'),
          ('¿Cómo se paga?', 'Pagas 50 % para empezar y 50 % al entregar, con Bre-B desde cualquier banco o billetera, o con tarjeta, PSE o Nequi. Sin mensualidad: todo queda a tu nombre.'),
          ('Ya tengo página web. ¿Me sirve?', 'Si tu web ya funciona, no te vendemos otra. Te lo decimos con tus 3 hallazgos gratis.'),
          ('¿Y si no funciona lo que me entregan?', 'Si en el plazo acordado no está funcionando lo que te entregamos, te devolvemos el anticipo completo.')]),
  dict(slug='reservas-citas-en-linea', id='citas', grupo='presencia', icono='calendario', nombre='Citas',
    titulo='Citas: reservas en línea, recordatorio por WhatsApp y reseñas',
    desc='Tus clientes reservan solos a cualquier hora, les llega el recordatorio por WhatsApp y te dejan reseña. Para salones, barberías, estética y consultorios. Listo en 10 días.',
    h1='Que tus clientes reserven solos, a cualquier hora.',
    lead='Una agenda en línea con tus servicios y horarios. El cliente elige su cita, le llega el recordatorio por WhatsApp y después te deja su reseña. Listo en 10 días y a tu nombre.',
    plazo='10 días', tipo='Reservas y citas en línea',
    para=['Cada cita te toca cuadrarla a mano por chat, aunque estés atendiendo.', 'De noche te escriben para reservar y la respuesta llega tarde.', 'Hay clientes que no llegan porque se les olvidó la cita.', 'Tienes salón, barbería, estética, consultorio u otro servicio con cita.'],
    incluye=['Reservas en línea las 24 horas con tus servicios y horarios', 'Recordatorio de la cita por WhatsApp', 'Enlace y QR para pedir reseñas', 'Tus redes potenciadas (perfil y bio, si lo requieren) y sincronizadas con tu web', 'Todo a tu nombre y sin mensualidad'],
    faqs=[('¿El cliente tiene que descargar algo?', 'No. Reserva desde un enlace o un QR, en su navegador.'),
          ('¿Cómo se paga?', 'Pagas 50 % para empezar y 50 % al entregar, con Bre-B desde cualquier banco o billetera, o con tarjeta, PSE o Nequi. Sin mensualidad: todo queda a tu nombre.'),
          ('¿Hay que pagar mensualidad?', 'No por el sistema. Si después quieres que lo mantengamos al día, existe el plan opcional Al día.'),
          ('¿Y si no funciona lo que me entregan?', 'Si en el plazo acordado no está funcionando lo que te entregamos, te devolvemos el anticipo completo.')]),
]

def paso(n, t, d):
    return f'<li><span class="sv-n">{n}</span><div><b>{t}</b><p>{d}</p></div></li>'

PASOS = [('Pides tus 3 hallazgos gratis', 'Nos cuentas qué vendes y revisamos cómo te ve hoy un cliente en internet: Google, Maps, tu web y tus redes.'),
         ('Te decimos qué sistema te sirve', 'Recibes una propuesta privada con lo que encontramos, su prueba y el sistema que le sirve a tu tipo de negocio, con precio fijo.'),
         ('Aceptas y nos envías tu material', 'Desde el mismo enlace: fotos, lista de productos y horario, por partes y desde el celular.'),
         ('Montamos en el plazo acordado', 'Te avisamos cada avance. El plazo corre desde que tenemos el anticipo y tu material.'),
         ('Te entregamos todo a tu nombre', 'Recibes los accesos y un reporte de entrega. Pagas el otro 50 % al entregar.')]

def faqs_html(faqs):
    return ''.join(f'<details class="sv-faq"><summary>{q}</summary><p>{a}</p></details>' for q, a in faqs)

def otros(actual):
    return ''.join(f'<a class="sv-otro" href="/servicios/{s["slug"]}/">{I(s["icono"])}<span><b>{s["nombre"]}</b><small>{s["plazo"]}</small></span></a>' for s in SERVICIOS if s['slug'] != actual)

def incluye_html(s):
    return '<ul class="sv-lista sv-inc">' + ''.join(f'<li>{I("check")}{x}</li>' for x in s["incluye"]) + '</ul>'

def cuerpo_servicio(s):
    url = f'/servicios/{s["slug"]}/'
    return f'''<body class="tono-claro sv">
<a class="saltar" href="#contenido">Saltar al contenido</a>
{SPRITE}
{nav('serv')}
<main id="contenido">
<section class="sec sv-hero" data-tono="claro">
  <div class="wrap sv-wrap">
    <div class="sv-migas" role="navigation" aria-label="Estás en"><a href="/">Inicio</a> › <a href="/servicios/">Servicios</a> › <span>{s["nombre"]}</span></div>
    <span class="brace">{s["nombre"]} · listo en {s["plazo"]}</span>
    <h1>{s["h1"]}</h1>
    <p class="lead">{s["lead"]}</p>
    <div class="sv-cta"><a class="btn lime" href="{form('servicio-' + s['id'], necesita=s['id'])}">{I('reporte')}Cotiza gratis con tus 3 hallazgos</a><a class="btn ghost" href="{wa('Hola, quiero información de ' + s['nombre'] + ' de dtorh')}" target="_blank" rel="noopener">{I('whatsapp')}Escríbenos</a></div>
  </div>
</section>
<section class="sv-bloque"><div class="wrap sv-wrap">
  <h2>¿Es para tu negocio?</h2>
  <ul class="sv-lista">{''.join(f'<li>{I("check")}{x}</li>' for x in s["para"])}</ul>
</div></section>
<section class="sv-bloque"><div class="wrap sv-wrap">
  <h2>Qué incluye</h2>
  {incluye_html(s)}
  <div class="sv-datos"><span>{I('reloj')}Listo en {s["plazo"]}</span><span>{I('moneda')}50 % al empezar y 50 % al entregar</span><span>{I('escudo')}Si no funciona en el plazo, te devolvemos el anticipo</span><span>{I('llave')}Todo queda a tu nombre</span></div>
</div></section>
<section class="sv-bloque"><div class="wrap sv-wrap">
  <h2>Cómo trabajamos</h2>
  <ol class="sv-pasos">{''.join(paso(i + 1, t, d) for i, (t, d) in enumerate(PASOS))}</ol>
  <p class="sv-nota">Trabajamos en remoto con negocios de toda Colombia. <a href="/como-trabajamos/">Ver el proceso completo</a></p>
</div></section>
<section class="sv-bloque"><div class="wrap sv-wrap">
  <h2>Preguntas frecuentes</h2>
  {faqs_html(s["faqs"])}
</div></section>
<section class="sv-bloque sv-final"><div class="wrap sv-wrap">
  <h2>Primero te mostramos qué te falta. Gratis.</h2>
  <p class="lead">Revisamos cómo te ve hoy un cliente en internet y te enviamos 3 hallazgos con su prueba. Si te sirve, te decimos qué sistema le sirve a tu negocio y su precio fijo.</p>
  <div class="sv-cta"><a class="btn lime" href="{form('servicio-' + s['id'] + '-final', necesita=s['id'])}">{I('reporte')}Pedir mis 3 hallazgos gratis</a></div>
  <h3 class="sv-otros-t">Otros servicios</h3>
  <div class="sv-otros">{otros(s["slug"])}</div>
</div></section>
</main>
{FOOTER}
{SCRIPTS}
</body>
</html>
'''

def ld_servicio(s):
    url = f'{BASE}/servicios/{s["slug"]}/'
    return ld({'@context': 'https://schema.org', '@type': 'Service', '@id': url + '#servicio', 'name': s['nombre'], 'serviceType': s['tipo'], 'description': s['desc'], 'url': url,
               'provider': {'@type': 'Organization', '@id': ORG_ID, 'name': 'dtorh', 'url': BASE + '/'}, 'areaServed': [{'@type': 'City', 'name': z} if z != 'Colombia' else {'@type': 'Country', 'name': z} for z in ZONAS],
               'hasOfferCatalog': {'@type': 'OfferCatalog', 'name': s['nombre'], 'itemListElement': [{'@type': 'Offer', 'itemOffered': {'@type': 'Service', 'name': x}} for x in s['incluye']]}},
              faq_ld(s['faqs']), migas([('Inicio', '/'), ('Servicios', '/servicios/'), (s['nombre'], f'/servicios/{s["slug"]}/')]))

PAGINAS = [('/', '1.0'), ('/servicios/', '0.9'), ('/como-trabajamos/', '0.8'), ('/laboratorio/', '0.6'), ('/privacidad/', '0.2')]
for s in SERVICIOS:
    os.makedirs(f'servicios/{s["slug"]}', exist_ok=True)
    html = head(s['titulo'] + ' | dtorh', s['desc'], f'{BASE}/servicios/{s["slug"]}/', ld_servicio(s)) + cuerpo_servicio(s)
    open(f'servicios/{s["slug"]}/index.html', 'w').write(html)
    PAGINAS.append((f'/servicios/{s["slug"]}/', '0.9'))

GRUPOS = [('mesa', 'Pedidos', 'Para restaurantes, comidas rápidas, cafés y bares'), ('tienda', 'Catálogo', 'Para tiendas, mercados, reposterías y comercios con producto'),
          ('presencia', 'Citas', 'Para salones, barberías, estética, consultorios y gimnasios')]
def tarjeta(s):
    return f'<a class="sv-card" href="/servicios/{s["slug"]}/"><span class="sv-ic">{I(s["icono"])}</span><h3 class="sv-card-t">{s["nombre"]}</h3><p>{s["lead"]}</p><small>Listo en {s["plazo"]} →</small></a>'
GRUPOS_HTML = (f'<div class="sv-grupo"><h2 class="sv-grupo-t">Tres sistemas</h2><p class="sv-grupo-p">Uno para cada tipo de negocio. Llega completo, funcionando y a tu nombre.</p>'
  f'<div class="sis-grid">{sistemas_html()}</div></div>')

# ── /servicios/ (índice) ──
HUB = f'''<body class="tono-claro sv">
<a class="saltar" href="#contenido">Saltar al contenido</a>
{SPRITE}
{nav('serv')}
<main id="contenido">
<section class="sec sv-hero" data-tono="claro"><div class="wrap sv-wrap sv-ancho">
  <div class="sv-migas" role="navigation" aria-label="Estás en"><a href="/">Inicio</a> › <span>Servicios</span></div>
  <span class="brace">Servicios de dtorh</span>
  <h1>Tu negocio funcionando en internet, a tu nombre.</h1>
  <p class="lead">Un sistema según tu tipo de negocio: Pedidos para restaurantes, Catálogo para tiendas y Citas para servicios. Todo a tu nombre, sin mensualidad, 50 % al empezar y 50 % al entregar.</p>
  <div class="sv-cta"><a class="btn lime" href="{form('servicios')}">{I('reporte')}Cotiza gratis con tus 3 hallazgos</a></div>
</div></section>
<section class="sv-bloque"><div class="wrap sv-wrap sv-ancho">
{GRUPOS_HTML}
<p class="sv-nota">¿No sabes cuál necesitas? <a href="{form('servicios-nosabe')}">Pide tus 3 hallazgos gratis</a> y te decimos qué te falta, con pruebas.</p>
</div></section>
</main>
{FOOTER}
{SCRIPTS}
</body>
</html>
'''
os.makedirs('servicios', exist_ok=True)
open('servicios/index.html', 'w').write(head('Servicios de dtorh: pedidos para restaurantes, catálogo para tiendas y citas para servicios | dtorh', 'Pedidos por WhatsApp para restaurantes, web con catálogo para tiendas y reservas en línea para servicios. A tu nombre, sin mensualidad, 50 % al empezar y 50 % al entregar.', BASE + '/servicios/',
  ld({'@context': 'https://schema.org', '@type': 'ItemList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'url': f'{BASE}/servicios/{s["slug"]}/', 'name': s['nombre']} for i, s in enumerate(SERVICIOS)]}, migas([('Inicio', '/'), ('Servicios', '/servicios/')]))) + HUB)

# ── /como-trabajamos/ ──
FAQ_CT = [('¿Atienden en mi ciudad?', 'Sí. Trabajamos en remoto con negocios de toda Colombia: el diagnóstico, la propuesta, el envío de material y la entrega se hacen por internet y WhatsApp.'),
          ('¿Cuánto cuesta?', 'Cada sistema tiene un solo precio fijo, según tu tipo de negocio. Primero te enviamos tus 3 hallazgos gratis y luego la propuesta por escrito. Pagas 50 % al empezar y 50 % al entregar, principalmente por Bre-B. La mensualidad solo existe si después eliges el plan opcional Al día.'),
          ('¿Qué pasa si no entregan a tiempo?', 'Si en el plazo acordado no está funcionando lo que te entregamos, te devolvemos el anticipo completo. El plazo corre desde que tenemos el anticipo y tu material.'),
          ('¿A nombre de quién quedan las cuentas?', 'A tu nombre: ficha de Google, dominio, perfiles y contenidos. Al terminar te entregamos los accesos.')]
CT = f'''<body class="tono-claro sv">
<a class="saltar" href="#contenido">Saltar al contenido</a>
{SPRITE}
{nav('pro')}
<main id="contenido">
<section class="sec sv-hero" data-tono="claro"><div class="wrap sv-wrap">
  <div class="sv-migas" role="navigation" aria-label="Estás en"><a href="/">Inicio</a> › <span>Cómo trabajamos</span></div>
  <span class="brace">Cómo trabajamos</span>
  <h1>Primero te mostramos qué te falta. Después lo montamos.</h1>
  <p class="lead">Somos un estudio digital colombiano. Trabajamos en remoto con negocios pequeños y emprendedores de todo el país, con precio fijo y sin mensualidad.</p>
  <div class="sv-cta"><a class="btn lime" href="{form('como-trabajamos')}">{I('reporte')}Pedir mis 3 hallazgos gratis</a></div>
</div></section>
<section class="sv-bloque"><div class="wrap sv-wrap">
  <h2>El proceso, paso a paso</h2>
  <ol class="sv-pasos">{''.join(paso(i + 1, t, d) for i, (t, d) in enumerate(PASOS))}</ol>
</div></section>
<section class="sv-bloque"><div class="wrap sv-wrap">
  <h2>Lo que vas a tener</h2>
  <div class="sv-datos"><span>{I('reporte')}Diagnóstico gratis con pruebas</span><span>{I('hoja')}Precio fijo por escrito</span><span>{I('moneda')}50 % al empezar y 50 % al entregar</span><span>{I('escudo')}Garantía de devolución del anticipo</span><span>{I('llave')}Todo a tu nombre</span><span>{I('web')}Alojamiento de la web sin costo</span></div>
</div></section>
<section class="sv-bloque"><div class="wrap sv-wrap">
  <h2>Servicios</h2>
  <div class="sv-otros">{otros('')}</div>
</div></section>
<section class="sv-bloque"><div class="wrap sv-wrap">
  <h2>Preguntas frecuentes</h2>
  {faqs_html(FAQ_CT)}
</div></section>
</main>
{FOOTER}
{SCRIPTS}
</body>
</html>
'''
os.makedirs('como-trabajamos', exist_ok=True)
open('como-trabajamos/index.html', 'w').write(head('Cómo trabajamos: diagnóstico gratis y precio fijo | dtorh', 'Estudio digital para negocios de toda Colombia: 3 hallazgos gratis, precio fijo por escrito, 50 % al empezar y 50 % al entregar, con garantía.', BASE + '/como-trabajamos/',
  ld(faq_ld(FAQ_CT), migas([('Inicio', '/'), ('Cómo trabajamos', '/como-trabajamos/')]))) + CT)

# ── sitemap con fecha de hoy ──
sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
import hashlib
try: LM = json.load(open('lastmod.json'))
except Exception: LM = {}
for u, pr in PAGINAS:
    f = (u.strip('/') + '/index.html') if u != '/' else 'index.html'
    try: hsh = hashlib.sha1(open(f, 'rb').read()).hexdigest()
    except Exception: hsh = ''
    if LM.get(u, {}).get('h') != hsh: LM[u] = {'h': hsh, 'f': HOY}
    sm.append(f'  <url><loc>{BASE}{u}</loc><lastmod>{LM[u]["f"]}</lastmod><priority>{pr}</priority></url>')
json.dump(LM, open('lastmod.json', 'w'), indent=1)
sm.append('</urlset>')
open('sitemap.xml', 'w').write('\n'.join(sm) + '\n')
print('servicios ok', len(SERVICIOS), 'páginas; sitemap', len(PAGINAS), 'URL')
