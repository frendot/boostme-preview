/* BoostMe site script: mobile menu + booking links from js/config.js. No libraries, no tracking. */
(function(){
  var menu=document.getElementById('navigation'), toggle=document.getElementById('menu-toggle');
  function setOpen(open){ if(!menu||!toggle) return; toggle.setAttribute('aria-expanded',String(open)); toggle.textContent=open?'Close':'Menu'; menu.classList.toggle('open',open); }
  if(menu&&toggle){
    toggle.addEventListener('click',function(){ setOpen(toggle.getAttribute('aria-expanded')!=='true'); });
    menu.addEventListener('click',function(e){ if(e.target.closest('a')) setOpen(false); });
    document.addEventListener('click',function(e){ if(toggle.getAttribute('aria-expanded')==='true' && !menu.contains(e.target) && !toggle.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){ setOpen(false); toggle.focus(); } });
  }
  function real(u){ return typeof u==='string' && /^https:\/\//.test(u) && u.indexOf('PASTE')<0; }
  var urls={
    individuals: typeof BOOKING_URL_INDIVIDUALS!=='undefined' ? BOOKING_URL_INDIVIDUALS : '',
    organizations: typeof BOOKING_URL_ORGANIZATIONS!=='undefined' ? BOOKING_URL_ORGANIZATIONS : ''
  };
  document.querySelectorAll('[data-booking]').forEach(function(a){
    var u=urls[a.getAttribute('data-booking')];
    if(real(u)){ a.setAttribute('href',u); a.setAttribute('target','_blank'); a.setAttribute('rel','noopener'); }
  });
})();
