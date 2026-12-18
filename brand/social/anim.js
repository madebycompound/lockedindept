// Timeline engine. Everything is a pure function of t, so frames can be filmed one by one.
// data-s="start,end" marks a scene. data-a="type,start,dur" animates inside its scene: pull, up, fade, rule, wipe, count, zoom.
(function(){
  var cl=function(x){return Math.max(0,Math.min(1,x))},o3=function(x){x=cl(x);return 1-Math.pow(1-x,3)};
  var scenes=[].map.call(document.querySelectorAll('[data-s]'),function(el){var a=el.dataset.s.split(',');return{el:el,s:+a[0],e:+a[1],items:[].map.call(el.querySelectorAll('[data-a]'),function(x){var b=x.dataset.a.split(',');return{el:x,type:b[0],s:+b[1]||0,d:+b[2]||.6,to:+x.dataset.to||0}})}});
  var grains=document.querySelectorAll('.grain,.fig .g'),bands=document.querySelectorAll('.band span'),cv=document.querySelector('canvas[data-ring]');
  var DUR=+document.body.dataset.dur;
  function draw(sc,lt,span){
    sc.items.forEach(function(it){var lin=cl((lt-it.s)/it.d),k=o3(lin),st=it.el.style;
      if(it.type==='pull'){st.opacity=cl(lin*2.2);st.transform='translateX('+(-70*(1-k))+'px)'}
      else if(it.type==='up'){st.opacity=cl(lin*2.2);st.transform='translateY('+(46*(1-k))+'px)'}
      else if(it.type==='fade'){st.opacity=lin}
      else if(it.type==='rule'){st.transform='scaleX('+k+')'}
      else if(it.type==='wipe'){st.clipPath='inset(0 '+(100*(1-k))+'% 0 0)'}
      else if(it.type==='count'){var n=Math.round(o3(lin)*it.to);it.el.textContent=(n<10&&it.el.dataset.pad?'0':'')+n}
      else if(it.type==='zoom'){st.transform='scale('+(1.02+.09*cl(lt/span))+')'}
    });
    if(cv&&sc.el.contains(cv)){var g=cv.getContext('2d'),W=cv.width,H=cv.height,n=Math.round(o3((lt-.3)/1.8)*100),cx=W/2,cy=H/2,r=H*.36;
      g.clearRect(0,0,W,H);g.lineWidth=2;g.strokeStyle='#ECEBE7';g.globalAlpha=.3;g.beginPath();g.arc(cx,cy,r,0,7);g.stroke();g.globalAlpha=1;
      g.lineWidth=H/34;g.strokeStyle='#E8FF2A';g.beginPath();g.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+Math.PI*2*(n/100));g.stroke();
      g.fillStyle='#ECEBE7';g.textAlign='center';g.font='800 '+Math.round(r*.74)+'px Archivo';g.fillText(n,cx,cy+r*.26)}
  }
  function extras(t){
    var f=Math.floor(t*12),rx=((f*7919)%211)-105,ry=((f*104729)%197)-98;
    [].forEach.call(grains,function(g,i){g.style.transform='translate('+(rx*(i%2?-1:1))+'px,'+ry+'px)'});
    [].forEach.call(bands,function(b){b.style.transform='translateX('+(-(+b.dataset.x||0)-t*(+b.dataset.v||40))+'px)'});
  }
  // The whole piece as one video.
  window.setT=function(t){
    scenes.forEach(function(sc){
      var last=sc.e>=DUR-.01,on=t>=sc.s&&t<sc.e+(last?0:.3);sc.el.style.display=on?'flex':'none';if(!on)return;
      sc.el.style.opacity=t<sc.e?1:1-cl((t-sc.e)/.3);sc.el.style.zIndex=t>=sc.e?5:1;
      draw(sc,t-sc.s,sc.e-sc.s);
    });
    extras(t);
  };
  // One scene on its own, for a carousel slide: it animates in, then holds for the rest of the clip.
  window.SCENES=scenes.length;
  window.setScene=function(i,lt,span){
    scenes.forEach(function(sc,k){sc.el.style.display=k===i?'flex':'none';sc.el.style.opacity=1});
    draw(scenes[i],lt,span);extras(lt);
  };
  document.fonts.ready.then(function(){window.setT(0);window.READY=true});
})();
