(function () {
  'use strict';
  var els = document.querySelectorAll('[data-tg-count]');
  if (!els.length || !window.fetch) return;
  function fmt(n) { try { return n.toLocaleString('en-US'); } catch (e) { return String(n); } }
  els.forEach(function (el) {
    var ch = el.getAttribute('data-tg-count');
    fetch('/api/telegram?c=' + encodeURIComponent(ch))
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (d) {
        if (d && typeof d.subscribers === 'number') {
          el.textContent = fmt(d.subscribers) + ' subscribers';
          el.classList.add('is-live');
        }
      })
      .catch(function () { /* keep fallback text */ });
  });
})();
