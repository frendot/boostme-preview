/* BoostMe lean v2 - the only script on the page (no libraries, no network).
   1) mobile menu toggle (no-JS: the nav simply stays visible)
   2) sticky-header offset for in-page anchors (close the menu first, then scroll)
   3) "Show items to confirm" switch: OFF by default. ?confirm=1 turns it on,
      ?confirm=0 turns it off, remembered in localStorage. Harmless if the
      page has no mark.confirm items.
   4) Hero photo: default is assets/img/leily.* in the HTML (no JS).
      ?photo=alt and ?photo=old are review-only compares and are not persisted.
      Without JS the unchecked checkbox + CSS (default and :has()) keep highlights off.
   5) Hero headline A/A2/B/C/D from the section's data-headline attribute (no URL switches).
      The visible h1 is A, so the page is correct without JS. D is the previous default.
   8) §2 path connector: the growth sign draws once when a connector is in
      view (~1.5s, IntersectionObserver on .path-connector, threshold 0.5 and
      a negative bottom rootMargin + stroke-dashoffset). CSS default is fully
      drawn, so no-JS, prefers-reduced-motion and forced-colors stay static and complete. */
(function(){
  var root=document.documentElement;
  var btn=document.querySelector('.nav-toggle'), nav=document.getElementById('site-nav');
  var h=document.querySelector('.site-header');
  function upd(){
    if(!h) return;
    var sticky=getComputedStyle(h).position==='sticky';
    root.style.setProperty('--header-offset', sticky ? (Math.ceil(h.getBoundingClientRect().height)+12)+'px' : '12px');
  }
  function shut(){
    if(!btn||!nav) return;
    btn.setAttribute('aria-expanded','false');
    nav.setAttribute('data-open','false');
  }
  function headerGap(){
    upd();
    return parseFloat(getComputedStyle(root).getPropertyValue('--header-offset'))||12;
  }
  function reduced(){
    return window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function scrollToId(id){
    var el=document.getElementById(id);
    if(!el) return;
    var y=el.getBoundingClientRect().top+window.scrollY-headerGap();
    if(y<0) y=0;
    window.scrollTo({top:y, behavior:reduced()?'auto':'smooth'});
  }
  if(btn&&nav){
    btn.addEventListener('click',function(){
      var open=btn.getAttribute('aria-expanded')==='true';
      btn.setAttribute('aria-expanded',String(!open)); nav.setAttribute('data-open',String(!open));
    });
    nav.addEventListener('click',function(e){
      var a=e.target.closest('a'); if(!a) return;
      var href=a.getAttribute('href')||'';
      if(href.charAt(0)==='#'&&href.length>1&&btn.getAttribute('aria-expanded')==='true'){
        e.preventDefault();
        shut();
        var id=href.slice(1);
        var go=function(){
          scrollToId(id);
          try{ history.replaceState(null,'',href); }catch(err){ location.hash=id; }
        };
        requestAnimationFrame(function(){ requestAnimationFrame(go); });
      }else{
        shut();
      }
    });
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&btn.getAttribute('aria-expanded')==='true'){ shut(); btn.focus(); }
    });
  }
  if(h){
    upd();
    if('ResizeObserver' in window) new ResizeObserver(upd).observe(h);
    window.addEventListener('resize',upd);
  }
  /* 3 confirm: default OFF */
  var KEY='boostme-lean-v2-show-confirm', box=document.getElementById('confirm-toggle');
  function apply(on){ root.setAttribute('data-show-confirm', on?'true':'false'); if(box) box.checked=on; }
  var on=false, q=new URLSearchParams(location.search).get('confirm');
  try{ var s=localStorage.getItem(KEY); if(s!==null) on=(s==='1'); }catch(e){}
  if(q==='0') on=false; else if(q==='1') on=true;
  apply(on);
  var lab=document.querySelector('label[for="confirm-toggle"]');
  function confirmLabel(){ var lab=document.querySelector('label[for="confirm-toggle"]'); var n=document.querySelectorAll('mark.confirm').length; var full=lab&&lab.querySelector('.confirm-toggle__full'); if(full) full.textContent='Show items to confirm ('+n+')'; else if(lab) lab.textContent='Show items to confirm ('+n+')'; }
  if(box) box.addEventListener('change',function(){
    apply(box.checked);
    try{ localStorage.setItem(KEY, box.checked?'1':'0'); }catch(e){}
  });
  /* 4 review photo: default is already in the HTML. alt/old assets are not referenced
     until this runs, so they are not requested on a normal visit. Not persisted. */
  var photo=(new URLSearchParams(location.search).get('photo')||'').toLowerCase();
  if(photo==='alt'||photo==='old'){
    var fig=document.querySelector('.hero-v2__person');
    var map={
      alt:{
        webp:'assets/img/leily-alt-480.webp 480w, assets/img/leily-alt-720.webp 720w, assets/img/leily-alt.webp 1055w',
        jpg:'assets/img/leily-alt-480.jpg 480w, assets/img/leily-alt-720.jpg 720w, assets/img/leily-alt.jpg 1055w',
        src:'assets/img/leily-alt-720.jpg'
      },
      old:{
        webp:'assets/img/leily-old-480.webp 480w, assets/img/leily-old.webp 720w',
        jpg:'assets/img/leily-old-480.jpg 480w, assets/img/leily-old.jpg 720w',
        src:'assets/img/leily-old.jpg'
      }
    };
    if(fig&&map[photo]){
      var srcEl=fig.querySelector('source');
      var img=fig.querySelector('img');
      if(srcEl) srcEl.setAttribute('srcset',map[photo].webp);
      if(img){ img.setAttribute('srcset',map[photo].jpg); img.src=map[photo].src; }
    }
  }
  /* 5 clients line: default "names" is already in the HTML (no JS). 
     ?clients=sectors|own|pi swap from <template>s. Unknown values fall back to names.
     Not persisted. The owners-note footer line hides only for sectors. */
  var clients=(new URLSearchParams(location.search).get('clients')||'names').toLowerCase();
  if(clients!=='sectors'&&clients!=='own'&&clients!=='pi'&&clients!=='names') clients='names';
  var slot=document.getElementById('who-clients');
  var owners=document.getElementById('owners-note');
  if(slot&&clients!=='names'){
    var tplId='clients-'+clients;
    var whoSec=document.getElementById('who');
    if(clients==='sectors'&&whoSec&&(whoSec.getAttribute('data-headline')||'a').toLowerCase()==='b') tplId='clients-sectors-b';
    var tpl=document.getElementById(tplId);
    if(tpl){ slot.innerHTML=tpl.innerHTML; slot.setAttribute('data-clients',clients); }
  }
  if(owners) owners.hidden=(clients==='sectors');
  /* 6 §2a headline A/B from data-headline, no query-string switch */
  var who=document.querySelector('#who[data-headline]');
  if(who){
    var wkey=(who.getAttribute('data-headline')||'a').toLowerCase();
    var h2=who.querySelector('#who-h');
    if(h2&&wkey&&wkey!=='a'){
      var walt=h2.getAttribute('data-headline-'+wkey);
      if(walt) h2.textContent=walt;
    }
  }
  confirmLabel();
  /* 7 hero headline A/A2/B/C/D from data-headline, no query-string switches */
  var hero=document.querySelector('.hero[data-headline]');
  if(hero){
    var key=(hero.getAttribute('data-headline')||'a').toLowerCase();
    var h1=hero.querySelector('h1');
    if(h1&&key&&key!=='a'){
      var alt=h1.getAttribute('data-headline-'+key);
      if(alt) h1.textContent=alt;
    }
  }

  /* 8 path connector: draw once when a connector is in view (threshold 0.5
     and a negative bottom rootMargin, so the stroke is not started off-screen
     or on a peek of the section heading). Leave alone when motion is reduced,
     forced-colors is active, IntersectionObserver is missing, or JS never runs
     (CSS default is fully drawn). */
  (function(){
    if(reduced()) return;
    if(window.matchMedia&&window.matchMedia('(forced-colors: active)').matches) return;
    if(!('IntersectionObserver' in window)) return;
    var sec=document.getElementById('ways');
    if(!sec) return;
    var marks=sec.querySelectorAll('.path-connector');
    var paths=sec.querySelectorAll('.path-connector__stroke');
    if(!marks.length||!paths.length) return;
    var ready=true;
    paths.forEach(function(p){
      var len;
      try{ len=p.getTotalLength(); }catch(err){ ready=false; return; }
      p.style.transition='none';
      p.style.strokeDasharray=String(len);
      p.style.strokeDashoffset=String(len);
    });
    if(!ready) return;
    void sec.getBoundingClientRect();
    paths.forEach(function(p){ p.style.transition=''; });
    var io=new IntersectionObserver(function(ents){
      for(var i=0;i<ents.length;i++){
        if(ents[i].isIntersecting){
          paths.forEach(function(p){ p.style.strokeDashoffset='0'; });
          io.disconnect();
          break;
        }
      }
    },{threshold:0.5, rootMargin:'0px 0px -25% 0px'});
    marks.forEach(function(el){ io.observe(el); });
  })();

  /* 9 hero logo lockup (r10): the animation is pure CSS and starts on load. If the lockup sits
     mostly below the fold (stacked layout on a short screen), hold it at its first frame until
     half of it is on screen, then let it play once. No JS, reduced motion and forced colours show
     the complete static lockup (CSS only). */
  (function(){
    var el=document.querySelector('.hero-logo');
    if(!el||reduced()||!('IntersectionObserver' in window)) return;
    if(window.matchMedia&&window.matchMedia('(forced-colors: active)').matches) return;
    var r=el.getBoundingClientRect();
    var seen=Math.min(r.bottom,window.innerHeight)-Math.max(r.top,0);
    if(seen>=r.height*0.5) return;
    el.classList.add('is-wait');
    var io=new IntersectionObserver(function(ents){
      for(var i=0;i<ents.length;i++){
        if(ents[i].isIntersecting){ el.classList.remove('is-wait'); io.disconnect(); break; }
      }
    },{threshold:0.5});
    io.observe(el);
  })();
})();
