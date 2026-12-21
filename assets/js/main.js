/* TNGS · comportamiento mínimo. El sitio se lee completo sin JavaScript:
   esto solo suma animaciones de entrada, la demo de Pulse y el envío del formulario de contacto. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // En celular todo aparece de entrada, sin fundidos, y las demos de Pulse se muestran terminadas.
  var small = window.matchMedia && window.matchMedia('(max-width: 640px)').matches;

  // Año en el pie
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Entradas suaves al hacer scroll
  var reveals = document.querySelectorAll('.reveal');
  if (!reduce && !small && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // Título del hero: la segunda palabra pasa por rápido e inteligente y se queda en eficiente.
  // Corre una sola vez. El lugar de la palabra tiene ancho fijo (CSS), así "Despachá" no se mueve.
  document.querySelectorAll('[data-rotate]').forEach(function (rot) {
    var words = Array.prototype.slice.call(rot.querySelectorAll('.w'));
    var last = words.length - 1;
    function show(n) {
      words.forEach(function (w, k) { w.classList.toggle('on', k === n); w.classList.toggle('out', k < n); });
    }
    if (reduce) { show(last); return; }
    var i = 0;
    var start = function () {
      var t = setInterval(function () { i += 1; show(i); if (i >= last) clearInterval(t); }, 1600);
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
  });

  // Demos de Pulse: avanzan por pasos (data-step).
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
    if (reduce || small || !('IntersectionObserver' in window)) { step = max; paint(); return; }
    step = 1; paint();
    // Arranca cuando la demo entra en los dos tercios de arriba de la pantalla, aunque sea más alta que la pantalla.
    var seen = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { run(); seen.disconnect(); }
    }, { threshold: 0, rootMargin: '0px 0px -35% 0px' });
    seen.observe(demo);
  });

  // Contacto: con la access key de Web3Forms en data-key, la consulta se envía sin salir de la página.
  // Sin clave, o si el envío falla, se arma el mail para ventas como antes.
  var form = document.querySelector('[data-contact]');
  if (form) {
    var key = (form.getAttribute('data-key') || '').trim();
    var ready = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key);
    var note = form.querySelector('.note');
    var status = form.querySelector('.form-status');
    var button = form.querySelector('button[type="submit"]');
    var label = button ? button.textContent : '';
    if (!ready && note) note.textContent = 'Se abre tu programa de correo con el mensaje listo para enviar a ventas@tngs.com.ar.';

    // ?tema=cedi marca un interés. ?tema=cedi,riven marca varios (lo usa el sitio de Riven).
    var tema = new URLSearchParams(location.search).get('tema');
    if (tema && /^[a-z]+(,[a-z]+)*$/.test(tema)) {
      tema.split(',').forEach(function (t) {
        var box = form.querySelector('input[name="interes"][value="' + t + '"]');
        if (box) box.checked = true;
      });
    }

    var show = function (html, ok) {
      if (!status) return;
      status.innerHTML = html;
      status.className = 'form-status ' + (ok ? 'ok' : 'err');
      status.hidden = false;
    };
    var collect = function () {
      var d = new FormData(form);
      var intereses = Array.prototype.map.call(form.querySelectorAll('input[name="interes"]:checked'), function (i) {
        return i.parentNode.textContent.trim();
      }).join(', ') || 'Sin especificar';
      return {
        d: d,
        intereses: intereses,
        subject: 'Consulta web: ' + intereses + (d.get('empresa') ? ' · ' + d.get('empresa') : '')
      };
    };
    var mailto = function (x) {
      var body = [
        'Nombre: ' + (x.d.get('nombre') || ''),
        'Empresa: ' + (x.d.get('empresa') || ''),
        'Email: ' + (x.d.get('email') || ''),
        'Teléfono: ' + (x.d.get('telefono') || ''),
        'Cargo: ' + (x.d.get('cargo') || ''),
        'Me interesa: ' + x.intereses,
        '',
        x.d.get('mensaje') || ''
      ].join('\n');
      location.href = 'mailto:ventas@tngs.com.ar?subject=' + encodeURIComponent(x.subject) + '&body=' + encodeURIComponent(body);
    };
    var thanks = 'Recibimos tu consulta. Te respondemos desde ventas@tngs.com.ar.';

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var x = collect();
      // Campo trampa: las personas no lo ven, los bots lo completan. Se descarta sin avisar.
      if (x.d.get('sitio_web')) { form.reset(); show(thanks, true); return; }
      if (!ready) { mailto(x); return; }
      button.disabled = true;
      button.textContent = 'Enviando';
      if (status) status.hidden = true;
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: key,
          subject: x.subject,
          from_name: 'Sitio TNGS',
          email: x.d.get('email') || '',
          Nombre: x.d.get('nombre') || '',
          Empresa: x.d.get('empresa') || '',
          'Teléfono': x.d.get('telefono') || '',
          Cargo: x.d.get('cargo') || '',
          'Le interesa': x.intereses,
          Mensaje: x.d.get('mensaje') || ''
        })
      })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j || !j.success) throw new Error('rechazado');
          form.reset();
          show(thanks, true);
        })
        .catch(function () {
          show('No pudimos enviar la consulta. Probá de nuevo en unos minutos o escribinos a <a href="mailto:ventas@tngs.com.ar">ventas@tngs.com.ar</a>.', false);
        })
        .then(function () { button.disabled = false; button.textContent = label; });
    });
  }
})();
