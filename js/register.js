/* Market Info - registration form.
   Registrations are sent to a Google Sheet through a Google Apps Script web app.
   Paste the web app URL below (it ends with /exec). While it is empty the form runs in test mode and saves nothing. */
(function () {
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbxEUp4a15A2Djn6kssDu6-KnjOfDeGZNh-dEFEVEhveYp9n1M9V7RRF77U7qDKNwGi0Qg/exec';   // <-- paste your Google Apps Script web app URL here

  var form = document.getElementById('reg-form');
  if (!form) return;

  var banner = document.getElementById('test-banner');
  if (!ENDPOINT && banner) banner.classList.add('show');

  // Remember where the visitor came from (QR code adds ?src=flyer)
  try {
    var src = new URLSearchParams(location.search).get('src');
    if (src) document.getElementById('reg-source').value = src.slice(0, 40);
  } catch (e) {}

  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var rules = {
    name: function (v) { return v.length >= 2; },
    email: function (v) { return emailRe.test(v); },
    phone: function (v) { var d = v.replace(/\D/g, ''); return d.length >= 10 && d.length <= 15; },
    city: function (v) { return v.length >= 2; },
    experience: function (v) { return v !== ''; }
  };

  function check(el) {
    var ok = rules[el.name](el.value.trim());
    el.closest('.form-field').classList.toggle('invalid', !ok);
    el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return ok;
  }
  Object.keys(rules).forEach(function (n) {
    var el = form.elements[n];
    el.addEventListener('blur', function () { if (el.value) check(el); });
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', function () {
      if (el.closest('.form-field').classList.contains('invalid')) check(el);
    });
  });
  var consent = form.elements.consent;
  consent.addEventListener('change', function () {
    consent.closest('.form-field').classList.toggle('invalid', !consent.checked);
  });

  var errBox = document.getElementById('reg-error');
  var btn = document.getElementById('reg-submit');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errBox.classList.remove('show');
    var firstBad = null;
    Object.keys(rules).forEach(function (n) {
      if (!check(form.elements[n]) && !firstBad) firstBad = form.elements[n];
    });
    if (!consent.checked) {
      consent.closest('.form-field').classList.add('invalid');
      if (!firstBad) firstBad = consent;
    }
    if (firstBad) { firstBad.focus(); return; }

    // Bots fill the hidden field; pretend success and send nothing
    if (form.elements.company.value) { finish(); return; }

    var data = new URLSearchParams();
    ['source', 'name', 'email', 'phone', 'city', 'experience', 'heard'].forEach(function (n) {
      data.append(n, form.elements[n].value.trim());
    });
    var markets = [].slice.call(form.querySelectorAll('input[name="markets"]:checked')).map(function (c) { return c.value; });
    data.append('markets', markets.join(', '));

    if (!ENDPOINT) { finish(); return; }   // test mode

    btn.disabled = true;
    var label = btn.innerHTML;
    btn.textContent = 'Sending...';
    fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', body: data })
      .then(finish)
      .catch(function () {
        errBox.classList.add('show');
        btn.disabled = false;
        btn.innerHTML = label;
      });
  });

  function finish() {
    var success = document.getElementById('reg-success');
    form.style.display = 'none';
    if (banner) banner.style.display = banner.classList.contains('show') ? 'block' : 'none';
    success.classList.add('show');
    success.focus();
    window.scrollTo({ top: Math.max(0, success.getBoundingClientRect().top + window.scrollY - 120), behavior: 'smooth' });
  }
})();
