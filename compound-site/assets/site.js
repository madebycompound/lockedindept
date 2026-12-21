/* Compound site script: hero light field, scroll reveal, cursor follower, apply form. */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Static: one tile of black and white noise, shared by the site-wide grain and every footage frame.
  (function(){var c=document.createElement('canvas');c.width=c.height=220;var n=c.getContext('2d'),d=n.createImageData(220,220);
    for(var i=0;i<d.data.length;i+=4){var v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255;}
    n.putImageData(d,0,0);document.documentElement.style.setProperty('--noise','url('+c.toDataURL()+')');})();

  // Hero light field. Stands in for the showreel until footage is added: soft out-of-focus light and film grain.
  var cv=document.querySelector('.hero canvas');
  if(cv){
    var g=cv.getContext('2d'),w=0,h=0,on=true,raf=0,noise=document.createElement('canvas'),S=0.5;
    noise.width=noise.height=160;
    (function(){var n=noise.getContext('2d'),d=n.createImageData(160,160);for(var i=0;i<d.data.length;i+=4){var v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=38;}n.putImageData(d,0,0);})();
    var L=[[.22,.34,.42,.11,.07,.9],[.74,.28,.36,.09,.05,1.7],[.55,.72,.5,.07,.09,3.1],[.9,.8,.3,.06,.04,4.4]];
    function size(){var r=cv.getBoundingClientRect();w=cv.width=Math.max(2,r.width*S|0);h=cv.height=Math.max(2,r.height*S|0);}
    function draw(t){
      g.globalCompositeOperation='source-over';g.fillStyle='#0d0d0d';g.fillRect(0,0,w,h);
      g.globalCompositeOperation='lighter';
      for(var i=0;i<L.length;i++){var l=L[i],x=(l[0]+Math.sin(t*l[4]+l[5])*.16)*w,y=(l[1]+Math.cos(t*l[4]*1.3+l[5])*.12)*h,r=l[2]*Math.max(w,h);
        var gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,'+(l[3]+.03*Math.sin(t*.4+i))+')');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);}
      // anamorphic streak
      var sy=(.42+Math.sin(t*.11)*.08)*h,sg=g.createLinearGradient(0,sy-h*.03,0,sy+h*.03);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,'rgba(255,255,255,.07)');sg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=sg;g.fillRect(0,sy-h*.03,w,h*.06);
      g.globalCompositeOperation='source-over';
      var ox=(Math.random()*160)|0,oy=(Math.random()*160)|0;g.fillStyle=g.createPattern(noise,'repeat');g.save();g.translate(-ox,-oy);g.fillRect(0,0,w+160,h+160);g.restore();
      // floor for the headline
      var fg=g.createLinearGradient(0,h*.45,0,h);fg.addColorStop(0,'rgba(10,10,10,0)');fg.addColorStop(1,'rgba(10,10,10,.85)');g.fillStyle=fg;g.fillRect(0,0,w,h);
    }
    function loop(now){if(!on){raf=0;return;}draw(now/1000);raf=requestAnimationFrame(loop);}
    size();draw(0);
    addEventListener('resize',function(){size();draw(performance.now()/1000);});
    if(!reduce){
      if('IntersectionObserver' in window){new IntersectionObserver(function(es){on=es[0].isIntersecting;if(on&&!raf)raf=requestAnimationFrame(loop);}).observe(cv);}
      raf=requestAnimationFrame(loop);
    }
  }

  // Scroll reveal, only for what starts below the fold.
  if(!reduce&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('[data-rv]').forEach(function(el){if(el.getBoundingClientRect().top>innerHeight*.95){el.classList.add('rv');io.observe(el);}});
  }

  // Cursor follower over footage.
  var cur=document.querySelector('.cur');
  if(cur&&matchMedia('(hover:hover) and (pointer:fine)').matches){
    addEventListener('pointermove',function(e){cur.style.setProperty('--cx',e.clientX+'px');cur.style.setProperty('--cy',e.clientY+'px');
      var t=e.target.closest&&e.target.closest('[data-cur]');cur.classList.toggle('on',!!t);if(t)cur.textContent=t.getAttribute('data-cur');},{passive:true});
    document.addEventListener('pointerleave',function(){cur.classList.remove('on');});
  }

  // Apply form. Posts to the site's own endpoint when one is set; otherwise says plainly that it is not connected.
  var f=document.getElementById('apply-form');
  if(f){f.addEventListener('submit',function(e){e.preventDefault();
    var msg=document.getElementById('apply-msg'),ep=f.getAttribute('data-endpoint');msg.hidden=false;
    if(!ep){msg.textContent='This form is not connected yet, so nothing was sent. Email info@madebycompound.com for now.';return;}
    var data={};new FormData(f).forEach(function(v,k){data[k]=data[k]?data[k]+', '+v:v;});msg.textContent='Sending.';
    fetch(ep,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}).then(function(r){
      msg.textContent=r.ok?'Sent. Josh will reply by email.':'That did not send. Email info@madebycompound.com and we will pick it up there.';
      if(r.ok)f.reset();
    }).catch(function(){msg.textContent='That did not send. Check your connection and try again, or email info@madebycompound.com.';});
  });}
})();

/* Video: a still shows first if Vimeo provides one. Each player starts only when it is near the screen and is revealed only once it is actually playing, so a slow or blocked player never shows as an empty box. Films with an end card loop back before it. */
(function(){
  var boxes=[].slice.call(document.querySelectorAll('[data-vimeo]'));if(!boxes.length)return;
  document.documentElement.classList.add('vjs');
  var O='https://player.vimeo.com',small=window.innerWidth<=760;
  function fr(b){return b.querySelector('iframe')}
  function post(f,m,v){try{f.contentWindow.postMessage(JSON.stringify({method:m,value:v}),O)}catch(e){}}
  // Vimeo reports playback as 'timeupdate' or 'playProgress' depending on the player, so ask for both.
  function sub(f){post(f,'addEventListener','timeupdate');post(f,'addEventListener','playProgress')}
  function listen(b){var f=fr(b);if(f&&f.getAttribute('src')&&(!b.classList.contains('on')||b.hasAttribute('data-trim')))sub(f)}
  function start(b){var f=fr(b);if(!f)return;var s=f.getAttribute('data-src');if(!s)return;
    if(small&&s.indexOf('background=1')>-1)s+='&quality=540p';
    f.addEventListener('load',function(){if(b.classList.contains('play'))b.classList.add('on');listen(b);setTimeout(function(){listen(b)},1200)});
    f.src=s;f.removeAttribute('data-src');
    var n=0,iv=setInterval(function(){listen(b);if(b.classList.contains('on')&&!b.hasAttribute('data-trim')||++n>20)clearInterval(iv)},1500);}
  window.addEventListener('message',function(e){
    if(e.origin!==O)return;var d=e.data;if(typeof d==='string'){try{d=JSON.parse(d)}catch(x){return}}if(!d)return;
    for(var i=0;i<boxes.length;i++){var b=boxes[i],f=fr(b);if(!f||f.contentWindow!==e.source)continue;
      if(d.event==='ready')listen(b);
      if((d.event==='timeupdate'||d.event==='playProgress')&&d.data){
        if(d.data.seconds>0.15)b.classList.add('on');
        var t=parseFloat(b.getAttribute('data-trim'))||0;
        if(t&&d.data.duration>t*2&&d.data.duration-d.data.seconds<=t)post(f,'setCurrentTime',0);
      }}});
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){start(e.target);io.unobserve(e.target);}})},{rootMargin:(small?'150px':'500px')+' 0px'});boxes.forEach(function(b){io.observe(b)});}
  else boxes.forEach(start);
})();

/* Nav: slides away when scrolling down so it never sits over the text, and returns on any scroll up or at the top. */
(function(){
  var n=document.querySelector('.nav');if(!n)return;
  var last=window.scrollY,busy=false;
  window.addEventListener('scroll',function(){if(busy)return;busy=true;requestAnimationFrame(function(){
    var y=window.scrollY;
    if(y<80||y<last-6)n.classList.remove('hide');else if(y>last+6)n.classList.add('hide');
    n.classList.toggle('solid',y>=80);
    last=y;busy=false;});},{passive:true});
  n.addEventListener('focusin',function(){n.classList.remove('hide');});
})();

/* Behind-the-scenes loops: each one loads and plays only while it is on screen. */
(function(){
  var v=document.querySelectorAll('video[data-src]');if(!v.length||!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){var x=e.target;
    if(e.isIntersecting){if(!x.src)x.src=x.getAttribute('data-src');var p=x.play();if(p&&p.catch)p.catch(function(){});}else x.pause();});},{rootMargin:'200px'});
  [].forEach.call(v,function(x){io.observe(x)});
})();

  // Work index: a still floats beside the cursor on hover. Pointer devices only.
  (function(){var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,list=document.querySelector('[data-pvlist]');
    if(!list||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
    var box=document.createElement('div');box.className='pv';box.setAttribute('aria-hidden','true');document.body.appendChild(box);
    var imgs={},x=0,y=0,tx=0,ty=0,raf=0,shown=null;
    [].forEach.call(list.querySelectorAll('a[data-pv]'),function(a){var u=a.getAttribute('data-pv'),im=new Image();im.src=u;im.alt='';box.appendChild(im);imgs[u]=im;});
    function place(){var w=box.offsetWidth,h=box.offsetHeight,px=tx+30,py=ty+30;
      if(px+w>innerWidth-16)px=tx-w-30;if(py+h>innerHeight-16)py=ty-h-30;
      if(reduce){x=px;y=py;}else{x+=(px-x)*.18;y+=(py-y)*.18;}
      box.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';
      raf=(shown&&!reduce)?requestAnimationFrame(place):0;}
    list.addEventListener('mousemove',function(e){tx=e.clientX;ty=e.clientY;
      var a=e.target.closest&&e.target.closest('a[data-pv]'),u=a&&a.getAttribute('data-pv');
      if(u!==shown){if(shown&&imgs[shown])imgs[shown].classList.remove('on');
        if(u){if(!shown){var w=box.offsetWidth,h=box.offsetHeight;x=tx+30;y=ty+30;}imgs[u].classList.add('on');box.classList.add('on');}else box.classList.remove('on');
        shown=u||null;}
      if(shown&&(reduce||!raf))place();},{passive:true});
    list.addEventListener('mouseleave',function(){if(shown&&imgs[shown])imgs[shown].classList.remove('on');shown=null;box.classList.remove('on');});
  })();
