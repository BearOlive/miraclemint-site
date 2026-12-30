// Small runtime for the interactive pages. No framework, no tracking.
class DCLogic {
  setState(o) { Object.assign(this.state, typeof o === 'function' ? o(this.state) : o); draw(); }
}
let page = null;
const fill = (t, v) => t.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => (v[k] == null ? '' : v[k]));
function draw() {
  const v = page.renderVals();
  document.querySelectorAll('[data-b]').forEach((el) => {
    const b = el._b || (el._b = JSON.parse(el.dataset.b));
    for (const k in b) {
      const x = fill(b[k], v);
      if (k === 'value') { if (el.value !== x) el.value = x; } else if (el.getAttribute(k) !== x) el.setAttribute(k, x);
    }
  });
  document.querySelectorAll('[data-t]').forEach((el) => {
    const x = String(v[el.dataset.t] ?? '');
    if (el.textContent !== x) el.textContent = x;
  });
}
function start(Component) {
  page = new Component();
  document.querySelectorAll('[data-e]').forEach((el) => {
    const e = JSON.parse(el.dataset.e);
    for (const type in e) el.addEventListener(type, (ev) => { const f = page.renderVals()[e[type]]; if (f) f(ev); });
  });
  draw();
}
// Menus close when you click outside, or press Escape
const shut = (keep) => document.querySelectorAll('.hd details[open]').forEach((d) => { if (d !== keep) d.open = false; });
addEventListener('click', (e) => { const d = e.target.closest('.hd details'); shut(d); if (d && e.target.closest('.pn a')) d.open = false; });
addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); });
// Forms don't send yet. Say so, clearly.
addEventListener('click', (e) => {
  const b = e.target.closest('button.b');
  if (!b || b.dataset.e) return;
  let p = b.nextElementSibling;
  if (!p || !p.classList.contains('nt')) { p = document.createElement('p'); p.className = 'nt'; p.setAttribute('role', 'status'); b.after(p); }
  p.textContent = 'This is a draft, so nothing was sent.';
});
