/* BoostMe site script: mobile menu. No libraries, no tracking. */
(function(){
  var menu=document.getElementById('navigation'), toggle=document.getElementById('menu-toggle');
  function setOpen(open){ if(!menu||!toggle) return; toggle.setAttribute('aria-expanded',String(open)); toggle.textContent=open?'Close':'Menu'; menu.classList.toggle('open',open); }
  if(menu&&toggle){
    toggle.addEventListener('click',function(){ setOpen(toggle.getAttribute('aria-expanded')!=='true'); });
    menu.addEventListener('click',function(e){ if(e.target.closest('a')) setOpen(false); });
    document.addEventListener('click',function(e){ if(toggle.getAttribute('aria-expanded')==='true' && !menu.contains(e.target) && !toggle.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){ setOpen(false); toggle.focus(); } });
  }
})();
