/* TNGS · comportamiento mínimo. El sitio se lee completo sin JavaScript:
   esto solo suma animaciones de entrada, la demo de Pulso y el armado del mail de contacto. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Año en el pie
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Entradas suaves al hacer scroll
  var reveals = document.querySelectorAll('.reveal');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // Título del hero: la segunda palabra pasa por rápido e inteligente y se queda en eficiente.
  // Corre una sola vez. El lugar de la palabra tiene ancho fijo (CSS), así "Despachá" no se mueve.
  // Cada palabra se parte en letras que entran y salen escalonadas (--i). El degradé se reparte
  // sobre la palabra entera: cada letra corre su fondo según su posición, así se ve continuo.
  document.querySelectorAll('[data-rotate]').forEach(function (rot) {
    var words = Array.prototype.slice.call(rot.querySelectorAll('.w'));
    var last = words.length - 1;
    words.forEach(function (w) {
      var txt = w.textContent;
      w.textContent = '';
      Array.from(txt).forEach(function (ch, k) {
        var s = document.createElement('span');
        s.className = 'ch';
        s.style.setProperty('--i', k);
        s.textContent = ch;
        w.appendChild(s);
      });
    });
    function paint() {
      words.forEach(function (w) {
        var width = w.offsetWidth;
        w.querySelectorAll('.ch').forEach(function (c) {
          c.style.backgroundSize = width + 'px 100%';
          c.style.backgroundPosition = (-c.offsetLeft) + 'px 0';
        });
      });
    }
    function show(n) {
      words.forEach(function (w, k) { w.classList.toggle('on', k === n); w.classList.toggle('out', k < n); });
    }
    var resizing;
    window.addEventListener('resize', function () { clearTimeout(resizing); resizing = setTimeout(paint, 120); });
    var i = 0;
    var start = function () {
      paint();
      if (reduce) { show(last); return; }
      var t = setInterval(function () { i += 1; show(i); if (i >= last) clearInterval(t); }, 1700);
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
  });

  // Demos de Pulso: avanzan por pasos (data-step).
  // data-until oculta un estado cuando llega el siguiente (por ejemplo, amarillo provisorio y después rojo).
  // data-done marca una pregunta como respondida. Los campos .f muestran data-empty hasta que se cargan.
  document.querySelectorAll('[data-demo]').forEach(function (demo) {
    var items = Array.prototype.slice.call(demo.querySelectorAll('[data-step]'));
    var dones = Array.prototype.slice.call(demo.querySelectorAll('[data-done]'));
    var max = Math.max.apply(null, items.map(function (e) { return +e.getAttribute('data-step'); }));
    var empty = demo.getAttribute('data-empty') || 'Escuchando';
    var timer = demo.querySelector('.timer');
    var step = 0, tick = null, playing = false;

    function paint() {
      items.forEach(function (e) {
        var on = +e.getAttribute('data-step') <= step;
        if (e.hasAttribute('data-until')) {
          var active = on && step < +e.getAttribute('data-until');
          e.classList.toggle('gone', !active);
          e.classList.toggle('shown', active);
        } else if (e.classList.contains('f')) {
          var b = e.querySelector('b');
          if (!b.hasAttribute('data-v')) b.setAttribute('data-v', b.innerHTML);
          b.innerHTML = on ? b.getAttribute('data-v') : empty;
          e.classList.toggle('filled', on);
          e.classList.toggle('empty', !on);
        } else {
          e.classList.toggle('pending', !on);
          e.classList.toggle('shown', on);
        }
      });
      dones.forEach(function (e) { e.classList.toggle('done', +e.getAttribute('data-done') <= step); });
      if (timer) timer.textContent = '00:' + String(step * 6).padStart(2, '0');
    }
    function run() {
      if (playing) return;
      playing = true; step = 1; paint();
      tick = setInterval(function () {
        step += 1; paint();
        if (step >= max) {
          clearInterval(tick);
          setTimeout(function () { playing = false; run(); }, 7000);
        }
      }, 1500);
    }
    if (reduce || !('IntersectionObserver' in window)) { step = max; paint(); return; }
    step = 1; paint();
    // Arranca cuando la demo entra en los dos tercios de arriba de la pantalla, aunque sea más alta que la pantalla.
    var seen = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { run(); seen.disconnect(); }
    }, { threshold: 0, rootMargin: '0px 0px -35% 0px' });
    seen.observe(demo);
  });

  // Contacto: arma el mail para ventas con lo que cargó la persona
  var form = document.querySelector('[data-contact]');
  if (form) {
    var tema = new URLSearchParams(location.search).get('tema');
    if (tema) {
      var box = form.querySelector('input[name="interes"][value="' + tema + '"]');
      if (box) box.checked = true;
    }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var d = new FormData(form);
      var intereses = d.getAll('interes').join(', ') || 'Sin especificar';
      var subject = 'Consulta web: ' + intereses + (d.get('empresa') ? ' · ' + d.get('empresa') : '');
      var body = [
        'Nombre: ' + (d.get('nombre') || ''),
        'Empresa: ' + (d.get('empresa') || ''),
        'Cargo: ' + (d.get('cargo') || ''),
        'Teléfono: ' + (d.get('telefono') || ''),
        'Me interesa: ' + intereses,
        '',
        d.get('mensaje') || ''
      ].join('\n');
      location.href = 'mailto:ventas@tngs.com.ar?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }
})();
