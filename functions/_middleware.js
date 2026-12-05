// 1) www.dtorh.click y dtorh-sitio.pages.dev → dtorh.click (una sola dirección para Google: evita contenido duplicado).
//    Las vistas previas (<rama>.dtorh-sitio.pages.dev) se sirven, pero con noindex.
// 2) Archivos internos del repositorio (generadores, notas, datos de clientes de Carta): no se publican aunque estén en la carpeta.
// 4) Ciudad del visitante (5-dic-2026): en el HTML, los <span data-ciudad> dicen "Colombia" y aquí se cambian
//    por la ciudad que Cloudflare detecta por la IP (request.cf.city), solo si la visita es desde Colombia.
//    No se guarda ni se registra nada. Si no hay ciudad, o la visita es de otro país, queda "Colombia".
// 3) datos.dtorh.click -> sirve la carpeta /datos del mismo sitio.
//    Lo que no exista dentro de /datos se sirve desde la raíz solo si es un recurso (fuentes, íconos, estilos);
//    cualquier otra página se redirige a dtorh.click para no duplicar el sitio en el subdominio.
const INTERNOS = /^\/(build\.py|servicios\.py|README\.md|lastmod\.json)$|^\/herramientas-carta(\/|$)|\.(py|md)$/i;
const RECURSO = /^\/(assets|fonts|img)\/|^\/(favicon[\w.-]*|apple-touch-icon\.png|icon-512\.png|og\.jpg|robots\.txt)$/;

async function noEncontrado(ctx, url) {
  const r = await ctx.env.ASSETS.fetch(new URL('/404.html', url));
  return new Response(r.body, { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}

// Nombres con tilde de las ciudades más grandes; cualquier otra se muestra tal como la da Cloudflare.
const TILDES = { bogota: 'Bogotá', medellin: 'Medellín', monteria: 'Montería', cucuta: 'Cúcuta', ibague: 'Ibagué',
  popayan: 'Popayán', quibdo: 'Quibdó', facatativa: 'Facatativá', chia: 'Chía', zipaquira: 'Zipaquirá', fusagasuga: 'Fusagasugá',
  soacha: 'Soacha', envigado: 'Envigado', itagui: 'Itagüí', bucaramanga: 'Bucaramanga', floridablanca: 'Floridablanca',
  'santa marta': 'Santa Marta', cartagena: 'Cartagena', 'cartagena de indias': 'Cartagena', sincelejo: 'Sincelejo',
  valledupar: 'Valledupar', riohacha: 'Riohacha', apartado: 'Apartadó', 'san andres': 'San Andrés', tumaco: 'Tumaco',
  'san jose del guaviare': 'San José del Guaviare', giron: 'Girón', 'cienaga': 'Ciénaga', 'malambo': 'Malambo',
  'soledad': 'Soledad', 'puerto colombia': 'Puerto Colombia', 'turbaco': 'Turbaco', 'magangue': 'Magangué', 'lorica': 'Lorica',
  'cerete': 'Cereté', 'sahagun': 'Sahagún', 'yopal': 'Yopal', 'villavicencio': 'Villavicencio', 'neiva': 'Neiva',
  'pasto': 'Pasto', 'armenia': 'Armenia', 'pereira': 'Pereira', 'manizales': 'Manizales', 'tunja': 'Tunja', 'duitama': 'Duitama',
  'sogamoso': 'Sogamoso', 'florencia': 'Florencia', 'leticia': 'Leticia', 'mocoa': 'Mocoa', 'arauca': 'Arauca',
  'cali': 'Cali', 'palmira': 'Palmira', 'tulua': 'Tuluá', 'buga': 'Buga', 'buenaventura': 'Buenaventura', 'jamundi': 'Jamundí',
  'barrancabermeja': 'Barrancabermeja', 'rionegro': 'Rionegro', 'bello': 'Bello', 'sabaneta': 'Sabaneta', 'girardot': 'Girardot' };

function ciudadDe(req) {
  const cf = req.cf || {};
  if (cf.country !== 'CO' || typeof cf.city !== 'string') return null;
  const c = cf.city.replace(/\s*D\.?\s*C\.?$/i, '').trim();
  if (!c || c.length > 32 || !/^[\p{L} .'-]+$/u.test(c)) return null;
  const llave = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return TILDES[llave] || c;
}

function conCiudad(req, r) {
  const ciudad = ciudadDe(req);
  if (!ciudad || r.status !== 200 || !(r.headers.get('Content-Type') || '').includes('text/html')) return r;
  const n = new HTMLRewriter().on('[data-ciudad]', { element(e) { e.setInnerContent(ciudad); } }).transform(r);
  const h = new Response(n.body, n);
  h.headers.delete('ETag');
  h.headers.set('Cache-Control', 'private, no-cache');
  return h;
}

export async function onRequest(ctx) {
  const url = new URL(ctx.request.url);
  if (url.hostname === 'www.dtorh.click' || url.hostname === 'dtorh-sitio.pages.dev') {
    return Response.redirect('https://dtorh.click' + url.pathname + url.search, 301);
  }
  if (INTERNOS.test(url.pathname)) return noEncontrado(ctx, url);
  if (url.hostname.endsWith('.dtorh-sitio.pages.dev')) {
    const r = await ctx.next();
    const n = new Response(r.body, r);
    n.headers.set('X-Robots-Tag', 'noindex');
    return n;
  }
  if (!url.hostname.startsWith('datos.')) return conCiudad(ctx.request, await ctx.next());
  if (url.pathname.startsWith('/datos/')) return ctx.next();
  const dentro = new URL(url);
  dentro.pathname = '/datos' + url.pathname;
  const r = await ctx.env.ASSETS.fetch(new Request(dentro, ctx.request));
  if (r.status !== 404) return r;
  if (RECURSO.test(url.pathname)) return ctx.next();
  return Response.redirect('https://dtorh.click' + url.pathname + url.search, 301);
}
