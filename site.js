(function(){
  // Two domains: bearolive.com.au in English, bertrandoliveira.com in French (see middleware.js).
  // A French page whose address has no /fr is on the French domain, so its links drop /fr too.
  var FRH=document.documentElement.lang.slice(0,2)=='fr',CLEAN=FRH&&!/^\/fr(\/|$)/.test(location.pathname),FP=FRH&&!CLEAN?'/fr':'';
  (function(){
    if(CLEAN)document.querySelectorAll('a[href^="/fr/"]').forEach(function(a){var h=a.getAttribute('href');if(h.indexOf('/fr/files/')!=0)a.setAttribute('href',h.slice(3));});
    var live=/^www\.(bearolive\.com\.au|bertrandoliveira\.com)$/.test(location.hostname),as=/(^|; )site=(fr|en)/.test(document.cookie);
    document.querySelectorAll('a.lng').forEach(function(a){var u=new URL(a.href),mm=false;try{mm=/[?&]from=mm/.test(location.search)||/miraclemint/.test(document.referrer)||sessionStorage.getItem('from-mm')}catch(e){}
      if(live){if(mm)u.searchParams.set('from','mm');a.href=u.href;}
      else a.href=as?u.pathname+'?site='+(FRH?'en':'fr'):(FRH?'':'/fr')+u.pathname;});
  })();
  // Pages are drawn at 1440 wide. Bigger and smaller desktops scale to fit; phones show the full page width.
  function fit(){var w=document.documentElement.clientWidth,r=document.documentElement.style,phone=document.body.dataset.w=='phone',z=phone?Math.min(1.1,w/390):w<=760?1:Math.min(1,w/1440),W=w/z;
    r.setProperty('--g',(w<=760?20:Math.max(100,W/2-620))+'px');r.setProperty('--s',Math.max(1,W/1440));
    ['app','mnu'].forEach(function(i){var e=document.getElementById(i);if(!e)return;var t=i=='mnu'?e.firstElementChild:e;if(t)t.style.zoom=z;});
    document.querySelectorAll('svg[data-full]').forEach(function(s){if(s.closest('.art'))return;s.style.transform='scale('+Math.max(1,W/1440)+')';s.style.transformOrigin='0 0';});}
  addEventListener('resize',fit);fit();
  var see=new URLSearchParams(location.search).get('see');if(see)setTimeout(function(){var b=[].slice.call(document.querySelectorAll('#app button')).filter(function(b){return b.textContent.trim()==see})[0];if(b){b.click();var y=[].slice.call(document.querySelectorAll('#app button')).filter(function(b){return b.textContent.trim()==see})[0];if(y)scrollTo(0,y.getBoundingClientRect().top+scrollY-40);}},60);
  // the bar that follows you: it comes in once the main button has scrolled away, so nothing is on screen twice
  (function(){var h=document.querySelector('#app .hdr');if(!h)return;var bo=!!document.querySelector('#mnu.bo'),fr=document.documentElement.lang.slice(0,2)=='fr',go=bo?FP+'/financial-score/':'/cash-back-check/',im=h.querySelector('img'),d=document.createElement('div');d.id='bar';d.className=bo?'bo':'mm';d.inert=true;
    d.innerHTML='<a class="lg" href="'+FP+'/">'+(bo?'Bear Olive':'<img alt="" src="'+(im?im.getAttribute('src'):'')+'">MiracleMint')+'</a>'+(location.pathname.indexOf(go)==0?'':'<a class="go" href="'+go+'">'+(bo?(fr?'Votre score':'Get your score'):'Am I eligible?')+'</a>')+'<button type="button" data-menu="1" aria-label="'+(fr?'Ouvrir le menu':'Open the menu')+'">Menu<svg aria-hidden="true" width="20" height="12" viewBox="0 0 20 12"><path d="M0 2H20M0 10H20" stroke="currentColor" stroke-width="2.4"/></svg></button>';
    document.body.appendChild(d);if(innerWidth>760)document.querySelectorAll('.stk').forEach(function(e){if(/px$/.test(e.style.top))e.style.top=parseInt(e.style.top)+54+'px'});
    var was=null,nx=document.getElementById('next'),f=function(){var y=nx?nx.getBoundingClientRect().top:620-scrollY,on=was?y<150:y<(nx?72:60);document.querySelectorAll('.cue').forEach(function(c){c.classList.toggle('off',scrollY>160)});if(on===was)return;was=on;d.inert=!on;d.classList.toggle('on',on);document.body.classList.toggle('dn',on)};addEventListener('scroll',f,{passive:true});addEventListener('resize',f);f();})();
  // back to where you were: from an industry page, and from Bear Olive to MiracleMint
  (function(){var r=document.referrer,fr=document.documentElement.lang.slice(0,2)=='fr';document.querySelectorAll('[data-back]').forEach(function(a){try{var u=new URL(r);if(u.host==location.host&&u.pathname=='/'){a.href='/#industry';a.textContent='← Back to the homepage'}}catch(e){}});
    if(!document.querySelector('#mnu.bo'))return;var k='from-mm',on=/[?&]from=mm/.test(location.search)||/miraclemint/.test(r);try{if(on)sessionStorage.setItem(k,'1');on=on||sessionStorage.getItem(k)}catch(e){}if(!on)return;
    var m=document.querySelector('a[href*="miraclemint"]'),h=m?new URL(m.href).origin:'https://www.miraclemint.com.au',mk=function(c){var d=document.createElement('a');d.className='bkm '+c;d.href=h+'/#good-use';d.setAttribute('aria-label',fr?'Retour à MiracleMint':'Back to MiracleMint');d.innerHTML='<span class="bkg" aria-hidden="true"></span><span class="bki" aria-hidden="true"><svg class="bka" width="15" height="13" viewBox="0 0 15 13"><path d="M7 1L1.5 6.5L7 12M2 6.5H14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><img alt="" src="/img/805d589dc122.webp"><span class="bkt"><span class="bkl">'+(fr?'Retour à ':'Back to ')+'</span>MiracleMint</span></span>';return d},hd=document.querySelector('#app .hdr'),b=document.getElementById('bar');
    if(hd){var sl=hd.querySelector('div');sl.innerHTML='';sl.appendChild(mk('top'));document.body.classList.add('bkm-on');var ph=mk('ph');hd.parentNode.insertBefore(ph,hd.nextSibling)}if(b){b.insertBefore(mk('inb'),b.children[1]||null)}})();
  var t;function say(s){var e=document.getElementById('tst');e.textContent=s;e.classList.add('on');clearTimeout(t);t=setTimeout(function(){e.classList.remove('on')},2600);}
  function menu(on){var m=document.getElementById('mnu');if(!m)return;m.classList.toggle('on',on);document.body.style.overflow=on?'hidden':'';if(on){var b=m.querySelector('button');b&&b.focus();}}
  // the film plays in its own frame
  document.addEventListener('click',function(e){var f=e.target.closest&&e.target.closest('[data-film]');if(!f)return;var v=document.createElement('video');v.src='/video/'+f.getAttribute('data-film')+'.mp4';v.controls=v.autoplay=v.playsInline=true;v.style.cssText='display:block;width:100%;height:100%;object-fit:contain;background:#101010';var d=document.createElement('div');d.className=f.className;d.style.cssText=f.style.cssText;d.appendChild(v);f.replaceWith(d);if(document.documentElement.lang.slice(0,2)=='fr')say('Brouillon, sans le son.');});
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
  // the falcon leaves the painting and flies down the About page, behind the words
  if(/^\/about\/?$/.test(location.pathname)&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    var root=[].slice.call(document.querySelectorAll('#app div')).filter(function(e){return e.offsetHeight>3000&&getComputedStyle(e).backgroundColor!='rgba(0, 0, 0, 0)'})[0],gal=document.querySelector('.galf');
    if(root&&gal){root.style.position='relative';root.style.isolation='isolate';root.style.overflow='clip';
      var bd=document.createElement('img');bd.src='/img/falcon.webp';bd.alt='';bd.setAttribute('aria-hidden','true');bd.className='bird';root.insertBefore(bd,root.firstChild);
      var HS={},pts=[],cur=null,dir=1,ph;[].slice.call(root.querySelectorAll('h1,h2')).forEach(function(e){HS[e.textContent.trim().slice(0,8)]=e});
      var lay=function(){ph=innerWidth<=760;var z=root.getBoundingClientRect().width/root.offsetWidth||1,R=root.getBoundingClientRect(),W=root.offsetWidth,g=gal.getBoundingClientRect(),m=(W-1440)/2,L=[[ph?W*.55:W/2+260,(g.top-R.top)/z+g.height/z*.4]];
        [['Why Mira',90,250,W-118,-128],['Nurtured',1080,-60,W-125,-120],['Meet the',620,-60,W-130,-62],['People w',760,-60,W-130,-62],['Tell us ',70,-30,W/2-50,-112]].forEach(function(q){var e=HS[q[0]];if(e)L.push([ph?q[3]:m+q[1],(e.getBoundingClientRect().top-R.top)/z+(ph?q[4]:q[2])]);});pts=L;};
      var want=function(){var R=root.getBoundingClientRect(),z=R.width/root.offsetWidth||1,s=-R.top/z,H=innerHeight/z,i,a,b,A,B,k;for(i=0;i<pts.length-1;i++){a=pts[i];b=pts[i+1];A=a[1]-H*(i?.34:.5);B=Math.max(A+80,b[1]-H*.56);if(s<=A)return [a[0],a[1],0];if(s<B){k=(s-A)/(B-A);k=k*k*(3-2*k);return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k-Math.sin(k*Math.PI)*60,b[0]-a[0]];}}return pts[i].concat(0);};
      var fr=function(t){var w=want();if(!cur)cur=[w[0],w[1]];var dx=w[0]-cur[0],dy=w[1]-cur[1];cur[0]+=dx*.07;cur[1]+=dy*.09;if(Math.abs(dx)>14)dir=dx>0?-1:1;var sp=Math.min(1,(Math.abs(dx)+Math.abs(dy))/160),fl=Math.sin(t/(sp>.15?85:420));bd.style.transform='translate('+cur[0].toFixed(1)+'px,'+(cur[1]+fl*(sp>.15?5:6)).toFixed(1)+'px) scaleX('+dir+') rotate('+(sp*-9).toFixed(1)+'deg) scaleY('+(1-sp*.16*(fl+1)/2).toFixed(3)+')';requestAnimationFrame(fr);};
      lay();addEventListener('resize',lay);addEventListener('load',lay);setTimeout(lay,900);requestAnimationFrame(fr);}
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
