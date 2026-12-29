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
    if (document.querySelector('#app .hdr')) return; // the new header has its own menu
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

/* Simple forms (contact, partner apply, guide, notify, guest list): any button with no action of its own,
   sitting next to inputs, saves to the leads sheet and thanks the person. */
(function () {
  var HOOK = 'https://script.google.com/macros/s/AKfycbws8eE7khS4VTwqUyRXKPCW8_xZNlImhsAAE4GMrYCTilfI2t_W0ZHAH5P-8j8liLGAuQ/exec';
  var GUIDE = 'https://go.miraclemint.com.au/library/resources/the-complete-founders-guide-to-the-r-and-d-tax-incentive.html';
  var brand = /bear-olive|:8802/.test(location.host) ? 'Bear Olive' : 'MiracleMint';
  function box(btn) { var el = btn.parentElement; for (var i = 0; i < 6 && el; i++) { if (el.querySelectorAll('input,textarea,select').length) return el; el = el.parentElement; } return null; }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('button,a[href="#notify"]');
    if (!btn || btn.hasAttribute('data-on-click') || btn.closest('[data-on-click]') !== null && btn.closest('[data-on-click]') !== btn || btn.dataset.sent) return;
    if (btn.tagName === 'A' && btn.getAttribute('href') === '#notify') { var n = document.querySelector('#notify input'); if (n) { e.preventDefault(); n.scrollIntoView({ behavior: 'smooth', block: 'center' }); n.focus(); } return; }
    if (!document.querySelector('script[type="text/x-dc-src"]') || btn.type === 'submit' || btn.closest('details') || btn.closest('#app') === null || btn.id) return;
    var c = box(btn); if (!c) return;
    var d = {}, notes = [];
    c.querySelectorAll('input,textarea,select').forEach(function (i) {
      var v = (i.value || '').trim(); if (!v || i.type === 'range' || i.type === 'checkbox') return;
      var l = ((i.closest('label') || {}).innerText || i.placeholder || i.name || '').split('\n')[0].trim().toLowerCase();
      if (i.type === 'email' || /email/.test(l)) d.email = v; else if (i.type === 'tel' || /phone|mobile/.test(l)) d.phone = v;
      else if (/company|business|firm/.test(l)) d.company = v; else if (/name/.test(l) && !d.name) d.name = v; else notes.push((l || 'note') + ': ' + v);
    });
    e.preventDefault();
    var msg = c.querySelector('.mm-form-msg') || document.createElement('p');
    msg.className = 'mm-form-msg'; msg.setAttribute('role', 'status'); msg.style.cssText = 'margin:8px 0 0;font-size:15px;font-weight:600;color:#425F4F;grid-column:1/-1';
    if (!d.email && !d.phone) { msg.style.color = '#A8441F'; msg.textContent = 'Please add your email or mobile so we can reach you.'; btn.insertAdjacentElement('afterend', msg); return; }
    var label = (btn.innerText || 'form').trim().slice(0, 40);
    var body = JSON.stringify({ k: 'mm-rd-2027', type: brand + ' · ' + label, name: d.name || '', email: d.email || '', phone: d.phone || '', company: d.company || '', consent: true, answers: notes.join(' | '), page: location.href });
    try { if (!(navigator.sendBeacon && navigator.sendBeacon(HOOK, new Blob([body], { type: 'text/plain' })))) fetch(HOOK, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: body }); } catch (x) {}
    btn.dataset.sent = '1'; btn.disabled = true; btn.style.opacity = '.6';
    msg.style.color = '#425F4F';
    msg.innerHTML = /guide/i.test(label) ? 'Thanks! Your guide is ready: <a href="' + GUIDE + '" target="_blank" rel="noopener" style="color:#E2683F">open the Founder’s Guide</a>.'
      : /notify/i.test(label) ? 'Thanks, you’re on the list. We’ll email you when it’s out.'
      : /partner/i.test(label) ? 'Thanks! Rich from our partnerships team will be in touch within 1 business day.'
      : 'Thanks! We’ve got your message and will reply within 1 business day.';
    btn.insertAdjacentElement('afterend', msg);
  }, true);
})();
