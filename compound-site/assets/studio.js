/* Compound studio: Josh's side of the client review portal. Sign in by email link, then create projects, add deliverables and cuts, copy the client link, and resolve or reply to notes. The database only lets the studio email read or write here. */
(function(){
  var SB='https://pqsgymxddtrmzpcawzxi.supabase.co',KEY='sb_publishable_wBq1dszXPJ2CZzqkQIRXTA_hXE3b3zI';
  var FILES='https://lockedindept.com/api/compound-files';
  var root=document.getElementById('st'),who=document.getElementById('st-who'),busy=false;
  if(!window.supabase){root.textContent='The studio could not load. Refresh the page.';return;}
  var sb=window.supabase.createClient(SB,KEY),projects=[],booted=false;
  var STATUS={editing:'In the edit',review:'With the client',changes:'Changes requested',approved:'Approved'};

  function el(tag,props){var n=document.createElement(tag),i,k;
    if(props)for(k in props){if(k==='text')n.textContent=props[k];else if(k==='on')for(i in props.on)n.addEventListener(i,props.on[i]);else if(props[k]!=null&&props[k]!==false)n.setAttribute(k,props[k]===true?'':props[k]);}
    for(i=2;i<arguments.length;i++){var c=arguments[i];if(c==null||c===false)continue;n.appendChild(typeof c==='string'?document.createTextNode(c):c);}
    return n;}
  function clear(n){while(n.firstChild)n.removeChild(n.firstChild);return n;}
  function tc(s){s=Math.max(0,Math.floor(s||0));var m=Math.floor(s/60),r=s%60;return (m<10?'0':'')+m+':'+(r<10?'0':'')+r;}
  function day(iso){return new Date(iso).toLocaleDateString('en-GB',{day:'numeric',month:'short'});}
  function stClass(s){return s==='approved'?'rv-ok':s==='changes'?'rv-warn':s==='editing'?'dim':'';}
  function field(label,input){return el('label',null,el('span',{class:'label dim',text:label}),input);}
  function fail(e){alert((e&&e.message)||'That did not save. Try again.');}
  function check(r){if(r.error)throw r.error;return r.data;}
  function link(p){return location.origin+'/review/?p='+p.token;}

  /* Uploads. The file goes from this browser straight to storage in 16 MB parts, three at a time; a part that drops is retried. */
  function api(body){return sb.auth.getSession().then(function(r){var t=r.data&&r.data.session&&r.data.session.access_token;
    return fetch(FILES,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+(t||'')},body:JSON.stringify(body)});})
    .then(function(r){return r.json().catch(function(){return {};}).then(function(j){if(!r.ok)throw new Error(j.error||'Storage did not respond.');return j;});});}
  function putPart(url,blob,onp,tries){return new Promise(function(res,rej){var x=new XMLHttpRequest();x.open('PUT',url);
    x.upload.onprogress=function(e){onp(e.loaded);};x.onload=function(){if(x.status>=200&&x.status<300)res();else again();};x.onerror=again;x.send(blob);
    function again(){onp(0);if(tries>0)setTimeout(function(){putPart(url,blob,onp,tries-1).then(res,rej);},1500*(6-tries));else rej(new Error('The upload dropped. Check your connection and send it again.'));}});}
  function upload(file,onp){var info=null;
    return api({action:'start',name:file.name,size:file.size,type:file.type}).then(function(j){info=j;var done=0,live={},next=0;
      function report(){var n=done,k;for(k in live)n+=live[k];onp(Math.min(1,n/file.size));}
      function worker(){if(next>=j.urls.length)return Promise.resolve();var i=next++,blob=file.slice(i*j.partSize,Math.min(file.size,(i+1)*j.partSize));
        return putPart(j.urls[i],blob,function(n){live[i]=n;report();},5).then(function(){delete live[i];done+=blob.size;report();return worker();});}
      return Promise.all([worker(),worker(),worker()]);
    }).then(function(){return api({action:'complete',key:info.key,uploadId:info.uploadId,size:file.size});})
      .then(function(){return info.key;},function(e){if(info)api({action:'abort',key:info.key,uploadId:info.uploadId}).catch(function(){});throw e;});}
  function size(n){return n>=1073741824?(n/1073741824).toFixed(2)+' GB':Math.max(1,Math.round(n/1048576))+' MB';}
  function keysOf(ds){var k=[];ds.forEach(function(d){d.cp_versions.forEach(function(v){if(v.file_key)k.push(v.file_key);});});return k;}
  function wipe(keys){if(keys.length)api({action:'delete',keys:keys}).catch(function(){});}
  addEventListener('beforeunload',function(e){if(busy){e.preventDefault();e.returnValue='';}});

  /* sign in */
  function showLogin(note){clear(root);who.textContent='Studio';booted=false;
    var email=el('input',{id:'st-email',type:'email',autocomplete:'email',required:true}),msg=el('p',{class:'rv-msg',role:'status',hidden:!note,text:note||''}),
      code=el('input',{id:'st-code',inputmode:'numeric',autocomplete:'one-time-code',maxlength:'10'}),sent='',
      send=el('button',{class:'pill',type:'submit',text:'Email me a code'}),
      step2=el('div',{hidden:true,style:'display:none;flex-direction:column;gap:28px'},el('label',{for:'st-code'},el('span',{class:'label dim',text:'Code from the email'}),code),
        el('button',{class:'pill',type:'button',text:'Sign in',on:{click:verify}}));
    function say(t){msg.hidden=false;msg.textContent=t;}
    function verify(){var cd=code.value.replace(/\D/g,'');if(cd.length<6){say('Type the code from the email.');code.focus();return;}
      say('Checking.');sb.auth.verifyOtp({email:sent,token:cd,type:'email'}).then(function(r){
        if(r.error||!r.data||!r.data.session){say('That code did not work. Check it, or send a new one.');return;}
        boot();}).catch(function(){say('Could not check the code. Check your connection and try again.');});}
    code.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();verify();}});
    root.appendChild(el('p',{class:'label dim',style:'margin-bottom:24px',text:'Studio'}));
    root.appendChild(el('h1',{class:'xl',text:'Sign in'}));
    root.appendChild(el('form',{class:'form',style:'margin-top:clamp(32px,5vw,64px)',novalidate:true,on:{submit:function(e){e.preventDefault();
      var v=email.value.trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){say('Enter your email.');return;}
      say('Sending.');send.disabled=true;
      sb.auth.signInWithOtp({email:v,options:{shouldCreateUser:false}}).then(function(r){send.disabled=false;
        if(r.error){say('That did not send: '+r.error.message);return;}
        sent=v;step2.hidden=false;step2.style.display='flex';send.textContent='Send a new code';send.className='pill ghost';say('Code sent to '+v+'. It can take a minute to arrive.');code.focus();});}}},
      el('label',{for:'st-email'},el('span',{class:'label dim',text:'Email'}),email),send,step2,msg));}

  function boot(){sb.auth.getSession().then(function(r){var s=r.data&&r.data.session;
    if(!s)return showLogin();
    return sb.rpc('cp_is_admin').then(function(a){
      if(a.error||a.data!==true){clear(root);root.appendChild(el('h1',{class:'l',text:'No studio access.'}));
        root.appendChild(el('p',{class:'lede soft',style:'margin:28px 0',text:s.user.email+' is signed in but is not the studio account.'}));
        root.appendChild(el('button',{class:'st-btn',type:'button',text:'Sign out',on:{click:function(){sb.auth.signOut().then(function(){showLogin();});}}}));return;}
      who.textContent='Studio';booted=true;return reload();});}).catch(function(){showLogin('Could not reach the studio. Check your connection.');});}
  sb.auth.onAuthStateChange(function(ev){if(ev==='SIGNED_IN'&&!booted)boot();if(ev==='SIGNED_OUT'){booted=false;}});

  function reload(){return sb.from('cp_projects').select('*, cp_deliverables(*, cp_versions(*, cp_notes(*)))').order('created_at',{ascending:false}).then(function(r){
    projects=check(r);projects.forEach(function(p){
      p.cp_deliverables.sort(function(a,b){return a.sort-b.sort||(a.created_at<b.created_at?-1:1);});
      p.cp_deliverables.forEach(function(d){d.cp_versions.sort(function(a,b){return a.n-b.n;});
        d.cp_versions.forEach(function(v){v.cp_notes.sort(function(a,b){return (a.t==null?1e9:+a.t)-(b.t==null?1e9:+b.t)||(a.created_at<b.created_at?-1:1);});});});});
    route();}).catch(fail);}
  function route(){if(!booted)return;var m=/^#\/p\/([0-9a-f-]{36})/.exec(location.hash),p=m&&projects.filter(function(x){return x.id===m[1];})[0];
    if(p)showProject(p);else showList();}
  addEventListener('hashchange',route);

  /* all projects */
  function showList(){clear(root);
    root.appendChild(el('header',{class:'rv-head'},el('div',null,el('p',{class:'label dim',text:'Studio'}),el('h1',{class:'xl',text:'Client reviews'})),
      el('button',{class:'st-btn',type:'button',text:'Sign out',on:{click:function(){sb.auth.signOut().then(function(){showLogin();});}}})));
    var client=el('input',{maxlength:'120',required:true}),title=el('input',{maxlength:'160',required:true}),rounds=el('input',{type:'number',min:'1',max:'20',value:'3',inputmode:'numeric'});
    root.appendChild(el('form',{class:'st-form',on:{submit:function(e){e.preventDefault();if(!client.value.trim()||!title.value.trim())return;
      sb.from('cp_projects').insert({client:client.value.trim(),title:title.value.trim(),rounds:Math.min(20,Math.max(1,parseInt(rounds.value,10)||3))}).select().single().then(function(r){var p=check(r);location.hash='#/p/'+p.id;return reload();}).catch(fail);}}},
      field('Client',client),field('Project',title),field('Revision rounds included',rounds),el('button',{class:'pill',type:'submit',text:'New project'})));
    if(!projects.length){root.appendChild(el('p',{class:'lede soft',style:'margin-top:40px',text:'No projects yet. Add the first one above.'}));return;}
    var ul=el('ul',{class:'rv-list',style:'margin-top:clamp(32px,5vw,64px)'});
    projects.forEach(function(p){var wait=p.cp_deliverables.filter(function(d){return d.status==='changes';}).length,appr=p.cp_deliverables.filter(function(d){return d.status==='approved';}).length;
      ul.appendChild(el('li',null,el('a',{href:'#/p/'+p.id,class:wait?'wait':null},el('span',{class:'m',text:p.title}),el('span',{class:'label dim',text:p.client+'  /  '+p.cp_deliverables.length+' deliverable'+(p.cp_deliverables.length===1?'':'s')}),
        el('span',{class:'label '+(wait?'rv-warn':''),text:wait?wait+' with changes requested':appr&&appr===p.cp_deliverables.length?'All approved':'Open'}))));});
    root.appendChild(ul);}

  /* one project */
  function showProject(p){clear(root);
    root.appendChild(el('a',{class:'label rv-back',href:'#/',text:'← All projects'}));
    var copied=el('button',{class:'pill',type:'button',text:'Copy client link',on:{click:function(){var t=this;
      (navigator.clipboard?navigator.clipboard.writeText(link(p)):Promise.reject()).then(function(){t.textContent='Copied';setTimeout(function(){t.textContent='Copy client link';},1800);}).catch(function(){prompt('Copy this link',link(p));});}}});
    root.appendChild(el('header',{class:'rv-head'},el('div',null,el('p',{class:'label dim',text:p.client+'  /  '+p.rounds+' rounds included'}),el('h1',{class:'l',text:p.title})),
      el('div',{class:'rv-acts',style:'align-items:center'},copied,el('a',{class:'st-btn',style:'display:inline-flex;align-items:center',href:link(p),target:'_blank',rel:'noopener',text:'Open client view'}))));
    var stack=el('div',{class:'st-stack'});root.appendChild(stack);
    p.cp_deliverables.forEach(function(d){stack.appendChild(deliverable(p,d));});
    var title=el('input',{maxlength:'160',required:true,placeholder:'Hero film'}),spec=el('input',{maxlength:'80',placeholder:'16:9 / 1:00'});
    stack.appendChild(el('form',{class:'st-form',on:{submit:function(e){e.preventDefault();if(!title.value.trim())return;
      sb.from('cp_deliverables').insert({project_id:p.id,title:title.value.trim(),spec:spec.value.trim()||null,sort:p.cp_deliverables.length}).then(function(r){check(r);return reload();}).catch(fail);}}},
      field('Deliverable',title),field('Format',spec),el('button',{class:'pill',type:'submit',text:'Add deliverable'})));
    root.appendChild(el('p',{style:'margin-top:clamp(40px,6vw,72px)'},el('button',{class:'st-btn dim',type:'button',text:'Delete this project',on:{click:function(){
      if(!confirm('Delete "'+p.title+'" with every cut and note? The client link stops working. This cannot be undone.'))return;
      var keys=keysOf(p.cp_deliverables);sb.from('cp_projects').delete().eq('id',p.id).then(function(r){check(r);wipe(keys);location.hash='#/';return reload();}).catch(fail);}}})));}

  function deliverable(p,d){var last=d.cp_versions[d.cp_versions.length-1],box=el('section',{class:'st-del'});
    var sel=el('select',{'aria-label':'Status',style:'font:inherit;font-size:.9rem;color:var(--paper);background:transparent;border:1px solid var(--dim);border-radius:999px;padding:10px 14px;min-height:44px'});
    Object.keys(STATUS).forEach(function(k){var o=el('option',{value:k,text:STATUS[k],style:'color:#000'});if(k===d.status)o.selected=true;sel.appendChild(o);});
    sel.addEventListener('change',function(){sb.from('cp_deliverables').update({status:sel.value}).eq('id',d.id).then(function(r){check(r);return reload();}).catch(fail);});
    box.appendChild(el('div',{class:'st-row'},el('div',null,el('h2',{class:'m',text:d.title}),el('p',{class:'label dim',style:'margin-top:8px',text:[d.spec,last?'V'+last.n+' sent '+day(last.created_at):'No cut uploaded',last&&last.file_name?last.file_name+(last.file_size?' ('+size(+last.file_size)+')':''):null,last?'Round '+last.n+' of '+p.rounds:null].filter(Boolean).join('  /  ')})),
      el('div',{class:'st-row'},el('span',{class:'label '+stClass(d.status),text:STATUS[d.status]}),sel)));
    if(last&&last.n>=p.rounds&&d.status!=='approved')box.appendChild(el('p',{class:'label rv-warn',text:'This is the last included round.'}));

    if(last){var notes=el('div',{class:'rv-notes'});
      if(!last.cp_notes.length)notes.appendChild(el('p',{class:'dim',style:'padding:18px 0',text:'No notes on V'+last.n+' yet.'}));
      last.cp_notes.forEach(function(n){
        notes.appendChild(el('div',{class:'rv-note'+(n.done?' done':'')},el('div',{class:'top'},
          n.t!=null?el('span',{class:'rv-tc',style:'display:inline-flex;align-items:center',text:tc(+n.t)}):null,
          el('span',{class:'label dim who',text:n.from_studio?'Compound':n.author}),
          el('button',{class:'st-btn '+(n.done?'rv-ok':''),type:'button',text:n.done?'Resolved':'Resolve',on:{click:function(){sb.from('cp_notes').update({done:!n.done}).eq('id',n.id).then(function(r){check(r);return reload();}).catch(fail);}}}),
          el('button',{class:'st-btn dim',type:'button',text:'Delete','aria-label':'Delete note',on:{click:function(){if(!confirm('Delete this note?'))return;sb.from('cp_notes').delete().eq('id',n.id).then(function(r){check(r);return reload();}).catch(fail);}}})),
          el('p',{text:n.body})));});
      box.appendChild(notes);
      var reply=el('input',{maxlength:'2000',placeholder:'Shown to the client on V'+last.n});
      box.appendChild(el('form',{class:'st-form',style:'border:0;padding:0',on:{submit:function(e){e.preventDefault();if(!reply.value.trim())return;
        sb.from('cp_notes').insert({version_id:last.id,t:null,author:'Compound',from_studio:true,body:reply.value.trim()}).then(function(r){check(r);return reload();}).catch(fail);}}},
        field('Reply to the client',reply),el('button',{class:'pill ghost',type:'submit',text:'Post reply'})));}

    var nextN=(last?last.n:0)+1,file=el('input',{type:'file',accept:'video/mp4,video/quicktime,video/webm,.mp4,.mov,.m4v,.webm,.zip,.pdf',style:'border:0;padding:8px 0;font-size:.95rem'}),
      url=el('input',{type:'url',placeholder:'Vimeo or Drive link'}),dl=el('input',{type:'url',placeholder:'Only with a link'}),
      go=el('button',{class:'pill',type:'submit',text:'Send V'+nextN}),prog=el('p',{class:'label',role:'status',hidden:true,style:'flex-basis:100%'});
    function saved(row){row.deliverable_id=d.id;row.n=nextN;return sb.from('cp_versions').insert(row).then(function(r){check(r);return sb.from('cp_deliverables').update({status:'review'}).eq('id',d.id);}).then(function(r){check(r);return reload();});}
    box.appendChild(el('form',{class:'st-form',on:{submit:function(e){e.preventDefault();if(busy)return;var f=file.files&&file.files[0],u=url.value.trim(),x=dl.value.trim();
      if(!f&&!u){alert('Choose a file or paste a link.');return;}
      if(!f&&(!/^https:\/\//i.test(u)||(x&&!/^https:\/\//i.test(x)))){alert('Links need to start with https://');return;}
      if(!f){saved({url:u,download_url:x||null}).catch(fail);return;}
      busy=true;go.disabled=true;prog.hidden=false;prog.textContent='Starting the upload.';
      upload(f,function(p){prog.textContent='Uploading '+f.name+': '+Math.floor(p*100)+'% of '+size(f.size)+'. Keep this tab open.';})
        .then(function(key){prog.textContent='Saving.';return saved({file_key:key,file_name:f.name.slice(0,200),file_size:f.size});})
        .catch(function(err){prog.textContent=(err&&err.message)||'That did not upload.';prog.className='label rv-warn';go.disabled=false;})
        .then(function(){busy=false;});}}},
      field((last?'Next cut':'First cut')+': upload the file',file),field('Or paste a link',url),field('Download link',dl),go,prog,
      el('p',{class:'label dim',style:'flex-basis:100%',text:'Export as MP4 (H.264) so it plays on every device. The client watches and downloads this same file. Up to 20 GB.'})));
    box.appendChild(el('p',null,el('button',{class:'st-btn dim',type:'button',text:'Remove deliverable',on:{click:function(){if(!confirm('Remove "'+d.title+'" with its cuts and notes?'))return;
      var keys=keysOf([d]);sb.from('cp_deliverables').delete().eq('id',d.id).then(function(r){check(r);wipe(keys);return reload();}).catch(fail);}}})));
    return box;}

  boot();
})();
