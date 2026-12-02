/* Locked In Dept. static. One tile of black and white noise laid over the whole page in fixed layers that never take clicks.
   Light on paper; on wider screens a second layer, screened, makes it heavier over ink. Holds still under reduced motion. */
(function(){
  if(document.querySelector('.lid-grain')) return;
  var c=document.createElement('canvas'); c.width=c.height=220; var n=c.getContext('2d'), d=n.createImageData(220,220);
  for(var i=0;i<d.data.length;i+=4){ var v=Math.random()*255; d.data[i]=d.data[i+1]=d.data[i+2]=v; d.data[i+3]=255; }
  n.putImageData(d,0,0);
  var s=document.createElement('style');
  s.textContent='.lid-grain{position:fixed;inset:0;z-index:9998;pointer-events:none;background-image:url('+c.toDataURL()+');opacity:.055;animation:lid-jit .5s steps(1) infinite}'
   +'.lid-grain.s{display:none}'
   +'@media (min-width:700px){.lid-grain.s{display:block;opacity:.11;mix-blend-mode:screen;animation-delay:-.25s}}'
   +'@keyframes lid-jit{0%{background-position:0 0}20%{background-position:37px 91px}40%{background-position:113px 22px}60%{background-position:71px 149px}80%{background-position:160px 60px}}'
   +'@media (prefers-reduced-motion:reduce){.lid-grain{animation:none}}'
   +'@media print{.lid-grain{display:none}}';
  document.head.appendChild(s);
  function add(){ ['',' s'].forEach(function(k){ var g=document.createElement('div'); g.className='lid-grain'+k; g.setAttribute('aria-hidden','true'); document.body.appendChild(g); }); }
  if(document.body) add(); else document.addEventListener('DOMContentLoaded',add);
})();
