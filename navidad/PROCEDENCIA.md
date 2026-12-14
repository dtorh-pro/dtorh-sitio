# Procedencia · dtorh.click/navidad (v4, 14-dic-2026)

Historia, textos y personajes: idea y textos del estudio. La web usa los textos tal cual, con mayúsculas normales.

## Imágenes de partida (escenas 1 a 4)
Adobe Firefly, modelo Firefly Image 5, cuenta Creative Cloud Pro del estudio. Prompts y hoja de personajes en `02-productos/historias/navidad/guion-tomas.md`.
Los prompts no nombran estudios, marcas ni consolas ("warm cinematic 3D animated feature film style", "tiny handheld game console").

## Imágenes nuevas (Google Flow, modelo Nano Banana 3, plan Google AI Plus del estudio)
- Escena 4 corregida a partir de la de Firefly: exactamente dos velas y, en las fotos viejas, un bebé hámster.
- Portada: la casa de los Morales de noche en un barrio latinoamericano, con bombillos de colores, estrella de papel en el balcón y la ventana encendida. Sin texto ni logos.

## Videos (Google Flow, "Animar", Omni 1.2 Flash, 720p, 8 s, 9:16)
- portada.mp4: los bombillos titilan y la cámara entra despacio hacia la ventana (se usa también en el final).
- apagon.mp4: chispazo del transformador y se apaga el barrio. Nota: la ventana de la casa queda encendida en el video. Desde la v7, los cuadros 19 a 47 de `cuadros/apagon/` se retocaron en el estudio (Python, Pillow y numpy) para apagar la ventana, la estrella, las lámparas y la guirnalda.
- escena-1.mp4, escena-2.mp4 (la vela), escena-3.mp4 (la cocina), escena-4.mp4 (las fotos bajo la manta).
Recodificados a H.264 540×960 sin audio (PyAV), entre 340 y 680 KB cada uno.

## Música (Google Flow Music)
"Winter Mischief & Hearth", 1 min 32 s, instrumental original sin voz. Prompt en `guion-tomas.md`. Recodificada a AAC 96 kbps (1,1 MB). Suena solo cuando la persona toca "Empezar la historia" o el botón de nota.

## Fuentes (alojada en el sitio, subconjunto latino, licencia SIL OFL 1.1)
- Nunito, variable (400 a 900), `/fonts/nunito-variable.woff2`, de Google Fonts. Letra de todo el texto.
- Mountains of Christmas, negrita 700, `/fonts/mountains-of-christmas-700.woff2`, de Google Fonts (OFL-1.1), subconjunto latino. Títulos, botones y "Feliz Navidad" desde la v10. Descargada el 14-dic-2026 con autorización de David.

## Escenas cuadro a cuadro (v5)
- `/img/navidad/cuadros/<escena>/00.webp` a `47.webp`: 48 cuadros por escena (uno de cada 4) sacados de los mismos videos de Flow, 540×960, WebP calidad 55, con un script propio (PyAV). Avanzan con el scroll en un `<canvas>`.

## Imagen para compartir
`og-navidad.jpg` (1200×630): un cuadro del video de la portada, recortado a la ventana con los tres hámsters y el balcón.

## Hecho con código propio
La guirnalda de bombillos (CSS), la nieve (canvas), los efectos de letra (GSAP + SplitText alojados en el sitio) y Lenis. Nada copiado de plantillas.
