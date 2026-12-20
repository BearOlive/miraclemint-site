// Phone layer: one tidy top bar on every page.
// The logo stays, everything else in the top row folds behind a menu button that sits inside the bar.
(function () {
  var MQ = window.matchMedia('(max-width: 1100px)');

  function tagBars() {
    document.querySelectorAll('#app span').forEach(function (s) {
      var t = (s.textContent || '').trim().toUpperCase();
      var p = s.parentElement;
      if ((t === 'THE ECOSYSTEM' || t === 'MIRACLEMINT') && p && !p.classList.contains('mm-scrollbar') && !s.closest('nav') && !s.closest('header')) {
        p.classList.add('mm-scrollbar');
        if (t === 'THE ECOSYSTEM') p.classList.add('mm-eco');
      }
    });
  }

  function rowFor(nav) {
    var first = nav.firstElementChild;
    if (first && first.tagName === 'A' && (first.querySelector('img') || /MiracleMint/.test(first.textContent))) return nav;
    return nav.parentElement;
  }

  function setup() {
    tagBars();
    var nav = document.querySelector('#app nav');
    if (!nav) return;
    var row = rowFor(nav);
    if (!row || row.classList.contains('mm-row')) return;
    row.classList.add('mm-row');
    Array.prototype.slice.call(row.children).forEach(function (k, i) { if (i > 0) k.classList.add('mm-fold'); });
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'mm-burger'; b.setAttribute('aria-label', 'Open menu'); b.setAttribute('aria-expanded', 'false');
    b.innerHTML = '<span></span><span></span><span></span>';
    b.onclick = function (e) {
      e.preventDefault();
      var open = !row.classList.contains('open');
      row.classList.toggle('open', open);
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      b.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    var probe = row.querySelector('.mm-fold a') || row.firstElementChild;
    if (probe) b.style.color = getComputedStyle(probe).color;
    row.appendChild(b);
    row.querySelectorAll('.dd > .ddt').forEach(function (t) {
      t.addEventListener('click', function (e) {
        if (!MQ.matches) return;
        var dd = t.parentElement;
        if (!dd.classList.contains('open')) { e.preventDefault(); dd.classList.add('open'); }
      });
    });
  }

  new MutationObserver(setup).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', setup);
})();

// MiracleMint phone action bar: "Check my eligibility" + call, after the first screen, hidden near the page's own final call to action.
(function () {
  if (!/miraclemint|:8801/.test(location.host) || /^\/eligibility\//.test(location.pathname)) return;
  function add() {
    if (document.querySelector('.mm-actionbar') || !document.querySelector('#app header')) return;
    var b = document.createElement('div'); b.className = 'mm-actionbar';
    b.innerHTML = '<a class="go" href="/eligibility/">Check my eligibility →</a><a class="ph" href="tel:0485044477" aria-label="Call MiracleMint">☎</a>';
    document.body.appendChild(b);
    function tick() {
      var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
      b.classList.toggle('on', y > window.innerHeight * 0.8 && y < h - 900);
    }
    window.addEventListener('scroll', tick, { passive: true }); tick();
  }
  new MutationObserver(add).observe(document.documentElement, { childList: true, subtree: true });
})();
