/* BoostMe lean v2 - the only script on the page (no libraries, no network).
   1) mobile menu toggle (no-JS: the nav simply stays visible)
   2) sticky-header offset for in-page anchors (close the menu first, then scroll)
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
     half of it is on screen, then let it play once. No JS, reduced motion and forced colors show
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

/* r14: booking links + white paper form. Values come from js/config.js (BOOKING_URL, WHITEPAPER_ENDPOINT, WHITEPAPER_PDF). */
(function(){
  if(typeof BOOKING_URL!=='undefined'){
    document.querySelectorAll('[data-booking-cta]').forEach(function(a){
      a.setAttribute('href',BOOKING_URL); a.setAttribute('target','_blank'); a.setAttribute('rel','noopener');
    });
  }
  var form=document.getElementById('wp-form'); if(!form) return;
  var err=document.getElementById('wp-error'), thanks=document.getElementById('wp-thanks');
  var name=document.getElementById('wp-name'), email=document.getElementById('wp-email'), consent=document.getElementById('wp-consent');
  function fail(msg,el){ err.textContent=msg; err.hidden=false; if(el) el.focus(); }
  form.addEventListener('submit',function(e){
    e.preventDefault(); err.hidden=true;
    var n=name.value.trim(), m=email.value.trim();
    if(!n) return fail('Please enter your first name.',name);
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) return fail('Please enter a valid email address.',email);
    if(!consent.checked) return fail('Please tick the box to receive the white paper.',consent);
    if(form.elements.website.value) return;  /* honeypot: bots only */
    var done=function(){
      document.getElementById('wp-thanks-h').textContent='Thank you, '+n+'.';
      document.getElementById('wp-pdf').setAttribute('href',WHITEPAPER_PDF);
      form.hidden=true; thanks.hidden=false; thanks.focus();
    };
    if(!/^https:\/\/script\.google\.com\//.test(WHITEPAPER_ENDPOINT)){ done(); return; }  /* endpoint not set up yet */
    var btn=form.querySelector('button'); btn.disabled=true;
    fetch(WHITEPAPER_ENDPOINT,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify({firstName:n,email:m,consent:true,page:location.href})})
      .then(done)
      .catch(function(){ btn.disabled=false; fail('Sorry, that did not work. Please try again, or email leily.zarian@boostme.ch.'); });
  });
})();
