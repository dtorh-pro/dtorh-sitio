/* Muestrario del Laboratorio (28-nov-2026)
   Tres estados según cuánto se ha bajado dentro de la sección (pegada a la pantalla):
   cinta 3D ondulada → cuadrícula ordenada → carrusel girando alrededor del manifiesto.
   CSS 3D puro (sin Three.js): pesa poco y anda bien en celular. Respeta "reducir movimiento". */
(function () {
  var sec = document.querySelector('.mu');
  if (!sec) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var mundo = sec.querySelector('.mu-mundo'), tiles = [].slice.call(sec.querySelectorAll('.mu-t'));
  var cab = sec.querySelector('.mu-cab'), pie = sec.querySelector('.mu-pie'), velo = sec.querySelector('.mu-velo');
  var palabras = [].slice.call(sec.querySelectorAll('.mu-manif span')), barra = sec.querySelector('.mu-barra i');
  var n = tiles.length, W = 0, H = 0, tw = 260, movil = false, visible = false, t0 = performance.now();

  function medir() {
    W = innerWidth; H = innerHeight; movil = W < 720;
    tw = movil ? Math.max(118, Math.min(150, W * 0.38)) : Math.max(200, Math.min(290, W * 0.19));
    sec.style.setProperty('--tw', tw + 'px');
  }
  // las pantallas bajan en proporción a la altura, para no taparle el título en pantallas bajitas
  var baseY = function () { return movil ? H * 0.05 : Math.max(60, H * 0.16); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var suave = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  var mezcla = function (a, b, k) { var o = {}; for (var c in a) o[c] = a[c] + (b[c] - a[c]) * k; return o; };

  // estado 1: cinta curva que avanza y ondula
  function cinta(i, p, t) {
    /* con pocos proyectos la cinta se abre más */ var paso = Math.min(movil ? 0.6 : 0.5, 3.4 / n), R = movil ? W * 1.05 : Math.max(900, W * 0.78);
    var th = (i - (n - 1) / 2) * paso - p * 1.2 + Math.sin(t * 0.25) * 0.05;
    return { x: Math.sin(th) * R, y: Math.sin(th * 2.2 + t * 0.6) * (movil ? 26 : 46) + baseY(), z: (Math.cos(th) - 1) * R * 0.85,
      ry: -th * 57.3, rx: Math.sin(th * 2.2 + t * 0.6) * 6, s: 1, o: clamp(1.6 - Math.abs(th) * 0.9, 0, 1) };
  }
  // estado 2: cuadrícula plana
  function rejilla(i) {
    var cols = Math.min(n, movil ? 3 : 5), gap = movil ? 8 : 16, w = tw, h = tw * 0.625;
    var filas = Math.ceil(n / cols), c = i % cols, f = Math.floor(i / cols);
    var esc = Math.min(1, (W * 0.92) / (cols * (w + gap)), (H * (movil ? 0.5 : 0.42)) / (filas * (h + gap))); // cabe a lo ancho y deja aire para el título
    var enFila = Math.min(cols, n - f * cols); // la última fila queda centrada
    return { x: (c - (enFila - 1) / 2) * (w + gap) * esc, y: (f - (filas - 1) / 2) * (h + gap) * esc + baseY(), z: 0, ry: 0, rx: 0, s: esc, o: 1 };
  }
  // estado 3: carrusel inclinado que gira alrededor del manifiesto (con 10 pantallas se ve más lleno que una esfera)
  function esfera(i, p, t) {
    var R = movil ? Math.min(W * 0.62, 280) : Math.min(W * 0.4, 560);
    var a = (i / n) * Math.PI * 2 + p * 2.2 + t * 0.14, z = Math.cos(a) * R;
    return { x: Math.sin(a) * R, y: z * 0.32 + (movil ? 10 : 30), z: z - R * 0.35, ry: Math.sin(a) * 28, rx: -6, s: (movil ? 0.74 : 0.62) * (n < 8 ? 1.25 : 1), o: z > 0 ? 0.95 : 0.5 };
  }

  var dentro = false;
  function cuadro(ahora) {
    if (!visible) return;
    var r = sec.getBoundingClientRect(), largo = sec.offsetHeight - H;
    var p = clamp(-r.top / largo, 0, 1), t = (ahora - t0) / 1000;
    var a = suave((p - 0.2) / 0.18), b = suave((p - 0.56) / 0.18); // cinta→rejilla, rejilla→esfera
    for (var i = 0; i < n; i++) {
      var e = mezcla(mezcla(cinta(i, p, t), rejilla(i), a), esfera(i, p, t), b);
      tiles[i].style.transform = 'translate3d(' + e.x.toFixed(1) + 'px,' + e.y.toFixed(1) + 'px,' + e.z.toFixed(1) + 'px) rotateY(' + e.ry.toFixed(2) + 'deg) rotateX(' + e.rx.toFixed(2) + 'deg) scale(' + e.s.toFixed(3) + ')';
      tiles[i].style.opacity = e.o.toFixed(3);
    }
    var enRejilla = a > 0.95 && b < 0.05;
    if (enRejilla !== dentro) { dentro = enRejilla; sec.classList.toggle('en-rejilla', dentro); tiles.forEach(function (x) { x.tabIndex = dentro ? 0 : -1; }); }
    cab.style.opacity = (1 - suave((p - 0.5) / 0.1)).toFixed(3);
    pie.style.opacity = (suave((p - 0.32) / 0.08) * (1 - suave((p - 0.5) / 0.06))).toFixed(3);
    velo.style.opacity = (b * 0.25).toFixed(3);
    var encendidas = Math.round(clamp((p - 0.68) / 0.27, 0, 1) * palabras.length);
    for (var j = 0; j < palabras.length; j++) palabras[j].classList.toggle('on', j < encendidas);
    sec.querySelector('.mu-manif').style.opacity = suave((p - 0.6) / 0.08).toFixed(3);
    barra.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    requestAnimationFrame(cuadro);
  }
  medir();
  addEventListener('resize', medir);
  new IntersectionObserver(function (es) {
    var v = es[0].isIntersecting;
    if (v && !visible) { visible = true; requestAnimationFrame(cuadro); } else if (!v) visible = false;
  }, { rootMargin: '100px 0px' }).observe(sec);
})();
