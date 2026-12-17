(function () {
  var d = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* intro veil on the first visit, a plain teal cover on repeat visits */
  var veil = document.querySelector('.intro');
  var mode = d.classList.contains('veil') ? 'veil' : d.classList.contains('hold') ? 'hold' : '';
  if (veil && mode) {
    var t0 = performance.now(), min = mode === 'veil' ? 1200 : 0, cap = mode === 'veil' ? 2500 : 3000;
    var line = veil.querySelector('.intro-line i'), lifted = false;
    var firsts = [].slice.call(document.querySelectorAll('img[data-first]')).filter(function (i) {
      return mode === 'veil' || !i.closest('.intro');
    });
    var total = firsts.length + 1, done = 0;
    var lift = function () {
      if (lifted) return; lifted = true;
      try { localStorage.setItem('c9-seen', '1'); } catch (e) {}
      if (reduce) { d.classList.remove('veil', 'hold'); return; }
      veil.classList.add('lifting');
      d.classList.remove('veil', 'hold');
      setTimeout(function () { veil.classList.remove('lifting'); }, 900);
    };
    var step = function () {
      done++;
      if (line) line.style.transform = 'scaleX(' + Math.min(1, done / total).toFixed(3) + ')';
      if (done >= total) setTimeout(lift, Math.max(0, min - (performance.now() - t0)));
    };
    firsts.forEach(function (i) {
      var ok = function () { (i.decode ? i.decode() : Promise.resolve()).then(step, step); };
      if (i.complete) ok(); else { i.addEventListener('load', ok, { once: true }); i.addEventListener('error', step, { once: true }); }
    });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(step, step);
    setTimeout(lift, Math.max(0, cap - (performance.now() - t0)));
  }

  /* AR: one button, one note */
  var note = document.getElementById('ar-note');
  [].forEach.call(document.querySelectorAll('[data-ar]'), function (b) {
    b.addEventListener('click', function () { if (note && note.showModal) note.showModal(); });
  });
  if (note) note.addEventListener('click', function (e) { if (e.target === note) note.close(); });

  /* directions: two branches */
  var dirBtn = document.querySelector('.dir-btn'), pop = document.getElementById('dir-pop');
  if (dirBtn && pop) {
    var setPop = function (open) { pop.hidden = !open; dirBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    dirBtn.addEventListener('click', function (e) { e.stopPropagation(); setPop(pop.hidden); });
    document.addEventListener('click', function (e) { if (!pop.hidden && !pop.contains(e.target)) setPop(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { setPop(false); dirBtn.focus(); } });
  }

  /* header logo shows once the hero logo has gone; phone bar slips away on the way down and over the footer */
  var top = document.querySelector('.top--home'), bar = document.querySelector('.bar'), foot = document.querySelector('.foot');
  var lastY = scrollY, queued = false;
  var onScroll = function () {
    queued = false;
    var y = scrollY;
    if (top) top.classList.toggle('scrolled', y > innerHeight * 0.55);
    if (bar) {
      var overFoot = y > 140 && foot && foot.getBoundingClientRect().top < innerHeight - 10;
      var down = y > lastY + 4 && y > 140;
      var up = y < lastY - 4;
      if (overFoot || down) bar.classList.add('away');
      else if (up || y <= 140) bar.classList.remove('away');
    }
    lastY = y;
  };
  addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* pick your Cloud Nine */
  var form = document.getElementById('pick-form');
  if (form) {
    var MAPS = {
      dunes: 'https://www.google.com/maps/search/?api=1&query=Cloud+nine+specialty+coffee+Al+Shabab+Rd+Sheikh+Zayed',
      move: 'https://www.google.com/maps/search/?api=1&query=Cloud+Nine+Specialty+Coffee+Green+Heights+Move+Club'
    };
    var BR = {
      dunes: { where: 'Al Shabab Rd', name: 'Dunes', rating: '4.5 on Google, 217 reviews' },
      move: { where: 'Green Heights compound', name: 'Move Club', rating: '4.8 on Google, 215 reviews' }
    };
    var LINES = {
      dunes: {
        quick: 'Pull up at the pavilion on Al Shabab Rd for a coffee to go, in our kraft cup.',
        work: 'Take a table by the glass. Wi-Fi is on request, just ask the bar.',
        book: 'Find a seat on the garden terrace, under our umbrellas, and stay until the sign lights up.',
        dog: 'Bring them along. We are pet friendly, and the garden terrace sits right on the lawn.'
      },
      move: {
        quick: 'Inside Move Club, Green Heights: a coffee by the pool, then on with your day.',
        work: 'A table under the white arches. Wi-Fi is on request, just ask the bar.',
        book: 'Our tables look out over the pool. Guests say it is perfect for a coffee with a book.',
        dog: 'For you and the dog, we would point you to our garden pavilion in Dunes. Pet friendly, right on the lawn.'
      }
    };
    var box = document.getElementById('pick-a');
    var $ = function (id) { return document.getElementById(id); };
    var render = function () {
      var w = form.where.value, m = form.mood.value;
      var b = (w === 'move' && m === 'dog') ? 'dunes' : w;
      $('pick-where').textContent = BR[b].where;
      $('pick-name').textContent = BR[b].name;
      $('pick-line').textContent = LINES[w][m];
      $('pick-rating').textContent = BR[b].rating;
      $('pick-dir').href = MAPS[b];
      box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap');
    };
    form.addEventListener('change', render);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
  }

  /* lazy images: keep lazy in the markup, warm them about a second after load */
  var warm = function () { setTimeout(function () { [].forEach.call(document.querySelectorAll('img[loading="lazy"]'), function (i) { i.loading = 'eager'; }); }, 1000); };
  if (document.readyState === 'complete') warm(); else addEventListener('load', warm);
})();
