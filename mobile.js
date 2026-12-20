// Phone menu: one button that opens the page's own navigation.
(function () {
  function add() {
    document.querySelectorAll('#app span').forEach(function (s) {
      var t = (s.textContent || '').trim();
      if ((t === 'THE ECOSYSTEM' || t === 'MIRACLEMINT') && s.parentElement && !s.parentElement.dataset.sx) {
        var p = s.parentElement; p.dataset.sx = 1; p.classList.add('mm-scrollbar');
      }
    });
    var nav = document.querySelector('#app nav');
    if (!nav || document.querySelector('.mm-burger')) return;
    var b = document.createElement('button');
    b.className = 'mm-burger'; b.setAttribute('aria-label', 'Menu'); b.textContent = '☰';
    b.onclick = function () { nav.classList.toggle('open'); b.textContent = nav.classList.contains('open') ? '✕' : '☰'; if (nav.classList.contains('open')) nav.scrollIntoView(); };
    document.body.appendChild(b);
  }
  new MutationObserver(add).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', add);
})();
