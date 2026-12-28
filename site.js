(function(){
  // Pages are drawn at 1440 wide. Bigger and smaller desktops scale to fit; phones show the full page width.
  function fit(){var w=document.documentElement.clientWidth,r=document.documentElement.style,phone=document.body.dataset.w=='phone',z=phone?Math.min(1.1,w/390):w<=760?1:Math.min(1,w/1440),W=w/z;
    r.setProperty('--g',(w<=760?20:Math.max(100,W/2-620))+'px');r.setProperty('--s',Math.max(1,W/1440));
    ['app','mnu'].forEach(function(i){var e=document.getElementById(i);if(!e)return;var t=i=='mnu'?e.firstElementChild:e;if(t)t.style.zoom=z;});
    document.querySelectorAll('svg[data-full]').forEach(function(s){if(s.closest('.art'))return;s.style.transform='scale('+Math.max(1,W/1440)+')';s.style.transformOrigin='0 0';});}
  addEventListener('resize',fit);fit();
  var see=new URLSearchParams(location.search).get('see');if(see)setTimeout(function(){var b=[].slice.call(document.querySelectorAll('#app button')).filter(function(b){return b.textContent.trim()==see})[0];if(b){b.click();var y=[].slice.call(document.querySelectorAll('#app button')).filter(function(b){return b.textContent.trim()==see})[0];if(y)scrollTo(0,y.getBoundingClientRect().top+scrollY-40);}},60);
  var t;function say(s){var e=document.getElementById('tst');e.textContent=s;e.classList.add('on');clearTimeout(t);t=setTimeout(function(){e.classList.remove('on')},2600);}
  function menu(on){var m=document.getElementById('mnu');if(!m)return;m.classList.toggle('on',on);document.body.style.overflow=on?'hidden':'';if(on){var b=m.querySelector('button');b&&b.focus();}}
  // the film plays in its own frame
  document.addEventListener('click',function(e){var f=e.target.closest&&e.target.closest('[data-film]');if(!f)return;var v=document.createElement('video');v.src='/video/it-pays-to-try.mp4';v.controls=v.autoplay=v.playsInline=true;v.style.cssText='display:block;width:100%;height:100%;object-fit:contain;background:#101010';var d=document.createElement('div');d.className=f.className;d.style.cssText=f.style.cssText;d.appendChild(v);f.replaceWith(d);say('Stand-in film. Yours with Bear goes here.');});
  // movement while scrolling: layers at different speeds, words that light up, cards that rise once
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
    var big=innerWidth>760;
    document.querySelectorAll('[data-words]').forEach(function(p){p.innerHTML=p.textContent.split(' ').map(function(w){return '<span>'+w+'</span>'}).join(' ');});
    var mv=function(){var y=scrollY,H=innerHeight;if(big)document.querySelectorAll('[data-px]').forEach(function(e){e.style.translate='0 '+(Math.min(y,1400)*e.dataset.px).toFixed(1)+'px';});
      document.querySelectorAll('[data-words]').forEach(function(p){var r=p.getBoundingClientRect(),k=(H*.85-r.top)/(H*.5+r.height*.5),S=p.children;for(var i=0;i<S.length;i++)S[i].style.opacity=Math.max(.16,Math.min(1,k*S.length-i));});};
    var tk=0;addEventListener('scroll',function(){if(!tk){tk=1;requestAnimationFrame(function(){tk=0;mv();});}},{passive:true});mv();
    var io=new IntersectionObserver(function(L){L.forEach(function(n){if(n.isIntersecting){io.unobserve(n.target);if(n.boundingClientRect.top>innerHeight*.5)n.target.animate([{opacity:0,translate:'0 60px'},{opacity:1,translate:'0 0'}],{duration:750,easing:'cubic-bezier(.2,.8,.2,1)'});}});},{threshold:.06});
    document.querySelectorAll('#app h2,#app [style*="border-radius: 28px"],#app [style*="border-radius: 32px"],#app [style*="border-radius: 36px"],#app [style*="border-radius: 22px"]').forEach(function(e){if(!e.closest('.stk,.hm,.vf')&&!e.parentElement.closest('[data-in]')){e.setAttribute('data-in','');io.observe(e);}});
  }
  // It pays to ask: ready-made questions and answers. No typing box until a real one is connected.
  var A=[
   ['Am I eligible?','Let’s see. Did you try to make something new, without knowing if it would work?',[1,2,3]],
   ['Yes','Did you test it? A trial, a prototype, a version that broke. They all count as testing.',[4,2]],
   ['No','Then it’s probably not R&D. That’s fine. We can still help with your profit and your tax.',[8,9]],
   ['I’m not sure','That’s common. If someone could have told you the answer on day one, it’s probably not R&D. If nobody could, it might be.',[1,2]],
   ['Yes, we tested it','Good sign. You also need a company, and usually $20,000 or more of R&D spend in the year. The check takes two minutes.',[-1,10]],
   ['It failed. Can I still claim?','Often, yes. Failing is part of R&D. What matters is that you didn’t know the answer, and you tested it.',[4,6]],
   ['When’s the deadline?','You have ten months after your year ends to register. If your year ended on 30 June 2026, that’s 30 April 2027.',[0,-1]],
   ['What does it cost?','It depends on your plan. You see the price before you say yes.',[-2,10]],
   ['Help with profit','We find where the money leaks out, and show you in dollars.',[-3,10]],
   ['Help with tax','Your returns, your BAS, and a plan before June.',[-4,10]],
   ['Talk to a person','Call 0485 044 477, or send us a note.',[-5]]],
   G={'-1':['Check if I’m eligible','/cash-back-check/'],'-2':['See the prices','/pricing/'],'-3':['See Profit','/profit/'],'-4':['See Tax','/tax/'],'-5':['Send a note','/contact/']},F0=[0,5,6,7,10],box=document.getElementById('askl');
  function chips(L){var o=box.querySelector('.ach');o&&o.remove();var d=document.createElement('div');d.className='ach';L.forEach(function(i){var e;if(i<0){e=document.createElement('a');e.href=G[i][1];e.className='go';e.textContent=G[i][0];}else{e=document.createElement('button');e.type='button';e.setAttribute('data-q',i);e.textContent=A[i][0];}d.appendChild(e);});box.appendChild(d);box.scrollTop=1e6;}
  function bub(s,me){var d=document.createElement('div');d.className='ab'+(me?' me':'');d.textContent=s;box.appendChild(d);}
  function turn(i,s){var o=box.querySelector('.ach');o&&o.remove();bub(s,1);bub(A[i][1]);chips(A[i][2]);var f=box.querySelector('.ach button,.ach a');f&&f.focus({preventScroll:true});}
  function ask(on){var p=document.getElementById('askp');if(!p)return;p.classList.toggle('on',on);var b=document.getElementById('askb');b.setAttribute('aria-expanded',on);if(on){menu(false);if(!box.children.length){bub('Hi. What would you like to know?');chips(F0);}document.getElementById('askx').focus();}}
  document.addEventListener('click',function(e){
    if(!e.target.closest)return;
    if(e.target.closest('#askb')||e.target.closest('a[href="#ask"]')){e.preventDefault();ask(true);return;}
    if(e.target.closest('#askx')){ask(false);return;}
    var q=e.target.closest('[data-q]');if(q){turn(+q.getAttribute('data-q'),q.textContent);return;}
    if(e.target.closest('[data-menu]')){menu(true);return;}
    if(e.target.closest('#mnu button')){menu(false);return;}
    var a=e.target.closest('a[data-soon]');if(a){e.preventDefault();say(a.getAttribute('data-soon'));}
  });
  addEventListener('keydown',function(e){if(e.key=='Escape'){menu(false);ask(false);};});
})();
