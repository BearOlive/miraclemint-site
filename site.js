(function(){
  // Pages are drawn at 1440 wide. Bigger and smaller desktops scale to fit; phones show the full page width.
  function fit(){var w=document.documentElement.clientWidth,r=document.documentElement.style,phone=document.body.dataset.w=='phone',z=phone?Math.min(1.1,w/390):Math.min(1,w/1440),W=w/z;
    r.setProperty('--g',Math.max(100,W/2-620)+'px');r.setProperty('--s',Math.max(1,W/1440));
    ['app','mnu'].forEach(function(i){var e=document.getElementById(i);if(!e)return;var t=i=='mnu'?e.firstElementChild:e;if(t)t.style.zoom=z;});
    document.querySelectorAll('svg[data-full]').forEach(function(s){if(s.closest('.art'))return;s.style.transform='scale('+Math.max(1,W/1440)+')';s.style.transformOrigin='0 0';});}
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
