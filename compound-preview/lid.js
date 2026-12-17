/* Locked In Dept. project page: the brand's own motion motifs, drawn live. Each motif is a pure function of time.
   Rule of the brand: everything is pulled, counted or dissolved. No bounce, no slide. */
(function(){
  var P='#ECEBE7',Y='#E8FF2A',K='#0B0B0B',still=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  document.documentElement.classList.add('lidjs');
  var seed=7;function rnd(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646}
  var PTS=[];for(var i=0;i<4200;i++){var a=rnd()*Math.PI*2,r=Math.sqrt(rnd());PTS.push({a:a,r:r,s:1.5+rnd()*2.5,d:rnd()})}
  var M={
    pull:{dur:6,draw:function(g,W,H,t,dur){var cx=W*.5,cy=H*.5,R=Math.max(W,H)*.75,N=22;g.strokeStyle=P;g.lineWidth=Math.max(1,Math.round(H/540));
      for(var i=0;i<N;i++){var ph=((t/dur)+i/N)%1,r=R*Math.pow(1-ph,1.8)+6;g.globalAlpha=.12+.6*ph;g.beginPath();g.ellipse(cx,cy,r,r*.42,-.25,0,Math.PI*2);g.stroke()}
      g.globalAlpha=1;g.fillStyle=Y;g.beginPath();g.arc(cx,cy,Math.max(2.5,H/120),0,7);g.fill()}},
    field:{dur:8,draw:function(g,W,H,t,dur){var step=Math.max(W,H)/40,u=t/dur*Math.PI*2,gx=W*.5+Math.cos(u)*W*.3,gy=H*.5+Math.sin(u*2)*H*.25;g.fillStyle=P;
      for(var x=step/2;x<W;x+=step)for(var y=step/2;y<H;y+=step){var dx=gx-x,dy=gy-y,d=Math.hypot(dx,dy)+1,p=Math.min(.8,(W*.2)/d*.5),s=Math.max(1.2,(1.2+2.5*p)*H/540);g.globalAlpha=.3+p*.7;g.fillRect(x+dx*p-s/2,y+dy*p-s/2,s,s)}
      g.globalAlpha=1;g.fillStyle=Y;g.beginPath();g.arc(gx,gy,Math.max(2.5,H/160),0,7);g.fill()}},
    band:{dur:7,draw:function(g,W,H,t,dur){var cx=W/2,cy=H*.5,m=Math.min(W,H),rx=m*.28,ry=m*.37,k=.5-.5*Math.cos(t/dur*Math.PI*2);g.fillStyle=P;
      for(var i=0;i<PTS.length;i++){var p=PTS[i],x=cx+Math.cos(p.a)*p.r*rx,y=cy+Math.sin(p.a)*p.r*ry*(p.a>Math.PI?1.05:.95),right=Math.max(0,Math.cos(p.a)*p.r),drift=right*right*k*W*.25*p.d;
        x+=drift+Math.sin(t*2+p.a*7)*drift*.3;y+=Math.sin(t*1.3+p.a*5)*drift*.4;g.globalAlpha=1-Math.min(1,drift/(W*.2));var s=Math.max(1,p.s*H/1080);g.fillRect(x,y,s,s)}
      g.globalAlpha=1;g.fillStyle=Y;g.fillRect(cx-rx*1.25,cy-ry*.22,rx*2.5,ry*.2)}},
    count:{dur:4.2,draw:function(g,W,H,t){var n=Math.round(Math.min(1,t/1.6)*100),cx=W/2,cy=H/2,r=Math.min(W,H)*.34;
      g.lineWidth=Math.max(1,H/540);g.strokeStyle=P;g.globalAlpha=.3;g.beginPath();g.arc(cx,cy,r,0,7);g.stroke();g.globalAlpha=1;
      g.lineWidth=H/60;g.strokeStyle=Y;g.beginPath();g.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+Math.PI*2*(n/100));g.stroke();
      g.fillStyle=P;g.textAlign='center';g.font='800 '+Math.round(r*.75)+'px "LID Archivo",Archivo,"Arial Black",sans-serif';g.fillText(n,cx,cy+r*.27)}}
  };
  var live=[];
  [].forEach.call(document.querySelectorAll('canvas[data-lid]'),function(c){
    var m=M[c.getAttribute('data-lid')];if(!m)return;var o={c:c,m:m,g:c.getContext('2d'),on:false,t0:0};
    o.size=function(){var d=Math.min(2,window.devicePixelRatio||1),w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);if(w&&h&&(c.width!==w||c.height!==h)){c.width=w;c.height=h}};
    o.frame=function(t){o.size();var g=o.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.globalAlpha=1;m.draw(g,c.width,c.height,t,m.dur)};
    live.push(o);
  });
  function tick(now){var any=false;for(var i=0;i<live.length;i++){var o=live[i];if(!o.on)continue;any=true;if(!o.t0)o.t0=now;o.frame(((now-o.t0)/1000)%o.m.dur)}if(any)requestAnimationFrame(tick);else running=false}
  var running=false;function go(){if(!running){running=true;requestAnimationFrame(tick)}}
  if(still||!('IntersectionObserver' in window)){live.forEach(function(o){o.frame(o.m.dur*.45)});window.addEventListener('resize',function(){live.forEach(function(o){o.frame(o.m.dur*.45)})});}
  else{var io=new IntersectionObserver(function(es){es.forEach(function(e){for(var i=0;i<live.length;i++)if(live[i].c===e.target){live[i].on=e.isIntersecting;if(e.isIntersecting&&live[i].m===M.count)live[i].t0=0}});go()},{rootMargin:'80px'});live.forEach(function(o){io.observe(o.c)});}

  // Phones are pulled up into place, one after another, the first time they come into view.
  var ph=document.querySelector('.lidphones');
  if(ph){if(still||!('IntersectionObserver' in window))ph.classList.add('in');else{var po=new IntersectionObserver(function(es){if(es[0].isIntersecting){ph.classList.add('in');po.disconnect()}},{threshold:.25});po.observe(ph)}}

  // Type specimen: the brand's fixed phrases, dissolved from one to the next.
  var sp=document.querySelector('[data-lidcycle]');
  if(sp&&!still){var L=[['Engineered','to win'],['Get','locked in'],['Independent','culture'],['Est.','2026']],k=0,a=sp.querySelector('span');
    setInterval(function(){a.style.opacity=0;setTimeout(function(){k=(k+1)%L.length;a.innerHTML=L[k][0]+'<br>'+L[k][1];a.style.opacity=1},420)},2600);}
})();
