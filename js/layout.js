/* Market Info — shared header & footer, injected on every page */
document.documentElement.classList.add('js');
(function () {
  var LOGIN_URL = '#';   // [ACCOUNT LINK]
  var JOIN_URL = 'register.html';    // sign-up link (seminar registration)

  var MARKETS = [
    ['forex.html', 'Forex', 'arrow-left-right', 'Currencies, central banks &amp; macro context'],
    ['metals.html', 'Metals', 'coins', 'Gold &amp; Silver, rates and the US dollar'],
    ['indices.html', 'Indices', 'trending-up', 'Equity indices, earnings &amp; breadth'],
    ['commodities.html', 'Commodities', 'droplet', 'Energy, supply &amp; demand drivers'],
    ['crypto.html', 'Crypto', 'bitcoin', 'Digital assets, liquidity &amp; structure']
  ];
  var NAV = [
    ['index.html', 'Home'],
    ['markets.html', 'Markets', MARKETS],
    ['signals.html', 'Signals'],
    ['mentors.html', 'Mentors'],
    ['academy.html', 'Academy'],
    ['ai-signal-tool.html', 'AI Signal Tool'],
    ['team.html', 'Team'],
    ['pricing.html', 'Pricing']
  ];

  var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (file.indexOf('.') === -1) file = 'index.html';
  var marketFiles = MARKETS.map(function (m) { return m[0]; });
  var inMarkets = file === 'markets.html' || marketFiles.indexOf(file) !== -1;

  function cls(href, parent) {
    return (href === file || (parent && inMarkets)) ? ' class="active" aria-current="page"' : '';
  }

  var desktop = '', mobile = '', i = 0;
  function mlink(href, label, sub) {
    return '<a href="' + href + '"' + cls(href) + ' style="--i:' + (i++) + '">' + label + '</a>';
  }
  NAV.forEach(function (item) {
    var href = item[0], label = item[1], sub = item[2];
    if (sub) {
      desktop += '<div class="nav-drop"><a href="' + href + '"' + cls(href, true) + ' aria-haspopup="true">' + label + '<span class="i i-chevron-down caret"></span></a><div class="drop-menu">' +
        '<a href="markets.html"' + cls('markets.html') + '><span class="di"><span class="i i-globe"></span></span><span><strong>All Markets</strong><small>Compare all five asset classes</small></span></a>' +
        sub.map(function (s) {
          return '<a href="' + s[0] + '"' + cls(s[0]) + '><span class="di"><span class="i i-' + s[2] + '"></span></span><span><strong>' + s[1] + '</strong><small>' + s[3] + '</small></span></a>';
        }).join('') + '</div></div>';
      mobile += mlink(href, label) + '<div class="sub">' + sub.map(function (s) { return mlink(s[0], s[1]); }).join('') + '</div>';
    } else {
      desktop += '<a href="' + href + '"' + cls(href) + '>' + label + '</a>';
      mobile += mlink(href, label);
    }
  });

  var brand = '<a class="brand" href="index.html" aria-label="Market Info home"><img src="assets/market-info-logo.png" alt="Market Info" width="2172" height="724" /></a>';

  var header =
    '<header class="nav" id="top-nav">' +
      '<div class="wrap nav-inner">' + brand +
        '<nav class="nav-links" aria-label="Main navigation">' + desktop + '</nav>' +
        '<div class="nav-actions">' +
          '<a class="btn btn-login" href="' + LOGIN_URL + '">Login</a>' +
          '<a class="btn btn-primary btn-join" href="' + JOIN_URL + '">Join Market Info</a>' +
          '<button class="menu-btn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-panel"><span></span><span></span><span></span></button>' +
        '</div>' +
      '</div>' +
      '<div class="nav-line" aria-hidden="true"></div>' +
    '</header>' +
    '<div class="mobile-panel" id="mobile-panel"><nav aria-label="Mobile navigation">' + mobile +
      '<div class="m-actions"><a class="btn" href="' + LOGIN_URL + '" style="--i:' + (i++) + '">Login</a><a class="btn btn-primary" href="' + JOIN_URL + '" style="--i:' + (i++) + '">Join Market Info</a></div>' +
    '</nav></div>';

  function col(title, links) {
    return '<div class="footer-col"><h5>' + title + '</h5>' + links.map(function (l) {
      var extra = l[2] ? ' data-placeholder="' + l[2] + '"' : '';
      return '<a href="' + l[0] + '"' + cls(l[0]) + extra + '>' + l[1] + '</a>';
    }).join('') + '</div>';
  }

  var footer =
    '<footer>' +
      '<div class="wrap">' +
        '<div class="footer-grid">' +
          '<div class="foot-brand">' + brand +
            '<p>One Platform. Multiple Markets. Market Info brings structured trading education, asset-specific mentors, educational signals and AI-assisted analysis together across Forex, Metals, Indices, Commodities and Crypto.</p>' +
          '</div>' +
          col('Platform', [['markets.html', 'Markets'], ['signals.html', 'Signals'], ['mentors.html', 'Mentors'], ['academy.html', 'Academy'], ['ai-signal-tool.html', 'AI Signal Tool'], ['pricing.html', 'Pricing']]) +
          col('Markets', MARKETS.map(function (m) { return [m[0], m[1]]; })) +
          col('Company', [['about.html', 'About Us'], ['team.html', 'Team'], ['contact.html', 'Contact'], ['faq.html', 'FAQ'], ['#', 'Careers', '[CAREERS LINK]']]) +
          col('Legal', [['terms.html', 'Terms of Service'], ['privacy.html', 'Privacy Policy'], ['risk-disclosure.html', 'Risk Disclosure'], ['disclaimer.html', 'Disclaimer'], ['#', 'Cookie Policy', '[COOKIE POLICY LINK]']]) +
        '</div>' +
        '<div class="footer-risk"><b>Risk disclaimer:</b> Trading involves risk and can result in losses. Market Info provides education and market intelligence only; it is not a broker and does not hold client funds or execute trades.</div>' +
        '<div class="footer-bottom"><span>© [YEAR] [COMPANY LEGAL NAME]. All rights reserved.</span><span>One Platform. Multiple Markets.</span></div>' +
      '</div>' +
    '</footer>';

  var h = document.getElementById('site-header');
  var f = document.getElementById('site-footer');
  if (h) h.outerHTML = header;
  if (f) f.outerHTML = footer;

  var nav = document.getElementById('top-nav');
  if (!nav) return;

  // Glass strengthens + header shrinks on scroll
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      nav.classList.toggle('scrolled', window.scrollY > 12);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile full-screen menu
  var btn = nav.querySelector('.menu-btn');
  var panel = document.getElementById('mobile-panel');
  function setOpen(open) {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  btn.addEventListener('click', function () { setOpen(!document.body.classList.contains('menu-open')); });
  panel.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { setOpen(false); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1180) setOpen(false); });
})();
