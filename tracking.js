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
