# dtorh.click

Sitio de **dtorh™**, estudio digital (Barranquilla, Colombia).
Publicado con **Cloudflare Pages** (proyecto `dtorh-sitio`), conectado a este repositorio.

- **Publicar = hacer push a `main`.** Cloudflare lo publica solo en ~1 minuto (plan gratis: 500 publicaciones/mes).
- Las páginas se generan con `python3 build.py` (inicio y `/laboratorio/`). Correrlo antes de hacer commit.
- Estilos: `assets/dtorh.css` · comportamiento: `assets/dtorh.js` · mapa del inicio: `assets/mapa.js`.
- `_redirects`: `/trabajos/` → `/laboratorio/`; `/cartas/pescaye/` → `desarrollador.click/dtorhdemo/pescaye/` (27-nov-2026: las demos viven en el taller, desarrollador.click).
- `_routes.json` (27-nov-2026): `/carta/`, `/cartas/`, `/assets/`, `/fonts/`, `/img/` e íconos NO pasan por `functions/_middleware.js`: esos pedidos son gratis e ilimitados y no gastan los 100.000 diarios que el plan gratis comparte con el Worker del Cazador y el agente. Esas carpetas solo pueden tener archivos públicos.
- 28-nov-2026: las demos y los proyectos que no son del estudio viven en el taller (desarrollador.click, repositorio `conoce-tu-equipo`): `/carta/` (motor de cartas), `/fit-snack-market/` y `/cartas/pescaye/` redirigen allá. El Laboratorio de este sitio los sigue mostrando (lista en `build.py`). Cuál sigue en cual.click.
- Cartas (28-nov-2026): el motor es `herramientas-carta/motor.html` (no se publica: el middleware lo esconde). `python3 herramientas-carta/ejemplos.py` publica en el taller los 3 restaurantes de muestra como ejemplos independientes y ficticios (`/dtorhdemo/carta-gourmet/`, `/carta-comida-rapida/`, `/carta-cafe/`), sin ubicación real. `python3 herramientas-carta/armar.py <slug>` arma la carta de un negocio real en `/dtorhdemo/<slug>/`. Ambos esperan el taller clonado en `../conoce-tu-equipo`.
- Regla: los ejemplos nunca llevan ciudad ni barrios reales; solo los negocios reales llevan su ubicación.
- Vista previa siempre disponible en https://dtorh-sitio.pages.dev

Recursos de terceros: Lenis (MIT), Open Peeps (CC0), Inter Tight (OFL).
