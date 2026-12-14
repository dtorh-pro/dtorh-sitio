/* Historia de Navidad · dtorh.click/navidad · v6 (un solo escenario a pantalla completa)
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
  if (window.Lenis && !tactil){
    var lenis = new Lenis({ lerp:.1, smoothWheel:true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function(t){ lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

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
  var CORTE = 19, TIEMBLA = 12;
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
  function encenderInicio(conMusica){
    if (estado.encendida) return;
    estado.encendida = true;
    gsap.to(estado, { luzInicio:1, duration:1.4, ease:'none', onUpdate:guirnalda });
    var b = document.querySelector('.encender'); if (b) b.hidden = true;
    if (conMusica && musica) poner(true);
  }
  var botonEncender = document.querySelector('.encender');
  if (botonEncender){ botonEncender.hidden = false; botonEncender.addEventListener('click', function(){ encenderInicio(true); }); }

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

  function pintarEscena(e, alfa){
    var im = e.banco.cuadro(e.f); if (!im) return;
    var cw = lienzo.width, ch = lienzo.height, iw = im.naturalWidth, ih = im.naturalHeight;
    ctx.globalAlpha = alfa;
    if (cw / ch < .82){
      // Celular y tableta vertical: la escena llena la pantalla
      var e1 = Math.max(cw / iw, ch / ih), w1 = iw * e1, h1 = ih * e1;
      ctx.drawImage(im, (cw - w1) / 2, (ch - h1) / 2, w1, h1);
    } else {
      // Pantalla ancha: la misma escena muy suave de fondo y la escena nítida fundida en ella
      sctx.drawImage(im, 0, 0, suave.width, suave.height);
      var es = Math.max(cw / suave.width, ch / suave.height);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(suave, (cw - suave.width * es) / 2, (ch - suave.height * es) / 2, suave.width * es, suave.height * es);
      ctx.fillStyle = 'rgba(5,9,15,.45)'; ctx.fillRect(0, 0, cw, ch);
      var w2 = Math.round(iw * (ch / ih));
      if (nitida.width !== w2 || nitida.height !== ch){ nitida.width = w2; nitida.height = ch; }
      nctx.globalCompositeOperation = 'source-over';
      nctx.clearRect(0, 0, w2, ch);
      nctx.drawImage(im, 0, 0, w2, ch);
      nctx.globalCompositeOperation = 'destination-in';
      var g = nctx.createLinearGradient(0, 0, w2, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.24, 'rgba(0,0,0,1)'); g.addColorStop(.76, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      nctx.fillStyle = g; nctx.fillRect(0, 0, w2, ch);
      ctx.drawImage(nitida, Math.round(cw * .64 - w2 / 2), 0);
    }
    ctx.globalAlpha = 1;
  }

  // Sombra de lectura: oscurece solo donde va el texto
  function sombraTexto(fuerza){
    if (fuerza <= .01) return;
    var cw = lienzo.width, ch = lienzo.height, g;
    if (cw / ch < .82){
      g = ctx.createLinearGradient(0, ch * .42, 0, ch);
      g.addColorStop(0, 'rgba(5,9,15,0)'); g.addColorStop(.5, 'rgba(5,9,15,' + (.7 * fuerza) + ')'); g.addColorStop(1, 'rgba(5,9,15,' + (.9 * fuerza) + ')');
      ctx.fillStyle = g; ctx.fillRect(0, ch * .42, cw, ch * .58);
    } else {
      g = ctx.createLinearGradient(0, 0, cw * .55, 0);
      g.addColorStop(0, 'rgba(5,9,15,' + (.75 * fuerza) + ')'); g.addColorStop(1, 'rgba(5,9,15,0)');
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
    lecturaMeta = (a.conTexto || a.fijo || a.id === 'portada') ? 1 : 0;
  }

  function dibujar(){
    if (lienzo.width && Math.abs(lecturaMeta - lectura) > .005){ lectura += (lecturaMeta - lectura) * .12; sucio = true; }
    if (!sucio || !lienzo.width) return;
    sucio = false;
    ctx.fillStyle = '#0b1420'; ctx.fillRect(0, 0, lienzo.width, lienzo.height);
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
        estado.apagonCuadro = f; guirnalda();
      } else if (velaEn !== null){
        var enVela = k >= pasos;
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

    if (velaEn !== null){
      var boton = sec.querySelector('.vela');
      boton.hidden = false;
      var prender = function(){
        if (vela.lista) return;
        vela.lista = true; sec.classList.add('encendida'); sec.classList.remove('pide-vela');
        gsap.to(vela, { f:N - 1, duration:3.2, ease:'power1.inOut', onUpdate:function(){ aplicar(progreso[id] || 0); } });
      };
      boton.addEventListener('click', prender);
      e.prender = prender;
    }

    ScrollTrigger.create({
      trigger:sec, start:'top top', end:'bottom bottom',
      onUpdate:function(t){ aplicar(t.progress); },
      onLeave:function(){ if (e.prender) e.prender(); },
      snap: tactil ? { snapTo:puntos, duration:{ min:.25, max:.7 }, delay:.06, ease:'power1.inOut' } : false
    });
  });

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
  }
  ScrollTrigger.create({ start:0, end:'max', onUpdate:function(t){ vel = Math.max(-1, Math.min(1, t.getVelocity() / 3000)); calcularActivo(); } });

  // ---- El final: la persona vuelve a encender la luz ----
  var relumbre = document.querySelector('.relumbre');
  if (final && relumbre){
    relumbre.hidden = false;
    var toques = 0, espera = null;
    var completar = function(){
      if (final.classList.contains('prendido')) return;
      toques = 4; estado.luzFinal = 1; guirnalda();
      final.classList.add('prendido');
    };
    relumbre.addEventListener('click', function(){
      toques++;
      gsap.to(estado, { luzFinal:toques / 4, duration:.35, ease:'none', onUpdate:guirnalda });
      if (toques >= 4) setTimeout(completar, 380);
      else relumbre.textContent = 'Sigue tocando (' + toques + ' de 4)';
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
