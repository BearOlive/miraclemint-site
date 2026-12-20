/* MiracleMint tracking layer: Google Tag Manager (GA4, Google Ads, Meta live inside the container),
   ad-click attribution, and one helper every form uses to send a lead. */
(function () {
  var GTM_ID = 'GTM-P6WRHLHF';
  var w = window, d = document, q = new URLSearchParams(location.search);
  w.dataLayer = w.dataLayer || [];

  // Load GTM on the real domain only (or with ?gtm_debug, which Tag Assistant adds), so test deploys don't pollute reports.
  if (/(^|\.)miraclemint\.com\.au$/.test(location.hostname) || q.has('gtm_debug')) {
    w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    var s = d.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    d.head.appendChild(s);
  }

  // Remember where the visitor came from for the whole visit (first touch wins).
  var KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid', 'fbclid', 'li_fat_id'];
  var attr = {};
  try { attr = JSON.parse(sessionStorage.getItem('mm_attr') || '{}'); } catch (e) {}
  KEYS.forEach(function (k) { if (q.get(k) && !attr[k]) attr[k] = q.get(k); });
  if (!attr.landing) attr.landing = location.pathname;
  try { sessionStorage.setItem('mm_attr', JSON.stringify(attr)); } catch (e) {}
  w.mmAttr = attr;

  // mmLead('contact', {name, email, phone, ...}) -> Slack + GHL via /api/lead, and a 'generate_lead' event for GA4/Ads/Meta.
  w.mmLead = function (type, data) {
    var body = JSON.stringify(Object.assign({ type: type, page: location.href }, attr, data || {}));
    w.dataLayer.push({ event: 'generate_lead', lead_type: type, lead_page: location.pathname });
    try {
      return fetch('/api/lead/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true })
        .then(function (r) { return r.json(); }).catch(function () { return { ok: false }; });
    } catch (e) { return Promise.resolve({ ok: false }); }
  };
})();

/* Every <form> on the site: read its fields by label, send to /api/lead, show a thank-you. */
(function () {
  var p = location.pathname;
  function kind(form, btn) {
    var t = (btn && btn.textContent || '').toLowerCase();
    if (/^\/contact/.test(p)) return 'contact';
    if (/^\/partners\/apply/.test(p)) return 'partner';
    if (/^\/resources\/[^/]+\//.test(p)) return 'opt-in';
    if (/remind/.test(t)) return 'reminder';
    return 'newsletter';
  }
  function fieldsOf(form) {
    var out = {}, extra = [];
    form.querySelectorAll('input,select,textarea').forEach(function (el) {
      if (el.type === 'checkbox' || el.type === 'hidden') return;
      var lab = (el.closest('label') && el.closest('label').firstChild && el.closest('label').firstChild.textContent || el.placeholder || el.name || '').trim();
      var v = (el.value || '').trim(); if (!v) return;
      var l = lab.toLowerCase();
      if (el.type === 'email' || /email/.test(l)) out.email = v;
      else if (el.type === 'tel' || /phone|mobile/.test(l)) out.phone = v;
      else if (/name/.test(l) && !out.name) out.name = v;
      else if (/company|firm/.test(l)) out.company = v;
      else if (el.tagName === 'TEXTAREA') out.message = v;
      else extra.push(lab + ': ' + v);
    });
    if (extra.length) out.details = extra.join(' · ');
    return out;
  }
  function wire(form) {
    if (form.dataset.mmWired) return; form.dataset.mmWired = '1';
    var btn = form.querySelector('button');
    function send(e) {
      if (e) e.preventDefault();
      var f = fieldsOf(form), type = kind(form, btn);
      if (!f.email && !f.phone) { var em = form.querySelector('input[type=email],input[type=tel]'); if (em) { em.focus(); em.style.borderColor = '#D9663F'; } return; }
      if (type === 'opt-in') f.resource = (document.querySelector('h1') || {}).textContent || document.title;
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
      window.mmLead(type, f).then(function () {
        var msg = { contact: 'Thanks' + (f.name ? ', ' + f.name.split(' ')[0] : '') + '. We’ll be in touch within one business day.',
          partner: 'Thanks. Our partnerships team will call you within two business days.',
          'opt-in': 'Thanks' + (f.name ? ', ' + f.name.split(' ')[0] : '') + '. It’s on its way to ' + (f.email || 'your inbox') + '.',
          reminder: 'Done. We’ll remind you before each key date.', newsletter: 'You’re subscribed. Look out for our next R&D tips email.' }[type];
        form.innerHTML = '<div role="status" style="padding:18px;border-radius:14px;background:#EAF1EC;color:#2F4A3B;font-weight:600;line-height:1.5">✓ ' + msg + '</div>';
      });
    }
    form.addEventListener('submit', send);
    if (btn && btn.type === 'button') btn.addEventListener('click', send);
  }
  function scan() { document.querySelectorAll('form').forEach(function (f) { if (!f.closest('#m')) wire(f); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
})();

/* Chat bubble: quick answers + call-back request, on every page except the eligibility tool. */
(function () {
  if (/^\/(eligibility|login)\//.test(location.pathname)) return;
  function init() {
    var css = '#mmchat-b{position:fixed;right:18px;bottom:18px;z-index:2147483000;width:56px;height:56px;border-radius:50%;border:0;background:#425F4F;color:#fff;box-shadow:0 10px 30px -8px rgba(0,0,0,.4);cursor:pointer;font-size:24px}'
      + '#mmchat{position:fixed;right:18px;bottom:86px;z-index:2147483000;width:min(340px,calc(100vw - 36px));border-radius:18px;background:#fff;box-shadow:0 30px 60px -20px rgba(0,0,0,.45);font:15px/1.45 system-ui,-apple-system,sans-serif;color:#1d1d1b;overflow:hidden;display:none}'
      + '#mmchat header{background:#425F4F;color:#fff;padding:14px 16px;display:flex;justify-content:space-between;align-items:center}#mmchat header b{display:block}#mmchat header small{opacity:.8}'
      + '#mmchat .x{background:none;border:0;color:#fff;font-size:20px;cursor:pointer}#mmchat .body{padding:14px 16px;display:flex;flex-direction:column;gap:10px}'
      + '#mmchat .msg{background:#F4F1EA;border-radius:14px;padding:10px 12px}#mmchat .opt{border:1.5px solid #425F4F;background:#fff;color:#425F4F;border-radius:12px;padding:10px;font:inherit;font-weight:600;cursor:pointer;text-align:left}'
      + '#mmchat input{font:inherit;padding:11px;border-radius:10px;border:1.5px solid #DCD8CE;width:100%;box-sizing:border-box}@media (max-width:760px){body:has(.actionbar.on) #mmchat-b{bottom:92px}body:has(.actionbar.on) #mmchat{bottom:158px}}#mmchat .go{background:#D9663F;color:#fff;border:0;border-radius:10px;padding:11px;font:inherit;font-weight:700;cursor:pointer}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var b = document.createElement('button'); b.id = 'mmchat-b'; b.setAttribute('aria-label', 'Chat with us'); b.textContent = '💬';
    var w = document.createElement('div'); w.id = 'mmchat'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Chat with MiracleMint');
    w.innerHTML = '<header><span><b>MiracleMint</b><small>We reply within 1 business day</small></span><button class="x" aria-label="Close chat">×</button></header><div class="body"></div>';
    document.body.appendChild(b); document.body.appendChild(w);
    var body = w.querySelector('.body');
    function home() {
      body.innerHTML = '<div class="msg">Hi! Got a quick question about the R&amp;D Tax Incentive, or would you like someone to call you?</div>'
        + '<button class="opt" data-a="elig">Am I eligible?</button><button class="opt" data-a="cost">What does it cost?</button><button class="opt" data-a="call">Can someone call me?</button>';
    }
    function callForm(prefix) {
      body.innerHTML = '<div class="msg">' + (prefix || '') + 'Leave your name and mobile and a specialist will call you, usually the same business day.</div>'
        + '<input id="mmc-n" placeholder="First name" autocomplete="given-name"><input id="mmc-p" type="tel" placeholder="04xx xxx xxx" autocomplete="tel"><button class="go">Call me back</button>';
      body.querySelector('.go').onclick = function () {
        var p = body.querySelector('#mmc-p').value.trim(), n = body.querySelector('#mmc-n').value.trim();
        if (p.replace(/\D/g, '').length < 8) { body.querySelector('#mmc-p').style.borderColor = '#D9663F'; return; }
        this.disabled = true; this.textContent = 'Sending…';
        window.mmLead('chat', { name: n, phone: p, message: 'Call-back request from the chat on ' + location.pathname }).then(function () {
          body.innerHTML = '<div class="msg">Thanks' + (n ? ', ' + n : '') + '. A specialist will call ' + p + ' shortly. Prefer to talk now? Ring <a href="tel:0485044477">0485 044 477</a>.</div>';
        });
      };
    }
    body.addEventListener('click', function (e) {
      var a = e.target.dataset && e.target.dataset.a; if (!a) return;
      if (a === 'elig') body.innerHTML = '<div class="msg">If you’re solving technical problems where the answer isn’t known up front, you may well qualify. The 2-minute check gives you a verdict and an estimate.</div><a class="go" style="text-align:center;text-decoration:none" href="/eligibility/">Check my eligibility →</a><button class="opt" data-a="call">Or have someone call me</button>';
      if (a === 'cost') body.innerHTML = '<div class="msg">Most clients choose a success fee, a percentage of what you get back, so there’s nothing to pay up front. Fixed fees are available too.</div><a class="go" style="text-align:center;text-decoration:none" href="/pricing/">See pricing →</a><button class="opt" data-a="call">Talk it through with a specialist</button>';
      if (a === 'call') callForm();
    });
    b.onclick = function () { var open = w.style.display === 'block'; w.style.display = open ? 'none' : 'block'; if (!open) { home(); (window.dataLayer = window.dataLayer || []).push({ event: 'chat_open' }); } };
    w.querySelector('.x').onclick = function () { w.style.display = 'none'; };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
