(function(){
  // Pages are drawn at 1440 wide. Bigger and smaller desktops scale to fit; phones show the full page width.
  function fit(){var z=Math.min(1.25,document.documentElement.clientWidth/1440);['app','mnu'].forEach(function(i){var e=document.getElementById(i);if(!e)return;var t=i=='mnu'?e.firstElementChild:e;if(document.body.dataset.w=='phone')z=Math.min(1.1,document.documentElement.clientWidth/390);if(t)t.style.zoom=z;});}
  addEventListener('resize',fit);fit();
  var t;function say(s){var e=document.getElementById('tst');e.textContent=s;e.classList.add('on');clearTimeout(t);t=setTimeout(function(){e.classList.remove('on')},2600);}
  function menu(on){var m=document.getElementById('mnu');if(!m)return;m.classList.toggle('on',on);document.body.style.overflow=on?'hidden':'';if(on){var b=m.querySelector('button');b&&b.focus();}}
  document.addEventListener('click',function(e){
    if(!e.target.closest)return;
    if(e.target.closest('[data-menu]')){menu(true);return;}
    if(e.target.closest('#mnu button')){menu(false);return;}
    var a=e.target.closest('a[data-soon]');if(a){e.preventDefault();say(a.getAttribute('data-soon'));}
  });
  addEventListener('keydown',function(e){if(e.key=='Escape')menu(false);});
})();
