/* Historia de Navidad · dtorh.click/navidad · v7 (controles navideños, destello al encender, explosión del transformador)
   1) Un lienzo fijo pinta la escena activa cuadro a cuadro según el scroll; al pasar de escena, la
      siguiente se funde sobre la anterior. En pantallas anchas la imagen vertical se disuelve en una
      copia suave de sí misma: no hay marco.
   2) El texto exacto de David va dentro de la escena, frase por frase y palabra por palabra.
   3) Nieve sobre toda la historia; cae más rápido cuando se desliza rápido.
   4) La guirnalda: se enciende al empezar, tiembla y se apaga con el apagón, y al final se vuelve a
      encender tocando. La luz de la escena 2 no vuelve hasta tocar la vela.
   Sin JavaScript o con "reducir movimiento": imagen y texto completo de cada escena. */
(function(){
  var raiz = document.documentElement;
  var hayGsap = !!(window.gsap && window.ScrollTrigger);
  if (!hayGsap) raiz.classList.remove('cine');
  var cine = raiz.classList.contains('cine');

  // Música
  var musica = document.getElementById('musica'), sonido = document.querySelector('.sonido');
  var marcar = function(si){
    sonido.setAttribute('aria-pressed', si ? 'true' : 'false');
    sonido.setAttribute('aria-label', si ? 'Pausar la música' : 'Poner la música');
  };
  var poner = function(si){
    if (si){ musica.volume = .55; musica.play().then(function(){ marcar(true); }, function(){ marcar(false); }); }
    else { musica.pause(); marcar(false); }
  };
  if (musica && sonido){
    sonido.hidden = false;
    marcar(false);
    sonido.addEventListener('click', function(){ poner(musica.paused); });
  }
  if (!cine) return;

  raiz.classList.add('is-vivo');
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize:true });
  var tactil = window.matchMedia('(pointer: coarse)').matches;
  // Scroll nativo con pasos: cada escena se detiene exacto en cada frase (dedo, rueda, teclado y barra)
  function irA(y){ window.scrollTo({ top:Math.max(0, Math.round(y)), behavior:'smooth' }); }

  // Palabras sueltas para que entren una por una
  document.querySelectorAll('.frase').forEach(function(fr){
    var texto = fr.textContent.trim(), palabras = texto.split(/\s+/);
    fr.setAttribute('aria-label', texto);
    fr.textContent = '';
    palabras.forEach(function(w, i){
      var s = document.createElement('span'); s.className = 'p'; s.style.setProperty('--i', i); s.setAttribute('aria-hidden', 'true');
      s.textContent = w; fr.appendChild(s);
      if (i < palabras.length - 1) fr.appendChild(document.createTextNode(' '));
    });
  });

  // ---- La guirnalda ----
  var todos = [].slice.call(document.querySelectorAll('.guirnalda i'));
  var estado = { luzInicio:0, luzFinal:0, apagonCuadro:0, encendida:false };
  var CORTE = 19, TIEMBLA = 12, BOOM = 17;
  function visibles(){
    var v = todos.filter(function(b){ return b.offsetWidth > 0; });
    var c = (v.length - 1) / 2;
    return v.map(function(b, i){ return { b:b, d:Math.abs(i - c) }; }).sort(function(a, z){ return a.d - z.d; }).map(function(x){ return x.b; });
  }
  var orden = visibles();
  function guirnalda(){
    var oscuro = estado.apagonCuadro >= CORTE;
    var n = Math.round((oscuro ? estado.luzFinal : estado.luzInicio) * orden.length);
    todos.forEach(function(b){ b.classList.remove('on'); });
    for (var i = 0; i < n; i++) orden[i].classList.add('on');
    raiz.classList.toggle('tiembla', !oscuro && estado.apagonCuadro >= TIEMBLA);
  }
  var destello = document.querySelector('.destello');
  function fogonazo(frio, fuerza){
    if (!destello) return;
    destello.classList.toggle('frio', !!frio);
    gsap.killTweensOf(destello);
    if (frio) gsap.timeline().set(destello, { opacity:fuerza }).to(destello, { opacity:.08, duration:.07 }).to(destello, { opacity:fuerza * .8, duration:.05 }).to(destello, { opacity:0, duration:.6, ease:'power2.out' });
    else gsap.fromTo(destello, { opacity:fuerza }, { opacity:0, duration:1.1, ease:'power2.out' });
  }
  function encenderInicio(conMusica){
    if (estado.encendida) return;
    estado.encendida = true;
    var b = document.querySelector('.encender');
    var r = b && !b.hidden ? b.getBoundingClientRect() : null;
    fogonazo(false, conMusica ? .9 : .5);
    // Las luces de la guirnalda se prenden de golpe, del centro hacia afuera, y saltan chispas de colores
    gsap.to(estado, { luzInicio:1, duration:.7, ease:'power1.out', onUpdate:guirnalda });
    var x = r ? (r.left + r.width / 2) : W / 2, y = r ? (r.top + r.height / 2) : H * .4;
    chispazo(x, y, 90, ['#e3242b', '#00a651', '#ffb81c', '#1e73d8', '#fff9ec'], 1);
    chispazo(W / 2, 24, 50, ['#f4c74f', '#f7eedb'], .7);
    if (b) b.hidden = true;
    if (conMusica && musica) poner(true);
  }
  var pista = document.querySelector('.pista');
  if (pista) pista.addEventListener('click', function(ev){
    ev.preventDefault();
    var meta = document.getElementById('portada').offsetTop + H * 1.2;
    irA(meta);
  });
  var botonEncender = document.querySelector('.encender');
  if (botonEncender){
    botonEncender.hidden = false;
    botonEncender.addEventListener('click', function(){
      if (botonEncender.classList.contains('abriendo')) return;
      botonEncender.classList.add('abriendo');
      setTimeout(function(){ encenderInicio(true); }, 220);
    });
  }

  // ---- El escenario ----
  var N = 48, dpr = Math.min(window.devicePixelRatio || 1, 2);
  var lienzo = document.querySelector('.cine-lienzo'), ctx = lienzo.getContext('2d');
  var suave = document.createElement('canvas'), sctx = suave.getContext('2d');
  var nitida = document.createElement('canvas'), nctx = nitida.getContext('2d');
  suave.width = 18; suave.height = 32;
  var W = 0, H = 0, sucio = true;

  var bancos = {};
  function banco(nombre){
    if (bancos[nombre]) return bancos[nombre];
    var b = { imgs:[], pedido:false, listos:0 };
    b.cargar = function(){
      if (b.pedido) return; b.pedido = true;
      // Primero cuadros salteados (0, 24, 47, 12, 36...) para que cualquier punto tenga uno cercano pronto
      var orden = [], visto = {};
      [24, 12, 6, 3, 1].forEach(function(paso){ for (var q = 0; q < N; q += paso) if (!visto[q]){ visto[q] = 1; orden.push(q); } });
      if (!visto[N - 1]) orden.splice(1, 0, N - 1);
      orden.forEach(function(i){
        var im = new Image(); im.decoding = 'async';
        im.onload = im.onerror = function(){ sucio = true; if (++b.listos === N) siguienteBanco(); };
        im.src = '/img/navidad/cuadros/' + nombre + '/' + (i < 10 ? '0' : '') + i + '.webp';
        b.imgs[i] = im;
      });
    };
    b.cuadro = function(f){
      for (var d = 0; d < N; d++){
        var a = b.imgs[f - d], z = b.imgs[f + d];
        if (a && a.complete && a.naturalWidth) return a;
        if (z && z.complete && z.naturalWidth) return z;
      }
      return null;
    };
    return bancos[nombre] = b;
  }

  // Cuando termina un banco, se baja el siguiente de la historia en segundo plano
  function siguienteBanco(){
    for (var k = 0; k < escenas.length; k++) if (!escenas[k].banco.pedido){ escenas[k].banco.cargar(); return; }
  }

  // Escenas en orden; el final reutiliza la casa (último cuadro de la portada)
  var escenas = [].slice.call(document.querySelectorAll('.escena')).map(function(sec){
    return { sec:sec, id:sec.id, banco:banco(sec.getAttribute('data-cuadros')), f:0 };
  });
  var final = document.getElementById('final');
  escenas.push({ sec:final, id:'final', banco:banco('portada'), f:N - 1, fijo:true });

  // La escena siempre completa: nunca se recortan los lados del cuadro (ahí están los personajes).
  // Lo que sobra de pantalla se llena con la misma escena muy suave, y los bordes se funden.
  function ambiente(im, cw, ch){
    sctx.drawImage(im, 0, 0, suave.width, suave.height);
    var es = Math.max(cw / suave.width, ch / suave.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(suave, (cw - suave.width * es) / 2, (ch - suave.height * es) / 2, suave.width * es, suave.height * es);
    ctx.fillStyle = 'rgba(6,12,9,.42)'; ctx.fillRect(0, 0, cw, ch);
  }
  function fundida(im, w, h, vertical){
    if (nitida.width !== w || nitida.height !== h){ nitida.width = w; nitida.height = h; }
    nctx.globalCompositeOperation = 'source-over';
    nctx.clearRect(0, 0, w, h);
    nctx.drawImage(im, 0, 0, w, h);
    nctx.globalCompositeOperation = 'destination-in';
    var g = vertical ? nctx.createLinearGradient(0, 0, 0, h) : nctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(vertical ? .06 : .16, 'rgba(0,0,0,1)'); g.addColorStop(vertical ? .94 : .86, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    nctx.fillStyle = g; nctx.fillRect(0, 0, w, h);
    return nitida;
  }
  function pintarEscena(e, alfa){
    var im = e.banco.cuadro(e.f); if (!im) return;
    var cw = lienzo.width, ch = lienzo.height, iw = im.naturalWidth, ih = im.naturalHeight;
    ctx.globalAlpha = alfa;
    if (cw / ch < .82){
      // Celular y tableta: la escena llena la pantalla como antes, pero nunca recorta más de un 5 % por lado
      var es1 = Math.max(cw / iw, Math.min(ch / ih, cw / iw * 1.12)), w1 = Math.round(iw * es1), h1 = Math.round(ih * es1);
      var x1 = Math.round((cw - w1) / 2), y1 = Math.round((ch - h1) * .45);
      // En el final, la ventana de la familia sube para que el texto quede debajo y no encima
      if (e.fijo) y1 = Math.round(Math.min(y1, ch * .02 - h1 * .18));
      // Primero la escena: cuando entra el texto, la imagen sube lo justo para que las frases
      // queden debajo de los personajes y no encima (nunca más de un 18 % de la imagen)
      if (!e.fijo && e.id !== 'portada' && lectura > .01){
        var tx = e.texto || (e.texto = e.sec.querySelector('.texto'));
        var zona = tx ? (tx.offsetHeight + 72) * dpr : 0;
        var sube = Math.min(h1 * .18, Math.max(0, y1 + h1 - (ch - zona)));
        y1 = Math.round(y1 - sube * lectura);
      }
      if (h1 < ch || y1 + h1 < ch){ ambiente(im, cw, ch); ctx.drawImage(fundida(im, w1, h1, true), x1, y1); }
      else ctx.drawImage(im, x1, y1, w1, h1);
      e.mapa = { x:x1, y:y1, w:w1, h:h1 };
    } else {
      // Pantalla ancha: la escena a toda la altura, completa, fundida en su propia luz
      ambiente(im, cw, ch);
      var w2 = Math.round(iw * (ch / ih)), x2 = Math.round(Math.min(cw - w2, cw * .64 - w2 / 2));
      ctx.drawImage(fundida(im, w2, ch, false), x2, 0);
      e.mapa = { x:x2, y:0, w:w2, h:ch };
    }
    ctx.globalAlpha = 1;
  }

  // Sombra de lectura: oscurece solo donde va el texto
  function sombraTexto(fuerza){
    if (fuerza <= .01) return;
    var cw = lienzo.width, ch = lienzo.height, g;
    if (cw / ch < .82){
      // Sombra solo donde va el texto, abajo; la escena queda con su luz
      g = ctx.createLinearGradient(0, ch * .6, 0, ch);
      g.addColorStop(0, 'rgba(6,12,9,0)'); g.addColorStop(.45, 'rgba(6,12,9,' + (.55 * fuerza) + ')'); g.addColorStop(1, 'rgba(6,12,9,' + (.85 * fuerza) + ')');
      ctx.fillStyle = g; ctx.fillRect(0, ch * .6, cw, ch * .4);
    } else {
      g = ctx.createLinearGradient(0, 0, cw * .55, 0);
      g.addColorStop(0, 'rgba(6,12,9,' + (.75 * fuerza) + ')'); g.addColorStop(1, 'rgba(6,12,9,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cw * .55, ch);
    }
  }

  var activo = { i:0, alfa:1 }, lectura = 0, lecturaMeta = 0;
  function calcularActivo(){
    var y = window.scrollY, entra = H * .7, i = 0, alfa = 1;
    for (var k = 1; k < escenas.length; k++){
      var top = escenas[k].sec.offsetTop;
      if (y > top - entra){ i = k; alfa = Math.min(1, (y - (top - entra)) / entra); }
    }
    if (i !== activo.i || alfa !== activo.alfa){ activo.i = i; activo.alfa = alfa; sucio = true; }
    for (var j = Math.max(0, i - 1); j <= Math.min(escenas.length - 1, i + 2); j++) escenas[j].banco.cargar();
    var a = escenas[i];
    // En el final, primero la escena sola; la sombra para leer llega cuando aparece el texto
    lecturaMeta = (a.conTexto || (a.fijo && final && final.classList.contains('prendido')) || a.id === 'portada') ? 1 : 0;
  }

  function dibujar(){
    if (lienzo.width && Math.abs(lecturaMeta - lectura) > .005){ lectura += (lecturaMeta - lectura) * .12; sucio = true; }
    if (!sucio || !lienzo.width) return;
    sucio = false;
    ctx.fillStyle = '#0a1f16'; ctx.fillRect(0, 0, lienzo.width, lienzo.height);
    if (activo.alfa < 1 && activo.i > 0) pintarEscena(escenas[activo.i - 1], 1);
    pintarEscena(escenas[activo.i], activo.alfa);
    sombraTexto(lectura);
  }

  // ---- Cada escena: cuadro, frases, vela, apagón ----
  var avance = [].slice.call(document.querySelectorAll('.avance span'));
  var progreso = {};
  function pintarAvance(){
    var p = [progreso.portada || 0, progreso['escena-1'] || 0, ((progreso.apagon || 0) + (progreso['escena-2'] || 0)) / 2, progreso['escena-3'] || 0, progreso['escena-4'] || 0];
    avance.forEach(function(s, i){ s.style.setProperty('--p', p[i].toFixed(3)); });
  }

  escenas.forEach(function(e){
    if (e.fijo) return;
    var sec = e.sec, id = e.id;
    var pasos = parseInt(sec.getAttribute('data-pasos'), 10);
    sec.style.setProperty('--pasos', pasos);
    var frases = [].slice.call(sec.querySelectorAll('.frase'));
    var velaEn = sec.getAttribute('data-vela') ? parseInt(sec.getAttribute('data-vela'), 10) : null;
    var vela = { f:velaEn || 0, lista:false };
    var puntos = [0];
    for (var k = 0; k <= pasos; k++) puntos.push((k + .5) / (pasos + 1));
    puntos.push(1);

    function aplicar(p){
      progreso[id] = p; pintarAvance();
      var k = Math.min(pasos, Math.floor(p * (pasos + 1)));
      var f = Math.round(p * (N - 1)), conTexto = false;
      if (id === 'portada'){
        sec.classList.toggle('sale', k >= 1);
        if (p > .12) encenderInicio(false);
      }
      if (id === 'apagon'){
        sec.classList.toggle('golpe', k >= 1);
        conTexto = k >= 2;
        frases.forEach(function(fr){ fr.classList.toggle('actual', conTexto); });
        if (f >= BOOM && estado.apagonCuadro < BOOM && !estado.exploto) explotar(e);
        if (f < TIEMBLA) estado.exploto = false;
        estado.apagonCuadro = f; guirnalda();
      } else if (velaEn !== null){
        var enVela = k >= pasos;
        if (vela.lista && !enVela && p < 1){
          // De regreso: la escena vuelve a la oscuridad y la vela se puede prender otra vez
          if (vela.tw) vela.tw.kill();
          vela.lista = false; vela.f = velaEn; sec.classList.remove('encendida');
        }
        conTexto = k >= 1 && !enVela;
        sec.classList.toggle('pide-vela', enVela && !vela.lista);
        frases.forEach(function(fr, i){ fr.classList.toggle('actual', i === Math.min(k - 1, frases.length - 1)); });
        f = vela.lista ? Math.max(f, Math.round(vela.f)) : Math.min(f, velaEn - 1);
      } else if (frases.length){
        conTexto = k >= 1;
        frases.forEach(function(fr, i){ fr.classList.toggle('actual', i === Math.min(k - 1, frases.length - 1)); });
      }
      sec.classList.toggle('con-texto', conTexto);
      e.conTexto = conTexto;
      if (f !== e.f){ e.f = f; sucio = true; }
      calcularActivo();
    }
    e.aplicar = aplicar;
    e.puntos = puntos;

    if (velaEn !== null){
      var boton = sec.querySelector('.vela');
      boton.hidden = false;
      var prender = function(){
        if (vela.lista) return;
        vela.lista = true; sec.classList.add('encendida'); sec.classList.remove('pide-vela');
        vela.tw = gsap.to(vela, { f:N - 1, duration:3.2, ease:'power1.inOut', onUpdate:function(){ aplicar(progreso[id] || 0); } });
      };
      boton.addEventListener('click', prender);
      e.prender = prender;
    }

    ScrollTrigger.create({
      trigger:sec, start:'top top', end:'bottom bottom',
      onUpdate:function(t){ aplicar(t.progress); },
      onLeave:function(){ if (e.prender) e.prender(); }
    });
  });

  // ---- Navegación por pasos: teclado y barra de avance ----
  function pasosGlobales(){
    var ys = [];
    escenas.forEach(function(e){
      if (!e.puntos) return;
      var y0 = e.sec.offsetTop, rango = e.sec.offsetHeight - H;
      e.puntos.forEach(function(p){ ys.push(Math.round(y0 + p * rango)); });
    });
    if (final){
      ys.push(final.offsetTop);
      // Si el final es más alto que la pantalla, su parte de abajo también es una parada
      var fondo = ScrollTrigger.maxScroll(window);
      if (fondo > final.offsetTop + 24) ys.push(fondo);
    }
    return ys.filter(function(y, i){ return i === 0 || Math.abs(y - ys[i - 1]) > 4; });
  }
  document.addEventListener('keydown', function(ev){
    if (ev.target.closest && ev.target.closest('a, button, input, textarea')) { if (ev.key === ' ') return; }
    var abajo = ['ArrowDown', 'PageDown', ' '].indexOf(ev.key) >= 0, arriba = ['ArrowUp', 'PageUp'].indexOf(ev.key) >= 0;
    if (!abajo && !arriba) return;
    ev.preventDefault();
    var ys = pasosGlobales(), y = window.scrollY, meta = null;
    if (abajo){ for (var i = 0; i < ys.length; i++) if (ys[i] > y + 6){ meta = ys[i]; break; } }
    else { for (var j = ys.length - 1; j >= 0; j--) if (ys[j] < y - 6){ meta = ys[j]; break; } }
    if (meta !== null) irA(meta);
  });
  var destinos = ['portada', 'escena-1', 'apagon', 'escena-3', 'escena-4'], nombres = ['el inicio', 'la escena 1', 'la escena 2', 'la escena 3', 'la escena 4'];
  avance.forEach(function(sp, i){
    sp.setAttribute('role', 'button'); sp.tabIndex = 0; sp.setAttribute('aria-label', 'Ir a ' + nombres[i]);
    var ir = function(){
      var e = escenas.filter(function(x){ return x.id === destinos[i]; })[0]; if (!e) return;
      var rango = e.sec.offsetHeight - H;
      irA(e.sec.offsetTop + (i === 0 ? 0 : e.puntos[2] * rango));
    };
    sp.addEventListener('click', ir);
    sp.addEventListener('keydown', function(ev){ if (ev.key === 'Enter'){ ev.preventDefault(); ir(); } });
  });

  // ---- Chispas: el destello al encender y la explosión del transformador ----
  var chispas = [], rayos = [], bolas = [];
  function chispazo(x, y, n, colores, fuerza){
    for (var i = 0; i < n; i++){
      var a = Math.random() * 6.2832, v = (2 + Math.random() * 9) * fuerza;
      chispas.push({ x:x * dpr, y:y * dpr, vx:Math.cos(a) * v * dpr, vy:(Math.sin(a) * v - 3 * fuerza) * dpr, vida:1, baja:.012 + Math.random() * .02, c:colores[i % colores.length], g:.22 * dpr });
    }
  }
  function explotar(e){
    estado.exploto = true;
    // El transformador está arriba a la izquierda del cuadro (en el poste, detrás de la casa)
    var m = e.mapa, x = W * .12, y = H * .36;
    if (m){ x = (m.x + m.w * .08) / dpr; y = (m.y + m.h * .41) / dpr; }
    x = Math.max(W * .08, Math.min(W * .92, x));
    fogonazo(true, .85);
    chispazo(x, y, 260, ['#ffffff', '#dfe9ff', '#f4c74f', '#ff9b3d', '#ffffff'], 1.7);
    bolas.push({ x:x * dpr, y:y * dpr, r:10 * dpr, vida:1 });
    setTimeout(function(){ chispazo(x, y, 90, ['#f4c74f', '#ff9b3d', '#ffffff'], 1.1); }, 160);
    for (var k = 0; k < 5; k++) rayos.push({ x:x * dpr, y:y * dpr, a:Math.random() * 6.2832, l:(80 + Math.random() * 160) * dpr, vida:1 });
    var tiembla = gsap.timeline();
    for (var j = 0; j < 9; j++) tiembla.to('.escenario-fijo, #apagon .pantalla', { x:(Math.random() - .5) * 22 * (1 - j / 9), y:(Math.random() - .5) * 16 * (1 - j / 9), duration:.05, ease:'none' });
    tiembla.to('.escenario-fijo, #apagon .pantalla', { x:0, y:0, duration:.08 });
    if (navigator.vibrate) try { navigator.vibrate([60, 40, 180]); } catch (err){}
  }
  var escarchaHasta = 0;
  function pintarChispas(){
    if (performance.now() < escarchaHasta){
      for (var e2 = 0; e2 < 3; e2++) chispas.push({ x:Math.random() * nv.width, y:-10, vx:(Math.random() - .5) * dpr, vy:(1 + Math.random() * 2) * dpr, vida:1, baja:.004 + Math.random() * .004, c:['#ffc72c', '#ffb81c', '#fff9ec', '#e3242b', '#00a651'][e2 + Math.floor(Math.random() * 3)], g:.01 * dpr, papel:true, giro:Math.random() * 6.28 });
    }
    if (!chispas.length && !rayos.length && !bolas.length) return;
    for (var q = bolas.length - 1; q >= 0; q--){
      var o = bolas[q]; o.vida -= .06; o.r += 18 * dpr;
      if (o.vida <= 0){ bolas.splice(q, 1); continue; }
      nvx.globalAlpha = o.vida * .9; nvx.fillStyle = '#f2f6ff';
      nvx.beginPath(); nvx.arc(o.x, o.y, o.r * .55, 0, 6.2832); nvx.fill();
      nvx.globalAlpha = o.vida; nvx.strokeStyle = '#ffffff'; nvx.lineWidth = 6 * dpr * o.vida;
      nvx.beginPath(); nvx.arc(o.x, o.y, o.r, 0, 6.2832); nvx.stroke();
    }
    nvx.lineCap = 'round';
    for (var i = chispas.length - 1; i >= 0; i--){
      var c = chispas[i];
      c.vx *= .97; c.vy = c.vy * .97 + c.g; c.x += c.vx; c.y += c.vy; c.vida -= c.baja;
      if (c.vida <= 0 || c.y > nv.height + 20){ chispas.splice(i, 1); continue; }
      if (c.papel){
        c.giro += .15; c.vx += Math.sin(c.giro) * .05 * dpr;
        nvx.globalAlpha = Math.min(1, c.vida * 1.5); nvx.fillStyle = c.c;
        var anc = 6 * dpr * Math.abs(Math.cos(c.giro)) + dpr;
        nvx.fillRect(c.x - anc / 2, c.y - 2 * dpr, anc, 4 * dpr);
        continue;
      }
      nvx.globalAlpha = c.vida; nvx.strokeStyle = c.c; nvx.lineWidth = 3.2 * dpr * c.vida + .8;
      nvx.beginPath(); nvx.moveTo(c.x - c.vx * 2.2, c.y - c.vy * 2.2); nvx.lineTo(c.x, c.y); nvx.stroke();
    }
    for (var r = rayos.length - 1; r >= 0; r--){
      var z = rayos[r]; z.vida -= .07;
      if (z.vida <= 0){ rayos.splice(r, 1); continue; }
      nvx.globalAlpha = z.vida; nvx.strokeStyle = '#eaf1ff'; nvx.lineWidth = 2.5 * dpr;
      nvx.beginPath(); nvx.moveTo(z.x, z.y);
      var px = z.x, py = z.y;
      for (var s2 = 1; s2 <= 7; s2++){
        px = z.x + Math.cos(z.a) * z.l * s2 / 7 + (Math.random() - .5) * 26 * dpr;
        py = z.y + Math.sin(z.a) * z.l * s2 / 7 + (Math.random() - .5) * 26 * dpr;
        nvx.lineTo(px, py);
      }
      nvx.stroke();
    }
    nvx.globalAlpha = 1;
  }

  // ---- Nieve ----
  var nv = document.querySelector('.cine-nieve'), nvx = nv.getContext('2d'), copos = [], vel = 0, oculto = false;
  function nieveMedir(){
    nv.width = Math.round(W * dpr); nv.height = Math.round(H * dpr);
    var n = W < 700 ? 60 : 130;
    copos = [];
    for (var i = 0; i < n; i++) copos.push({ x:Math.random(), y:Math.random(), r:.6 + Math.random() * 2.2, v:.0006 + Math.random() * .0014, o:Math.random() * 6.28 });
  }
  document.addEventListener('visibilitychange', function(){ oculto = document.hidden; });
  function nieve(){
    if (oculto || !nv.width) return;
    var cw = nv.width, ch = nv.height;
    nvx.clearRect(0, 0, cw, ch);
    nvx.fillStyle = 'rgba(247,238,219,.85)';
    vel *= .94;
    var empuje = 1 + Math.abs(vel) * 6, dir = vel < -.2 ? -1 : 1;
    for (var i = 0; i < copos.length; i++){
      var c = copos[i];
      c.o += .01; c.y += c.v * empuje * dir; c.x += Math.sin(c.o) * .0004;
      if (c.y > 1.02){ c.y = -.02; c.x = Math.random(); }
      if (c.y < -.02){ c.y = 1.02; }
      nvx.beginPath(); nvx.arc(c.x * cw, c.y * ch, c.r * dpr, 0, 6.2832); nvx.fill();
    }
    pintarChispas();
  }
  // Un solo imán para toda la historia: hacia abajo va a la frase siguiente, hacia arriba a la anterior,
  // y nunca deja la pantalla entre dos escenas ni después del final.
  var volver = document.querySelector('.volver'), relojVolver = null;
  function mostrarVolver(si){
    if (!volver) return;
    volver.classList.toggle('ver', si);
    clearTimeout(relojVolver);
    if (si) relojVolver = setTimeout(function(){ volver.classList.remove('ver'); }, 3500);
  }
  ScrollTrigger.create({
    start:0, end:'max',
    onUpdate:function(t){
      vel = Math.max(-1, Math.min(1, t.getVelocity() / 3000)); calcularActivo();
      var y = window.scrollY;
      if (t.direction < 0 && y > H * 1.2 && (!final || y < final.offsetTop - H * .5)) mostrarVolver(true);
      else if (t.direction > 0 || y < H * .6) mostrarVolver(false);
    },
    snap:{
      snapTo:function(v, t){
        var max = ScrollTrigger.maxScroll(window); if (!max) return v;
        var ys = pasosGlobales(), y = v * max, dir = t.direction, meta = null, i;
        if (dir > 0){ for (i = 0; i < ys.length; i++) if (ys[i] >= y - 2){ meta = ys[i]; break; } }
        else { for (i = ys.length - 1; i >= 0; i--) if (ys[i] <= y + 2){ meta = ys[i]; break; } }
        if (meta === null) meta = dir > 0 ? ys[ys.length - 1] : 0;
        return Math.min(1, meta / max);
      },
      duration:{ min:.3, max:.8 }, delay:tactil ? .06 : .14, ease:'power2.inOut', inertia:false
    }
  });

  // Volver al inicio: un fundido corto a la noche, salto arriba y la historia queda lista para empezar
  function alInicio(ev){
    if (ev) ev.preventDefault();
    mostrarVolver(false);
    var velo = document.querySelector('.destello');
    velo.classList.add('noche');
    gsap.to(velo, { opacity:1, duration:.35, ease:'power1.in', onComplete:function(){
      if (reiniciarFinal) reiniciarFinal();
      window.scrollTo({ top:0, behavior:'instant' });
      ScrollTrigger.update();
      gsap.to(velo, { opacity:0, duration:.6, delay:.15, ease:'power1.out', onComplete:function(){ velo.classList.remove('noche'); } });
    } });
  }
  if (volver){ volver.hidden = false; volver.addEventListener('click', alInicio); }
  var otraVez = document.querySelector('.otra-vez');
  if (otraVez) otraVez.addEventListener('click', alInicio);
  var reiniciarFinal = null;

  var serie = 0, relojSerie = null;
  function cambiarSerie(){
    raiz.classList.remove('serie-1', 'serie-2', 'serie-3');
    serie = serie % 3 + 1; raiz.classList.add('serie-' + serie);
  }
  // ---- El final: la persona vuelve a encender la luz ----
  var relumbre = document.querySelector('.relumbre');
  if (final && relumbre){
    relumbre.hidden = false;
    var toques = 0, espera = null;
    var completar = function(){
      if (final.classList.contains('prendido')) return;
      toques = 4; estado.luzFinal = 1; guirnalda();
      final.classList.add('prendido'); sucio = true; calcularActivo();
      // Como las series musicales de los 90: la guirnalda cambia de juego y cae escarcha
      escarchaHasta = performance.now() + 7000;
      cambiarSerie();
      if (!relojSerie) relojSerie = setInterval(cambiarSerie, 3600);
    };
    var textoRelumbre = relumbre.querySelector('.texto-boton').textContent;
    reiniciarFinal = function(){
      clearTimeout(espera); espera = null; toques = 0;
      final.classList.remove('prendido'); estado.luzFinal = 0; guirnalda();
      relumbre.querySelector('.texto-boton').textContent = textoRelumbre;
      clearInterval(relojSerie); relojSerie = null; raiz.classList.remove('serie-1', 'serie-2', 'serie-3');
    };
    relumbre.addEventListener('click', function(){
      toques++;
      gsap.to(estado, { luzFinal:toques / 4, duration:.35, ease:'none', onUpdate:guirnalda });
      if (toques >= 4) setTimeout(completar, 380);
      else relumbre.querySelector('.texto-boton').textContent = 'Sigue tocando (' + toques + ' de 4)';
    });
    ScrollTrigger.create({ trigger:final, start:'top 40%', onEnter:function(){ if (!espera) espera = setTimeout(function(){ gsap.to(estado, { luzFinal:1, duration:1, ease:'none', onUpdate:guirnalda, onComplete:completar }); }, 8000); } });
  }

  function medir(){
    W = window.innerWidth; H = window.innerHeight;
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
    nieveMedir(); sucio = true;
  }
  window.addEventListener('resize', function(){ orden = visibles(); guirnalda(); medir(); calcularActivo(); });
  gsap.ticker.add(function(){ dibujar(); nieve(); });
  medir();
  escenas[0].banco.cargar();
  escenas.forEach(function(e){ if (e.aplicar) e.aplicar(0); });
  ScrollTrigger.refresh();
  calcularActivo();
  guirnalda();
})();
