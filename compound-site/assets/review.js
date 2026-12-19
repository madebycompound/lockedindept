/* Compound client review. A client opens a private link (/review/?p=token), watches each cut, leaves notes pinned to the timecode, then approves or sends changes. No login: the token is the key, and every read and write goes through three database functions that check it. */
(function(){
  var SB='https://pqsgymxddtrmzpcawzxi.supabase.co',KEY='sb_publishable_wBq1dszXPJ2CZzqkQIRXTA_hXE3b3zI';
  var NOTIFY='https://lockedindept.com/api/compound-review-notify',FILES='https://lockedindept.com/api/compound-files';
  var root=document.getElementById('rv'),token=new URLSearchParams(location.search).get('p')||'';
  var data=null,D=null,V=null,player=null,now=0,dur=0,active=null,armed=false,ui={};
  var STATUS={editing:'In the edit',review:'Ready for your review',changes:'Changes sent',approved:'Approved'};

  function el(tag,props){var n=document.createElement(tag),i,k;
    if(props)for(k in props){if(k==='text')n.textContent=props[k];else if(k==='on')for(i in props.on)n.addEventListener(i,props.on[i]);else if(props[k]!=null&&props[k]!==false)n.setAttribute(k,props[k]===true?'':props[k]);}
    for(i=2;i<arguments.length;i++){var c=arguments[i];if(c==null||c===false)continue;n.appendChild(typeof c==='string'?document.createTextNode(c):c);}
    return n;}
  function clear(n){while(n.firstChild)n.removeChild(n.firstChild);return n;}
  function tc(s){s=Math.max(0,Math.floor(s||0));var m=Math.floor(s/60),r=s%60;return (m<10?'0':'')+m+':'+(r<10?'0':'')+r;}
  function day(iso){try{return new Date(iso).toLocaleDateString('en-GB',{day:'numeric',month:'short'});}catch(e){return '';}}
  function rpc(fn,args){return fetch(SB+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:KEY,authorization:'Bearer '+KEY,'content-type':'application/json'},body:JSON.stringify(args)})
    .then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j&&j.message||'That did not go through.');return j;});});}
  function vimeo(u){var m=/vimeo\.com\/(?:video\/)?(\d+)(?:\/([a-z0-9]+))?/i.exec(u||'');if(!m)return null;var h=m[2]||(/[?&]h=([a-z0-9]+)/i.exec(u)||[])[1];
    return 'https://player.vimeo.com/video/'+m[1]+'?'+(h?'h='+h+'&':'')+'dnt=1&title=0&byline=0&portrait=0';}
  function latest(d){return d.versions.length?d.versions[d.versions.length-1]:null;}
  function stClass(s){return s==='approved'?'rv-ok':s==='changes'?'rv-warn':s==='editing'?'dim':'';}

  function dead(msg){clear(root);root.appendChild(el('p',{class:'label dim',style:'margin-bottom:24px',text:'Client review'}));
    root.appendChild(el('h1',{class:'l',text:'This link is not active.'}));
    root.appendChild(el('p',{class:'lede soft',style:'margin-top:28px',text:msg||'It may have expired or been copied without its last few characters. Email info@madebycompound.com and Josh will send a fresh one.'}));}

  function load(){if(token.length<32)return dead();
    rpc('cp_portal',{p_token:token}).then(function(j){if(!j)return dead();data=j;document.title=j.title+' | Compound™';route();})
      .catch(function(){dead('The project could not be loaded. Check your connection and refresh, or email info@madebycompound.com.');});}

  function route(){var m=/^#\/d\/([0-9a-f-]{36})/.exec(location.hash),d=null;
    if(m)d=data.deliverables.filter(function(x){return x.id===m[1];})[0];
    if(!d&&data.deliverables.length===1&&data.deliverables[0].versions.length)d=data.deliverables[0];
    if(player){try{player.destroy();}catch(e){}player=null;}
    if(d&&d.versions.length)showDeliverable(d);else showHome();
    window.scrollTo(0,0);}
  addEventListener('hashchange',function(){if(data)route();});

  /* Project home: every deliverable and where it stands. */
  function showHome(){clear(root);D=V=null;
    var waiting=data.deliverables.filter(function(d){return d.status==='review';}).length;
    root.appendChild(el('header',{class:'rv-head'},
      el('div',null,el('p',{class:'label dim',text:data.client}),el('h1',{class:'xl',text:data.title})),
      el('p',{class:'label',text:waiting?waiting+(waiting===1?' item':' items')+' waiting on you':'Nothing waiting on you'})));
    if(!data.deliverables.length){root.appendChild(el('p',{class:'lede soft',text:'Nothing has been uploaded yet. You will get an email from Josh when the first cut is ready.'}));return;}
    var ul=el('ul',{class:'rv-list'});
    data.deliverables.forEach(function(d){var v=latest(d),open=v?v.notes.filter(function(n){return !n.done;}).length:0;
      var left=el('span',{class:'m',text:d.title}),
        mid=el('span',{class:'label dim',text:[d.spec,v?'V'+v.n+' / '+day(v.created_at):null,v&&open?open+' open '+(open===1?'note':'notes'):null].filter(Boolean).join('  /  ')}),
        right=el('span',{class:'label '+stClass(d.status),text:STATUS[d.status]});
      ul.appendChild(el('li',null,v?el('a',{href:'#/d/'+d.id,class:d.status==='review'?'wait':null},left,mid,right):el('div',{class:'row-s'},left,mid,right)));});
    root.appendChild(ul);
    root.appendChild(el('p',{class:'label dim',style:'margin-top:clamp(40px,6vw,72px)',text:'Private link. Questions: info@madebycompound.com'}));}

  /* One deliverable: the film, its timeline, and the notes. */
  function showDeliverable(d){clear(root);D=d;V=latest(d);active=null;armed=false;ui={};
    var multi=data.deliverables.length>1;
    if(multi)root.appendChild(el('a',{class:'label rv-back',href:'#/',text:'← All deliverables'}));
    ui.vers=el('div',{class:'rv-vers',role:'group','aria-label':'Version'});
    root.appendChild(el('header',{class:'rv-head'},
      el('div',null,el('p',{class:'label dim',text:[data.client,data.title,d.spec].filter(Boolean).join('  /  ')}),el('h1',{class:'l',text:d.title})),ui.vers));
    ui.player=el('div',{class:'rv-player'});ui.tl=el('div',{class:'rv-tl'});ui.tlx=el('div',{class:'rv-tlx'});
    ui.panel=el('aside',{class:'rv-panel','aria-label':'Feedback'});
    root.appendChild(el('div',{class:'rv-grid'},el('div',null,ui.player,ui.tl,ui.tlx),ui.panel));
    ui.tl.addEventListener('click',function(e){if(e.target.tagName==='BUTTON'||!player||!dur)return;var r=ui.tl.getBoundingClientRect();seek(Math.min(1,Math.max(0,(e.clientX-r.left)/r.width))*dur);});
    pick(V);}

  /* An uploaded film plays in the browser's own player; this gives it the same controls the Vimeo player has. */
  function filePlayer(vid){var cb={};
    function meta(){return new Promise(function(res){if(vid.readyState>=1)res();else vid.addEventListener('loadedmetadata',function(){res();},{once:true});});}
    vid.addEventListener('timeupdate',function(){if(cb.timeupdate)cb.timeupdate({seconds:vid.currentTime,duration:vid.duration||0});});
    return {getDuration:function(){return meta().then(function(){return vid.duration||0;});},getVideoWidth:function(){return meta().then(function(){return vid.videoWidth;});},getVideoHeight:function(){return meta().then(function(){return vid.videoHeight;});},
      on:function(e,f){cb[e]=f;},setCurrentTime:function(s){vid.currentTime=s;return Promise.resolve(s);},pause:function(){vid.pause();return Promise.resolve();},
      destroy:function(){try{vid.pause();vid.removeAttribute('src');vid.load();}catch(e){}return Promise.resolve();}};}
  function wire(){
    player.getDuration().then(function(s){dur=s||0;drawTimeline();}).catch(function(){});
    Promise.all([player.getVideoWidth(),player.getVideoHeight()]).then(function(a){if(a[0]&&a[1]){ui.player.style.aspectRatio=a[0]+' / '+a[1];ui.player.style.maxWidth=a[1]>a[0]?'min(100%,calc(78svh * '+a[0]+' / '+a[1]+'))':'';}}).catch(function(){});
    player.on('timeupdate',function(t){now=t.seconds||0;if(t.duration)dur=t.duration;tick();});}
  function filesBox(href,label){return el('div',{style:'padding:24px;display:flex;flex-direction:column;gap:20px;align-items:center'},
    el('p',{class:'label dim',text:'These files open in a new tab'}),el('a',{class:'pill',href:href,target:'_blank',rel:'noopener',text:label}));}

  function pick(v){V=v;now=0;dur=0;active=null;armed=false;
    clear(ui.vers);D.versions.forEach(function(x){ui.vers.appendChild(el('button',{type:'button',class:'rv-chip','aria-pressed':x.id===v.id?'true':'false',text:'V'+x.n,on:{click:function(){if(x.id!==V.id)pick(x);}}}));});
    if(player){try{player.destroy();}catch(e){}player=null;}
    clear(ui.player);ui.player.style.aspectRatio='';ui.player.style.maxWidth='';
    var src=v.file_key?null:vimeo(v.url);
    if(v.file_key){ui.player.appendChild(el('p',{class:'label dim',text:'Loading the film.'}));
      fetch(FILES,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'get',token:token,version:v.id})})
        .then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j&&j.error||'');return j;});}).then(function(j){
          if(V!==v)return;v._dl=j.download;clear(ui.player);
          if(/\.(mp4|m4v|mov|webm)$/i.test(v.file_name||v.file_key)){var vid=el('video',{src:j.play,controls:true,playsinline:true,preload:'metadata','aria-label':D.title+' V'+v.n});ui.player.appendChild(vid);player=filePlayer(vid);wire();}
          else ui.player.appendChild(filesBox(j.download,'Download the files'));
          drawTimeline();drawPanel();
        }).catch(function(){if(V!==v)return;clear(ui.player);ui.player.appendChild(el('p',{class:'label dim',style:'padding:24px',text:'The film could not be loaded. Refresh the page, or email info@madebycompound.com.'}));});
    }else if(src&&window.Vimeo){var f=el('iframe',{src:src,allow:'autoplay; fullscreen; picture-in-picture',allowfullscreen:true,title:D.title+' V'+v.n});ui.player.appendChild(f);
      player=new Vimeo.Player(f);wire();
    }else ui.player.appendChild(filesBox(v.url,'Open the files'));
    drawTimeline();drawPanel();}

  function seek(s){if(!player)return;player.setCurrentTime(s).catch(function(){});now=s;tick();}
  function tick(){if(ui.fill&&dur)ui.fill.style.width=(now/dur*100)+'%';if(ui.clock)ui.clock.textContent=tc(now)+' / '+tc(dur);if(ui.addBtn&&!ui.addBtn.disabled)ui.addBtn.textContent='Add note at '+tc(now);}

  function drawTimeline(){clear(ui.tl);clear(ui.tlx);if(!player){ui.tl.style.display='none';return;}ui.tl.style.display='';
    ui.fill=el('i');ui.tl.appendChild(ui.fill);
    if(dur)V.notes.forEach(function(n){if(n.t==null)return;
      ui.tl.appendChild(el('button',{type:'button',class:(n.done?'done ':'')+(n.from_studio?'studio':''),style:'left:'+Math.min(100,n.t/dur*100)+'%','aria-label':'Jump to note at '+tc(n.t),on:{click:function(){jump(n);}}}));});
    ui.clock=el('span',{text:tc(now)+' / '+tc(dur)});
    ui.tlx.appendChild(ui.clock);ui.tlx.appendChild(el('span',{text:V.notes.some(function(n){return n.t!=null;})?'Tap a marker to jump to that note':''}));tick();}

  function jump(n){active=n.id;if(n.t!=null)seek(n.t);drawNotes();}

  function drawPanel(){var p=clear(ui.panel),last=latest(D),isLast=V.id===last.id,open=isLast&&(D.status==='review'||D.status==='changes');
    var title=STATUS[D.status],help='';
    if(!isLast){title='Replaced by V'+last.n;help='An earlier cut, kept so you can compare. Notes on it are closed.';}
    else if(D.status==='review')help='Watch the cut, pause where something needs to change and add a note. Then approve it or send your changes.';
    else if(D.status==='changes')help='Compound has your notes. You will get an email when the next cut is ready. You can still add notes until then.';
    else if(D.status==='approved')help='Signed off. Thank you.';
    else help='This cut is being worked on.';
    p.appendChild(el('div',null,
      el('p',{class:'label dim',text:'Revision round '+V.n+' of '+data.rounds}),
      el('p',{class:'rv-status '+(isLast?stClass(D.status):'dim'),text:title}),
      el('p',{class:'soft',text:help})));
    ui.msg=el('p',{class:'rv-msg',role:'status',hidden:true});
    if(open){
      ui.approve=el('button',{type:'button',class:'pill',text:'Approve this cut',on:{click:approve}});
      ui.send=el('button',{type:'button',class:'pill ghost',text:D.status==='changes'?'Changes sent':'Send changes',disabled:D.status==='changes',on:{click:sendChanges}});
      p.appendChild(el('div',{class:'rv-acts'},ui.approve,ui.send));
    }
    p.appendChild(ui.msg);
    if(V._dl||V.download_url)p.appendChild(el('p',null,el('a',{class:'link',href:V._dl||V.download_url,target:'_blank',rel:'noopener',text:D.status==='approved'&&isLast?'Download the final files':'Download this cut'})));
    ui.count=el('span',{class:'label dim'});
    p.appendChild(el('div',null,el('div',{class:'st-row',style:'margin-bottom:14px'},el('h2',{class:'label',text:'Notes'}),ui.count),ui.notes=el('div',{class:'rv-notes'})));
    drawNotes();
    if(open){var name='';try{name=localStorage.getItem('cp_name')||'';}catch(e){}
      ui.name=el('input',{id:'rv-name',name:'name',autocomplete:'name',maxlength:'80',value:name});
      ui.body=el('textarea',{id:'rv-body',name:'note',maxlength:'2000',placeholder:player?'Pause the film where the change is, then type here':'Type your note'});
      ui.addBtn=el('button',{type:'submit',class:'pill',text:player?'Add note at '+tc(now):'Add note'});
      ui.body.addEventListener('focus',function(){if(player)player.pause().catch(function(){});});
      p.appendChild(el('form',{class:'rv-add',on:{submit:addNote}},
        el('label',{for:'rv-name'},el('span',{class:'label dim',text:'Your name'}),ui.name),
        el('label',{for:'rv-body'},el('span',{class:'label dim',text:'Your note'}),ui.body),ui.addBtn));}
  }

  function drawNotes(){var box=clear(ui.notes),open=V.notes.filter(function(n){return !n.done;}).length;
    ui.count.textContent=V.notes.length?open+' open / '+V.notes.length+' total':'';
    if(!V.notes.length){box.appendChild(el('p',{class:'dim',style:'padding:18px 0',text:'No notes on this cut yet.'}));return;}
    V.notes.forEach(function(n){
      box.appendChild(el('div',{class:'rv-note'+(n.done?' done':'')+(active===n.id?' on':'')},
        el('div',{class:'top'},
          n.t!=null?el('button',{type:'button',class:'rv-tc',disabled:!player,'aria-label':'Jump to '+tc(n.t),text:tc(n.t),on:{click:function(){jump(n);}}}):null,
          el('span',{class:'label dim who',text:n.from_studio?'Compound':n.author}),
          n.done?el('span',{class:'label rv-ok',text:'Resolved'}):null),
        el('p',{text:n.body})));});}

  function say(t,cls){ui.msg.hidden=!t;ui.msg.textContent=t||'';ui.msg.className='rv-msg'+(cls?' '+cls:'');}

  function addNote(e){e.preventDefault();var body=ui.body.value.trim(),name=ui.name.value.trim();
    if(!name){say('Add your name so Josh knows who the note is from.','rv-warn');ui.name.focus();return;}
    if(!body){say('Write the note first.','rv-warn');ui.body.focus();return;}
    try{localStorage.setItem('cp_name',name);}catch(x){}
    ui.addBtn.disabled=true;ui.addBtn.textContent='Adding.';
    rpc('cp_add_note',{p_token:token,p_version:V.id,p_t:player?now:null,p_author:name,p_body:body}).then(function(n){
      V.notes.push(n);V.notes.sort(function(a,b){return (a.t==null?1e9:a.t)-(b.t==null?1e9:b.t);});active=n.id;ui.body.value='';say('');
      drawNotes();drawTimeline();
    }).catch(function(err){say(err.message,'rv-warn');}).then(function(){ui.addBtn.disabled=false;tick();if(!player)ui.addBtn.textContent='Add note';});}

  function setStatus(s){return rpc('cp_set_status',{p_token:token,p_deliverable:D.id,p_status:s}).then(function(r){D.status=r;ping();drawPanel();});}
  function approve(){if(!armed){armed=true;ui.approve.textContent='Tap again to sign off V'+V.n;say('Approving signs this cut off as final. Tap again to confirm.');setTimeout(function(){if(armed&&ui.approve){armed=false;ui.approve.textContent='Approve this cut';}},6000);return;}
    armed=false;ui.approve.disabled=true;setStatus('approved').catch(function(err){ui.approve.disabled=false;ui.approve.textContent='Approve this cut';say(err.message,'rv-warn');});}
  function sendChanges(){var mine=V.notes.filter(function(n){return !n.done&&!n.from_studio;}).length;
    if(!mine){say('Add at least one note first, so Josh knows what to change.','rv-warn');if(ui.body)ui.body.focus();return;}
    ui.send.disabled=true;setStatus('changes').catch(function(err){ui.send.disabled=false;say(err.message,'rv-warn');});}
  /* Emails the studio. Best effort: the status is already saved, so a failed email never blocks the client. */
  function ping(){try{fetch(NOTIFY,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:token,deliverable:D.id})}).catch(function(){});}catch(e){}}

  load();
})();
