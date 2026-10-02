/* Market Info — page interactions */
(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function isDesktop() { return window.innerWidth > 1180; }

  // ---------- FAQ accordion ----------
  document.querySelectorAll('.faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      var item = q.closest('.faq-item');
      var panel = item.querySelector('.faq-a');
      var open = !item.classList.contains('open');
      item.classList.toggle('open', open);
      q.setAttribute('aria-expanded', open ? 'true' : 'false');
      panel.style.maxHeight = open ? panel.scrollHeight + 'px' : '0px';
    });
  });
  window.addEventListener('resize', function () {
    document.querySelectorAll('.faq-item.open .faq-a').forEach(function (p) {
      p.style.maxHeight = p.scrollHeight + 'px';
    });
  });

  // ---------- AI Signal Workspace (front-end demo only, illustrative data) ----------
  var DEMO = {
    XAUUSD: ['Bullish bias', 'Buy', '2,638 - 2,642', '82%', 'Structure holding above prior range; watch rates and USD into scheduled data.'],
    XAGUSD: ['Neutral bias', 'Wait', '31.20 - 31.45', '61%', 'Range-bound conditions; volatility elevated relative to recent sessions.'],
    EURUSD: ['Neutral bias', 'Wait', '1.1730 - 1.1760', '68%', 'Price inside a balance zone; rate-differential context mixed.'],
    GBPUSD: ['Bullish bias', 'Buy', '1.3410 - 1.3440', '77%', 'Higher lows on the selected timeframe; momentum improving.'],
    USDJPY: ['Bearish bias', 'Sell', '147.80 - 148.20', '70%', 'Rejection at resistance; event risk noted around policy commentary.'],
    US100: ['Bearish bias', 'Sell', '25,080 - 25,140', '73%', 'Momentum fading near prior highs; breadth narrowing.'],
    US500: ['Neutral bias', 'Wait', '6,610 - 6,630', '64%', 'Mixed signals between trend and momentum; await confirmation.'],
    USOIL: ['Bearish bias', 'Sell', '66.00 - 66.40', '69%', 'Supply-side headlines dominant; check inventory release timing.'],
    BTCUSD: ['Bullish bias', 'Buy', '62,900 - 63,500', '75%', 'Trend intact on higher timeframe; liquidity thinner outside main sessions.'],
    ETHUSD: ['Neutral bias', 'Wait', '2,480 - 2,520', '63%', 'Consolidation after impulse move; invalidation must be defined first.']
  };
  document.querySelectorAll('[data-ai-demo]').forEach(function (box) {
    var btn = box.querySelector('.analyze');
    var asset = box.querySelector('[name="asset"]');
    var tf = box.querySelector('[name="tf"]');
    var risk = box.querySelector('[name="risk"]');
    var result = box.querySelector('.result');
    function out(key, val) {
      var el = box.querySelector('[data-out="' + key + '"]');
      if (el) el.textContent = val;
      return el;
    }
    btn.addEventListener('click', function () {
      var val = asset.value, d = DEMO[val] || DEMO.XAUUSD;
      btn.textContent = 'Analyzing market...';
      btn.disabled = true;
      result.classList.add('loading');
      setTimeout(function () {
        out('title', val + ' signal draft' + (tf ? ' · ' + tf.value : ''));
        var status = out('status', d[0].toUpperCase());
        out('direction', d[1]);
        out('entry', d[2]);
        out('score', d[3]);
        if (risk) out('risk', risk.value);
        out('note', d[4]);
        if (status) {
          status.style.color = d[1] === 'Sell' ? '#ff7c89' : d[1] === 'Wait' ? '#ffcf5a' : '#39e79f';
          status.style.background = d[1] === 'Sell' ? 'rgba(255,47,67,.1)' : d[1] === 'Wait' ? 'rgba(255,207,90,.1)' : 'rgba(57,231,159,.1)';
        }
        result.classList.remove('loading');
        btn.textContent = 'Generate Demo Analysis';
        btn.disabled = false;
      }, 700);
    });
  });

  // ---------- Contact form (front-end only, no backend) ----------
  var form = document.getElementById('contact-form');
  if (form) {
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var rules = {
      name: function (v) { return v.length >= 2; },
      email: function (v) { return emailRe.test(v); },
      subject: function (v) { return v.length >= 3; },
      message: function (v) { return v.length >= 10; }
    };
    function check(input) {
      var ok = rules[input.name](input.value.trim());
      input.closest('.form-field').classList.toggle('invalid', !ok);
      input.setAttribute('aria-invalid', ok ? 'false' : 'true');
      return ok;
    }
    Object.keys(rules).forEach(function (n) {
      var input = form.elements[n];
      input.addEventListener('blur', function () { if (input.value) check(input); });
      input.addEventListener('input', function () {
        if (input.closest('.form-field').classList.contains('invalid')) check(input);
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      Object.keys(rules).forEach(function (n) {
        if (!check(form.elements[n]) && !firstBad) firstBad = form.elements[n];
      });
      if (firstBad) { firstBad.focus(); return; }
      var success = document.getElementById('form-success');
      form.reset();
      form.style.display = 'none';
      success.classList.add('show');
      success.focus();
    });
  }

  // ---------- Gradient accent on key words of section headings ----------
  function escapeHtml(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  document.querySelectorAll('.section-head h2, .cta h2').forEach(function (h) {
    if (h.children.length) return;
    var words = h.textContent.trim().split(/\s+/);
    var n = words.length >= 4 ? 2 : 1;
    var head = words.slice(0, words.length - n).join(' ');
    var tail = words.slice(words.length - n).join(' ');
    h.innerHTML = (head ? escapeHtml(head) + ' ' : '') + '<span class="gradient-text">' + escapeHtml(tail) + '</span>';
  });

  // ---------- Ticker marquee ----------
  var strip = document.querySelector('.ticker-strip');
  if (strip && !reduceMotion) {
    var viewport = document.createElement('div');
    viewport.className = 'ticker-viewport';
    strip.parentNode.insertBefore(viewport, strip);
    viewport.appendChild(strip);
    var items = Array.prototype.slice.call(strip.children);
    for (var c = 0; c < 2; c++) {
      items.forEach(function (it) {
        var clone = it.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        strip.appendChild(clone);
      });
    }
    strip.classList.add('marquee');
  }

  // ---------- Scroll reveal (staggered in grids) ----------
  var REVEAL = '.section-head,.pillar,.market,.market-card,.profile,.mentor,.step,.plan,.value,.check-item,.row-item,.panel,.lab-copy,.lab-ui,.cta-box,.faq,.table-wrap,.notice';
  document.querySelectorAll(REVEAL).forEach(function (el) {
    if (!el.closest('.hero, .page-hero')) el.classList.add('reveal');
  });
  var els = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  els.forEach(function (el) {
    var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('reveal'); });
    if (sibs.length > 2) el.style.setProperty('--d', (sibs.indexOf(el) % 6) * 90 + 'ms');
  });
  if (reduceMotion || !('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('in'); });
  } else {
    var pending = els.filter(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) {
        requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('in'); }); });
        return false;
      }
      return true;
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    pending.forEach(function (el) { io.observe(el); });
  }

  // ---------- Market Orbit hero ----------
  var orbit = document.querySelector('.orbit-visual');
  if (orbit) {
    // Scale the fixed-geometry stage to the available width
    var stage = orbit.querySelector('.orbit-stage');
    function fitOrbit() {
      var cs = getComputedStyle(orbit);
      var dw = parseFloat(cs.getPropertyValue('--dw')) || 770;
      var dh = parseFloat(cs.getPropertyValue('--dh')) || 700;
      var k = Math.min(1, orbit.clientWidth / dw);
      stage.style.setProperty('--k', k.toFixed(4));
      orbit.style.height = Math.round(dh * k) + 'px';
      alignBadge();
    }
    // Keep the visual's badge on the same line as the text column's badge (desktop)
    var vBadge = orbit.querySelector('.live-badge');
    var tBadge = document.querySelector('.hero .eyebrow');
    function alignBadge() {
      if (!vBadge || !tBadge) return;
      vBadge.style.top = window.innerWidth > 1180 ? Math.max(0, tBadge.offsetTop - orbit.offsetTop) + 'px' : '';
    }
    fitOrbit();
    if ('ResizeObserver' in window) new ResizeObserver(fitOrbit).observe(orbit);
    window.addEventListener('resize', alignBadge);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(alignBadge);
    else window.addEventListener('resize', fitOrbit);

    // Drifting background particles (two box-shadow layers)
    orbit.querySelectorAll('.orbit-stars span').forEach(function (layer, n) {
      var dots = [], count = n ? 70 : 45;
      for (var d = 0; d < count; d++) {
        var x = Math.round(Math.random() * 820), y = Math.round(Math.random() * 760);
        var a = (0.25 + Math.random() * 0.55).toFixed(2);
        dots.push(x + 'px ' + y + 'px 0 rgba(' + (Math.random() < 0.3 ? '255,170,180,' : '170,210,255,') + a + ')');
      }
      layer.style.boxShadow = dots.join(',');
    });

    // CDN icon fallback -> text badge
    orbit.querySelectorAll('.tk-icon img').forEach(function (im) {
      function fail() { im.closest('.tk-icon').classList.add('fb'); }
      if (im.complete && im.naturalWidth === 0) fail();
      else im.addEventListener('error', fail);
    });

    if (!reduceMotion) {
      var ORBIT_ANIMS = ['orbit-cw', 'orbit-ccw', 'face-cw', 'face-ccw', 'tk-depth', 'chip-depth'];
      var rate = 1, target = 1, rafId = null;
      function orbitAnims() {
        if (!orbit.getAnimations) return [];
        return orbit.getAnimations({ subtree: true }).filter(function (a) {
          return ORBIT_ANIMS.indexOf(a.animationName) !== -1;
        });
      }
      function step() {
        rate += (target - rate) * 0.12;
        if (Math.abs(target - rate) < 0.01) rate = target;
        orbitAnims().forEach(function (a) { a.playbackRate = rate; });
        rafId = rate === target ? null : requestAnimationFrame(step);
      }
      function setTarget(t) { target = t; if (!rafId) rafId = requestAnimationFrame(step); }
      orbit.querySelectorAll('.chip-btn, .tk-btn').forEach(function (b) {
        b.addEventListener('pointerenter', function () { setTarget(0); });
        b.addEventListener('pointerleave', function () { setTarget(1); });
        b.addEventListener('focus', function () { setTarget(0); });
        b.addEventListener('blur', function () { setTarget(1); });
      });
      // Highlight one market at a time and send a pulse into the core
      var chips = orbit.querySelectorAll('.chip'), spokes = orbit.querySelectorAll('.spoke');
      var core = orbit.querySelector('.core'), cur = -1;
      setInterval(function () {
        if (target === 0 || document.hidden) return;
        if (cur > -1) { chips[cur].classList.remove('hot'); spokes[cur].classList.remove('hot'); }
        cur = (cur + 1) % chips.length;
        void spokes[cur].offsetWidth;
        chips[cur].classList.add('hot');
        spokes[cur].classList.add('hot');
        setTimeout(function () {
          core.classList.remove('flash');
          void core.offsetWidth;
          core.classList.add('flash');
        }, 900);
      }, 3200);
    }
  }

  if (reduceMotion || !finePointer) return;

  // ---------- Hero mouse parallax (desktop only) ----------
  var hero = document.querySelector('.hero');
  var layers = hero ? hero.querySelectorAll('[data-depth]') : [];
  if (hero && layers.length) {
    var raf = null, mx = 0, my = 0;
    function apply() {
      raf = null;
      layers.forEach(function (l) {
        var d = parseFloat(l.getAttribute('data-depth')) || 0;
        l.style.translate = (mx * d).toFixed(1) + 'px ' + (my * d).toFixed(1) + 'px';
      });
    }
    hero.addEventListener('mousemove', function (e) {
      if (!isDesktop()) return;
      var r = hero.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
      if (!raf) raf = requestAnimationFrame(apply);
    });
    hero.addEventListener('mouseleave', function () {
      mx = my = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    });
  }

  // ---------- Card tilt (desktop only) ----------
  document.querySelectorAll('.market, .market-card, .profile, .mentor').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      if (!isDesktop()) return;
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg');
      card.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
    });
    card.addEventListener('mouseleave', function () {
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    });
  });
})();
