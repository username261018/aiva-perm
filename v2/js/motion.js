/* AIVA motion: top height, menu, map, words, reveal, marks, glow, panel, spot, tilt */
(function () {
  var d = document.documentElement, on = d.classList.contains('m-on');
  var top = document.querySelector('.top');
  function setTop() { if (top) d.style.setProperty('--top-h', top.offsetHeight + 'px'); }
  setTop(); if (window.ResizeObserver && top) new ResizeObserver(setTop).observe(top);

  var bur = document.querySelector('.burger'), menu = document.getElementById('menu');
  function closeMenu() { menu.classList.remove('open'); bur.setAttribute('aria-expanded', 'false'); }
  if (bur && menu) {
    bur.addEventListener('click', function () { var o = menu.classList.toggle('open'); bur.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { closeMenu(); bur.focus(); } });
  }

  document.querySelectorAll('[data-map]').forEach(function (b) {
    b.addEventListener('click', function () {
      var box = b.closest('.map'), f = document.createElement('iframe');
      f.src = b.getAttribute('data-map'); f.title = 'Карта: ' + (box.getAttribute('data-addr') || '');
      f.setAttribute('allowfullscreen', ''); f.setAttribute('loading', 'lazy');
      box.innerHTML = ''; box.appendChild(f); box.classList.add('loaded');
    });
  });

  if (!on) return;

  document.querySelectorAll('[data-split]').forEach(function (h) {
    var i = 0;
    (function walk(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            var w = document.createElement('span'), wi = document.createElement('span');
            w.className = 'w'; wi.className = 'wi'; wi.style.setProperty('--wi', i++); wi.textContent = p;
            w.appendChild(wi); frag.appendChild(w);
          });
          n.replaceChild(frag, c);
        } else if (c.nodeType === 1 && !c.classList.contains('w')) walk(c);
      });
    })(h);
    h.setAttribute('aria-label', h.textContent);
  });
  document.querySelectorAll('[data-stg]').forEach(function (p) {
    Array.prototype.slice.call(p.children).forEach(function (c, i) { c.style.setProperty('--i', i); });
  });

  var glyphs = '+×/·:#';
  document.querySelectorAll('[data-mark]').forEach(function (el) {
    var txt = el.textContent, real = document.createElement('span'), tw = document.createElement('span');
    real.className = 'mk-real'; real.textContent = txt; tw.className = 'mk-twin'; tw.setAttribute('aria-hidden', 'true');
    tw.textContent = txt.replace(/\S/g, function () { return glyphs[Math.random() * glyphs.length | 0]; });
    el.textContent = ''; el.appendChild(real); el.appendChild(tw); el._mk = { txt: txt, tw: tw };
  });
  function playMark(el) {
    var m = el._mk; if (!m || m.done) return; m.done = true; var t0 = performance.now(), dur = 700;
    (function step(t) {
      var k = Math.min(1, (t - t0) / dur), n = Math.floor(m.txt.length * k);
      m.tw.textContent = m.txt.slice(0, n) + m.txt.slice(n).replace(/\S/g, function () { return glyphs[Math.random() * glyphs.length | 0]; });
      if (k < 1) requestAnimationFrame(step); else el.classList.add('mk-done');
    })(t0);
  }

  var els = Array.prototype.slice.call(document.querySelectorAll('[data-rv],[data-split],[data-mark]'));
  function show(el) {
    if (el.classList.contains('in')) return; el.classList.add('in');
    if (el.hasAttribute('data-mark')) playMark(el);
    if (el.hasAttribute('data-cur')) setTimeout(function () { el.classList.add('done'); }, 1500);
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
  function sweep() { var h = innerHeight; els.forEach(function (el) { if (!el.classList.contains('in') && el.getBoundingClientRect().top < h) show(el); }); }
  setTimeout(function () { els.forEach(function (el) { io.observe(el); }); sweep(); }, 300);
  addEventListener('scroll', sweep, { passive: true }); addEventListener('load', sweep);
  addEventListener('hashchange', function () { setTimeout(sweep, 60); });
  addEventListener('beforeprint', function () { els.forEach(show); });
  d.classList.add('m-ready');

  var glow = document.querySelector('[data-glow]'), gw = [];
  if (glow) {
    var parts = glow.textContent.split(/(\s+)/); glow.textContent = '';
    parts.forEach(function (p) { if (/^\s*$/.test(p)) { glow.appendChild(document.createTextNode(p)); return; } var s = document.createElement('span'); s.className = 'gw'; s.textContent = p; glow.appendChild(s); gw.push(s); });
  }
  var panel = document.querySelector('[data-panel]'), ticking = false;
  function frame() {
    ticking = false; var h = innerHeight;
    if (glow) { var r = glow.getBoundingClientRect(), k = Math.min(1, Math.max(0, (h * 0.9 - r.top) / (h * 0.45))), n = Math.round(gw.length * k); gw.forEach(function (s, i) { s.classList.toggle('lit', i < n); }); }
    if (panel) { var pr = panel.getBoundingClientRect(), p = Math.min(1, Math.max(0, (h - pr.top) / (h * 0.6))); panel.style.setProperty('--fx', (48 * (1 - p)).toFixed(1) + 'px'); }
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); req();

  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    var spot = document.querySelector('.spot'), tilt = document.querySelector('[data-tilt]'), mx = 0, my = 0, raf = 0;
    addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!raf) raf = requestAnimationFrame(function () {
        raf = 0;
        if (spot) spot.style.transform = 'translate(' + (mx - 260) + 'px,' + (my - 260) + 'px)';
        if (tilt) { var r = tilt.getBoundingClientRect(), dx = (mx - (r.left + r.width / 2)) / innerWidth, dy = (my - (r.top + r.height / 2)) / innerHeight;
          tilt.style.transform = 'perspective(900px) rotateY(' + (dx * 8).toFixed(2) + 'deg) rotateX(' + (-dy * 6).toFixed(2) + 'deg)'; }
      });
    }, { passive: true });
  }
})();
