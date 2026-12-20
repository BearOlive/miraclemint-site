/* Minimal renderer for MiracleMint design components (.dc.html) */
(function () {
  const TEMPLATES = {}, CLASSES = {}, PROPS = {};
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(p) { Object.assign(this.state, typeof p === 'function' ? p(this.state) : p); schedule(); }
    renderVals() { return {}; }
  }
  window.DCLogic = DCLogic;
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const get = (scope, path) => { let v = scope; for (const k of path.split('.')) { if (v == null) return undefined; v = v[k]; } return v; };
  const HOLE = /\{\{\s*([\w.]+)\s*\}\}/g;
  let handlers = [], instances = {}, pending = false;
  function schedule() { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; render(); }); } }
  function walk(node, scope, key) {
    if (node.nodeType === 3) return esc(node.nodeValue.replace(HOLE, (m, p) => { const v = get(scope, p); return v == null ? '' : v; }));
    if (node.nodeType !== 1) return '';
    const tag = node.tagName.toLowerCase();
    if (tag === 'sc-for') {
      const list = get(scope, (node.getAttribute('list') || '').replace(/[{}\s]/g, '')) || [];
      const as = node.getAttribute('as') || 'item';
      return list.map((it, i) => { const s = Object.create(scope); s[as] = it; return kids(node, s, key + '.' + i); }).join('');
    }
    if (tag === 'sc-if') {
      const v = get(scope, (node.getAttribute('value') || '').replace(/[{}\s]/g, ''));
      return v && v !== 'false' ? kids(node, scope, key) : '';
    }
    if (tag === 'dc-import') {
      const name = node.getAttribute('name'); const props = {};
      for (const a of node.attributes) if (!['name', 'hint-size'].includes(a.name) && !a.name.startsWith('hint-')) props[a.name.replace(/-(\w)/g, (m, c) => c.toUpperCase())] = a.value;
      return component(name, Object.assign({}, PROPS[name] || {}, props), key + '/' + name);
    }
    let out = '<' + tag;
    for (const a of node.attributes) {
      if (a.name.startsWith('hint-')) continue;
      const m = a.value.match(/^\s*\{\{\s*([\w.]+)\s*\}\}\s*$/);
      if (m && /^on[a-z]+$/i.test(a.name)) {
        const fn = get(scope, m[1]); if (typeof fn === 'function') { handlers.push(fn); out += ' data-on-' + a.name.slice(2).toLowerCase() + '="' + (handlers.length - 1) + '"'; }
        continue;
      }
      let val = m ? get(scope, m[1]) : a.value.replace(HOLE, (mm, p) => { const v = get(scope, p); return v == null ? '' : v; });
      if (val === undefined || val === null || val === false) continue;
      out += ' ' + a.name + '="' + esc(val) + '"';
    }
    out += '>';
    const VOID = ['img', 'input', 'br', 'hr', 'meta', 'link', 'source', 'col', 'area', 'wbr'];
    if (VOID.includes(tag)) return out;
    if (tag === 'style' || tag === 'script') return out + node.textContent + '</' + tag + '>';
    if (tag === 'svg' || node.namespaceURI === 'http://www.w3.org/2000/svg') return out + svgKids(node, scope) + '</' + tag + '>';
    return out + kids(node, scope, key) + '</' + tag + '>';
  }
  function svgKids(node, scope) { let s = ''; for (const c of node.childNodes) { if (c.nodeType === 3) s += esc(c.nodeValue); else if (c.nodeType === 1) { let o = '<' + c.tagName; for (const a of c.attributes) { const m = a.value.match(/^\s*\{\{\s*([\w.]+)\s*\}\}\s*$/); o += ' ' + a.name + '="' + esc(m ? get(scope, m[1]) : a.value) + '"'; } s += o + '>' + svgKids(c, scope) + '</' + c.tagName + '>'; } } return s; }
  function kids(node, scope, key) { let s = '', i = 0; const src = node.content || node; for (const c of src.childNodes) s += walk(c, scope, key + ':' + (i++)); return s; }
  function component(name, props, key) {
    const t = TEMPLATES[name]; if (!t) return '';
    let inst = instances[key];
    if (!inst) { const C = CLASSES[name] || DCLogic; inst = instances[key] = new C(props); inst.props = props; }
    const vals = inst.renderVals() || {};
    return kids(t, vals, key);
  }
  function morph(from, to) {
    if (from.nodeType !== to.nodeType || from.nodeName !== to.nodeName) { from.replaceWith(to.cloneNode(true)); return; }
    if (from.nodeType === 3) { if (from.nodeValue !== to.nodeValue) from.nodeValue = to.nodeValue; return; }
    if (from.nodeType !== 1) return;
    for (const a of Array.from(from.attributes)) if (!to.hasAttribute(a.name)) from.removeAttribute(a.name);
    for (const a of to.attributes) if (from.getAttribute(a.name) !== a.value) from.setAttribute(a.name, a.value);
    if (from.tagName === 'INPUT' || from.tagName === 'TEXTAREA' || from.tagName === 'SELECT') {
      if (to.hasAttribute('value') && from !== document.activeElement && from.value !== to.getAttribute('value')) from.value = to.getAttribute('value');
      if (from.type === 'range' && to.hasAttribute('value') && from.value !== to.getAttribute('value')) from.value = to.getAttribute('value');
    }
    const fc = Array.from(from.childNodes), tc = Array.from(to.childNodes);
    for (let i = 0; i < tc.length; i++) { if (i < fc.length) morph(fc[i], tc[i]); else from.appendChild(tc[i].cloneNode(true)); }
    for (let i = tc.length; i < fc.length; i++) fc[i].remove();
  }
  function render() {
    handlers = [];
    const html = component('__page', PROPS.__page || {}, 'root');
    const root = document.getElementById('app');
    const tmp = document.createElement('div'); tmp.innerHTML = html;
    morph(root, (() => { const r = root.cloneNode(false); while (tmp.firstChild) r.appendChild(tmp.firstChild); return r; })());
    root.setAttribute('data-ready', '1');
  }
  ['click', 'input', 'change', 'submit', 'keydown'].forEach(ev => document.addEventListener(ev, e => {
    const el = e.target.closest && e.target.closest('[data-on-' + ev + ']'); if (!el) return;
    const fn = handlers[+el.getAttribute('data-on-' + ev)]; if (fn) fn(e);
  }));
  function load(name, src) {
    const doc = new DOMParser().parseFromString(src, 'text/html');
    const xdc = doc.querySelector('x-dc');
    const helmet = xdc && xdc.querySelector('helmet');
    if (helmet) { for (const el of Array.from(helmet.children)) { if (!document.head.querySelector('[data-from="' + name + '"][data-i="' + Array.from(helmet.children).indexOf(el) + '"]')) { const c = el.cloneNode(true); c.setAttribute('data-from', name); c.setAttribute('data-i', Array.from(helmet.children).indexOf(el)); document.head.appendChild(c); } } helmet.remove(); }
    const tpl = document.createElement('template'); tpl.innerHTML = xdc ? xdc.innerHTML : '';
    TEMPLATES[name] = tpl;
    const sc = doc.querySelector('script[data-dc-script]');
    if (sc) {
      try { const pr = JSON.parse(sc.getAttribute('data-props') || '{}'); delete pr.$preview; PROPS[name] = pr; } catch (e) { }
      const code = sc.textContent + '\n;return (typeof Component !== "undefined") ? Component : null;';
      try { CLASSES[name] = new Function('DCLogic', code)(DCLogic); } catch (e) { console.error(name, e); }
    }
  }
  window.MM = { boot() {
    document.querySelectorAll('script[type="text/x-dc-src"]').forEach(s => load(s.getAttribute('data-name'), new TextDecoder().decode(Uint8Array.from(atob(s.textContent.trim()), c => c.charCodeAt(0)))));
    render();
  } };
})();
