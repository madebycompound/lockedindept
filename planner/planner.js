/* The 90 Day Planner: eight questions, then the plan. Numbers, milestones, the 13 weeks and the habits are worked out here.
   Three written parts come from /api/planner when it answers, and fall back to the built-in wording when it doesn't. */
(function(){
var $=function(id){return document.getElementById(id)}, KEY='lid-plan-v1', LIVE=Date.now()<Date.UTC(2026,11,30,11,0);
var a={role:'',good:'',slow:'',cost:'',cur:'£',biz:{leads:5,price:5,yes:5,time:5},me:{energy:5,sleep:5,train:5,focus:5},hours:'',sentence:'',block:''}, lead=null, ai=null, name='', step=0;
try{var q=new URLSearchParams(location.search);if(q.get('g'))lead={g:q.get('g')};else if(q.get('k')&&q.get('t'))lead={id:q.get('k'),t:q.get('t')};
  if(lead)localStorage.setItem('lid-planner-lead',JSON.stringify(lead));
  var L=JSON.parse(localStorage.getItem('lid-planner-lead')||'null');if(!lead&&L&&L.id)lead=L;if(L&&L.name)name=L.name;}catch(e){}
var ROLES=['Filmmaker','Photographer','Designer','Editor','Agency owner','Something else'];
var BIZ=[['leads','Leads coming in','None','More than I can take'],['price','The price you charge','Too low','Exactly right'],['yes','How often people say yes','Rarely','Nearly always'],['time','Time left after client work','None','Plenty']];
var ME=[['energy','Energy','Flat','Full'],['sleep','Sleep','Broken','Solid'],['train','Training','Not at all','Consistent'],['focus','Focus','Scattered','Locked in']];
var HOURS=['2','5','10','15+'];
var BLOCKS=[['client','Client work took over'],['momentum','I lost momentum after a few weeks'],['alone','Nobody was checking'],['many','Too many goals at once'],['life','Life got in the way']];
var STEPS=[
 {k:'role',h:'What do you do?',s:'Pick the closest.',t:'chips',o:ROLES,ok:function(){return !!a.role}},
 {k:'money',h:'A good month and a slow month.',s:'Over the last 12 months, what did each bring in? Rough numbers are fine.',t:'money',ok:function(){return +a.good>0&&+a.slow>=0&&a.slow!==''}},
 {k:'cost',h:'What does a month of your life cost?',s:'Bills, tax, and the things that make it a life you want.',t:'cost',ok:function(){return +a.cost>0}},
 {k:'biz',h:'Score the business.',s:'Out of ten. Be honest, nobody else sees this.',t:'sliders',o:BIZ,g:'biz',ok:function(){return true}},
 {k:'me',h:'Now score the person running it.',s:'Out of ten, over the last month.',t:'sliders',o:ME,g:'me',ok:function(){return true}},
 {k:'hours',h:'Hours a week to grow it.',s:'On top of client work. What you can honestly keep up.',t:'chips',o:HOURS,suffix:' hours',ok:function(){return !!a.hours}},
 {k:'sentence',h:'When someone asks what you do, what do you say?',s:'Type the exact sentence you use.',t:'text',ok:function(){return a.sentence.trim().length>3}},
 {k:'block',h:'What knocked you off last time?',s:'The last time you set a plan and it slipped.',t:'chips',o:BLOCKS.map(function(b){return b[1]}),ok:function(){return !!a.block}}
];
var flow=$('pf'), body=$('pf-body'), bar=$('pf-bar'), cnt=$('pf-count'), back=$('pf-back'), next=$('pf-next'), nextLbl=next.querySelector('span');
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function money(n){return a.cur+Math.round(n).toLocaleString('en-GB')}
function rnd(n){return n<2000?Math.round(n/50)*50:Math.round(n/100)*100}
function render(){
  var total=STEPS.length+(lead?0:1), last=step>=STEPS.length, S=STEPS[step], h='';
  bar.style.transform='scaleX('+((step+1)/total)+')'; cnt.textContent=String(step+1).padStart(2,'0')+' / '+String(total).padStart(2,'0'); back.hidden=step===0;
  if(last){ h='<h2 class="q">Where should we send it?</h2><p class="qs">'+(LIVE?'Your plan opens now. You also get a seat at the free live workshop on Wednesday 30 December at 11am UK, where we work on it together.':'Your plan opens now. You also get the free Retainer Pricing Kit by email, one lesson a day for five days.')+'</p>'
    +'<div class="pf-form"><label class="lbl" for="pf-name">First name</label><input id="pf-name" autocomplete="given-name" value="'+esc(name)+'"><label class="lbl" for="pf-email">Email</label><input id="pf-email" type="email" autocomplete="email" inputmode="email"><label class="lbl" for="pf-handle">Instagram (optional)</label><input id="pf-handle" autocomplete="off" placeholder="@">'
    +'<div class="hp" aria-hidden="true"><label for="pf-co">Leave this field empty</label><input id="pf-co" tabindex="-1" autocomplete="off" data-1p-ignore data-lpignore="true" data-form-type="other"></div><p class="lbl err" id="pf-err" role="alert" hidden></p>'
    +'<p class="lbl fine">Then the occasional note from Josh. Unsubscribe in one click. <a href="/privacy">Privacy</a>.</p></div>'; nextLbl.textContent='Build my plan'; }
  else { h='<h2 class="q">'+S.h+'</h2><p class="qs">'+S.s+'</p>';
    if(S.t==='chips'){ var cur=S.k==='block'?(BLOCKS.filter(function(b){return b[0]===a.block})[0]||[])[1]:a[S.k];
      h+='<div class="chips" role="radiogroup">'+S.o.map(function(o){return '<button type="button" class="chip" role="radio" aria-checked="'+(cur===o)+'" data-v="'+esc(o)+'">'+esc(o)+(S.suffix||'')+'</button>'}).join('')+'</div>'; }
    if(S.t==='money') h+='<div class="pf-form two"><div><label class="lbl" for="pf-good">A good month</label><div class="cash"><select id="pf-cur" aria-label="Currency"><option>£</option><option>$</option><option>€</option></select><input id="pf-good" inputmode="numeric" pattern="[0-9]*" value="'+esc(a.good)+'" placeholder="6000"></div></div><div><label class="lbl" for="pf-slow">A slow month</label><div class="cash"><span>'+a.cur+'</span><input id="pf-slow" inputmode="numeric" pattern="[0-9]*" value="'+esc(a.slow)+'" placeholder="1500"></div></div></div>';
    if(S.t==='cost') h+='<div class="pf-form"><label class="lbl" for="pf-cost">Each month</label><div class="cash"><span>'+a.cur+'</span><input id="pf-cost" inputmode="numeric" pattern="[0-9]*" value="'+esc(a.cost)+'" placeholder="4000"></div></div>';
    if(S.t==='sliders') h+='<div class="sl">'+S.o.map(function(o){var v=a[S.g][o[0]];return '<div class="slr"><div class="slh"><label for="sl-'+o[0]+'">'+o[1]+'</label><output id="o-'+o[0]+'">'+v+'</output></div><input type="range" min="1" max="10" step="1" value="'+v+'" id="sl-'+o[0]+'" data-g="'+S.g+'" data-k="'+o[0]+'"><div class="sle lbl"><span>'+o[2]+'</span><span>'+o[3]+'</span></div></div>'}).join('')+'</div>';
    if(S.t==='text') h+='<div class="pf-form"><label class="lbl" for="pf-sent">Your sentence</label><textarea id="pf-sent" rows="3" maxlength="300" placeholder="I make videos for brands">'+esc(a.sentence)+'</textarea></div>';
    nextLbl.textContent=step===STEPS.length-1&&lead?'Build my plan':'Next'; }
  body.innerHTML=h; body.classList.remove('in'); void body.offsetWidth; body.classList.add('in'); wire(); check();
  var f=body.querySelector('input:not([type=range]):not([tabindex="-1"]),textarea'); if(f&&matchMedia('(min-width:861px)').matches) f.focus();
}
function check(){ next.disabled=step<STEPS.length?!STEPS[step].ok():false; }
function wire(){
  body.querySelectorAll('.chip').forEach(function(c){c.addEventListener('click',function(){var S=STEPS[step],v=c.getAttribute('data-v');
    if(S.k==='block')a.block=BLOCKS.filter(function(b){return b[1]===v})[0][0]; else a[S.k]=v;
    body.querySelectorAll('.chip').forEach(function(x){x.setAttribute('aria-checked',x===c)}); check(); setTimeout(go,220);});});
  body.querySelectorAll('input[type=range]').forEach(function(r){r.addEventListener('input',function(){a[r.dataset.g][r.dataset.k]=+r.value;$('o-'+r.dataset.k).textContent=r.value;});});
  var num=function(id,k){var el=$(id);if(el)el.addEventListener('input',function(){el.value=el.value.replace(/[^0-9]/g,'').slice(0,7);a[k]=el.value;check();});};
  num('pf-good','good');num('pf-slow','slow');num('pf-cost','cost');
  var c=$('pf-cur');if(c){c.value=a.cur;c.addEventListener('change',function(){a.cur=c.value;var sp=body.querySelector('.cash span');if(sp)sp.textContent=a.cur;});}
  var t=$('pf-sent');if(t)t.addEventListener('input',function(){a.sentence=t.value;check();});
}
function go(){ if(step<STEPS.length&&!STEPS[step].ok())return;
  if(step<STEPS.length-1||(step===STEPS.length-1&&!lead)){step++;render();return;}
  if(step===STEPS.length-1&&lead){build();return;}
  submit(); }
function submit(){ var n=$('pf-name'),e=$('pf-email'),err=$('pf-err'); name=n.value.trim();
  var ok=name&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e.value.trim()); n.setAttribute('aria-invalid',!name); e.setAttribute('aria-invalid',!ok&&!!name);
  if(!ok){err.textContent='Add your name and a valid email.';err.hidden=false;(name?e:n).focus();return;}
  err.hidden=true; next.disabled=true; nextLbl.textContent='Sending';
  var src=(new URLSearchParams(location.search).get('utm_source'))||document.referrer||'direct', d={name:name,email:e.value,handle:$('pf-handle').value,lid_trap:$('pf-co').value,source:('planner / '+src).slice(0,110)};
  if(LIVE)d.list='workshop';
  fetch('/api/kit',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)}).then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j}})})
  .then(function(x){ if(!x.ok) throw new Error(x.j&&x.j.error||''); lead=x.j.id?{id:x.j.id,t:x.j.t,name:name}:{name:name}; try{localStorage.setItem('lid-planner-lead',JSON.stringify(lead))}catch(e){} build(); })
  .catch(function(er){err.textContent=er.message||'Something went wrong. Try again, or DM LOCKED IN to @jdpearson.';err.hidden=false;next.disabled=false;nextLbl.textContent='Build my plan';});
}
/* ---- the plan ---- */
var CAP={leads:['Leads coming in','Not enough people are asking. The work is fine and the price may be fine, but too few conversations start, so every quiet month is a coin toss.'],
 price:['The price you charge','You are busy and underpaid. More leads would only make you more tired. The price is the cap, and it moves faster than anything else.'],
 yes:['How often people say yes','People ask, then go quiet. That is the offer and the way it is put, not the work.'],
 time:['Time left after client work','Delivery eats the week. There is no room left to grow the business, so nothing changes.'],
 energy:['Your energy','You are running on empty. No plan survives that, so the floor comes first and the money follows.'],
 sleep:['Your sleep','You are short on sleep, and everything else is being decided by a tired version of you. Fix that first.'],
 train:['Your training','You have stopped training, and it shows up as lower energy and worse decisions. Three sessions a week changes the rest.'],
 focus:['Your focus','You are busy all day and not moving the one thing that matters. One money move a week fixes that.']};
var POOL={price:[['Your price','Rewrite your prices around the result, not the day rate','New prices written'],['The next quote','Quote the new price to the next enquiry. No discount','Quotes at the new price'],['The next level up','Offer one current client the next level up','Upgrade offers made']],
 leads:[['Be findable','Put your one sentence everywhere people find you','Places updated'],['Be seen','Post three times showing how you think, not just the work','Posts out'],['Reach out','Contact ten businesses you would choose to work with','Conversations started']],
 yes:[['One clear offer','Turn what you sell into one clear offer with a price','Offer written'],['Send it','Send it to five people who fit','Offers sent'],['Follow up','Follow up twice on every open quote','Follow-ups sent']],
 time:[['Find the hours','List your week and mark what only you can do','Hours found'],['Hand it off','Hand off or cut one task for good','Hours saved'],['Template it','Template the thing you write most often','Hours saved']]};
var FLOOR=[['Feed the mind',['10 minutes of reading before you open a feed','20 minutes of reading before you open a feed','30 minutes of reading before you open a feed']],
 ['Calm the body',['5 slow minutes. Breath, or a walk without your phone','10 slow minutes. Breath, or a walk without your phone','15 slow minutes. Breath, or a walk without your phone']],
 ['Move the body',['Train 3 days a week','Train 5 days a week','Move every day, train 5']],
 ['Fuel the body',['Protein at two meals a day','Protein at every meal','Protein at every meal, mostly real food']]];
var FALL={client:'Client work will take over again. So the money move happens first thing Monday, before any client work. If the week falls apart, the minimum still counts: one money move and three training sessions.',
 momentum:'Weeks three to five are where plans die. When it dips, do the minimum week: one money move and three training sessions. Do not restart the plan. Resume it.',
 alone:'Tell one person your weekly number and send it to them every Friday. On a bad week the minimum still counts: one money move and three training sessions.',
 many:'One money goal for ninety days. Everything else waits until day 90. On a bad week the minimum still counts: one money move and three training sessions.',
 life:'Bad weeks will happen. The minimum week still counts: one money move and three training sessions. Miss a day if you have to. Never miss two.'};
function calc(){ var good=+a.good, slow=+a.slow, cost=+a.cost, avg=(good+slow)/2, P={avg:avg,cost:cost};
  if(cost<=avg){ P.target=rnd(Math.max(good,avg*1.25)); P.line='You already cover the life in an average month. The goal is to make a good month the normal one.'; P.short=0; }
  else if(cost<=avg*1.8){ P.target=rnd(cost); P.line='Your average month is '+money(cost-avg)+' short of the life you described. Ninety days closes that gap.'; P.short=cost-avg; }
  else { P.target=rnd(avg*1.8); P.line='The life you described costs '+money(cost)+' a month. Getting there from '+money(avg)+' in ninety days is not honest. '+money(P.target)+' is, and it puts you in reach for the next ninety.'; P.short=cost-avg; }
  P.d30=rnd(avg+(P.target-avg)*0.3); P.d60=rnd(avg+(P.target-avg)*0.65); P.extra=rnd((P.d30-avg)+(P.d60-avg)+(P.target-avg));
  var all=[['price',a.biz.price],['leads',a.biz.leads],['yes',a.biz.yes],['time',a.biz.time],['energy',a.me.energy],['sleep',a.me.sleep],['focus',a.me.focus],['train',a.me.train]];
  P.cap=all.slice().sort(function(x,y){return x[1]-y[1]})[0]; var b=all.slice(0,4).sort(function(x,y){return x[1]-y[1]}); P.b1=b[0][0]; P.b2=b[1][0];
  var meAvg=(a.me.energy+a.me.sleep+a.me.train+a.me.focus)/4; P.level=meAvg<5?0:meAvg<7.5?1:2;
  var W=[['Money you already have','Offer your best current client a better rate to commit for longer','Offers made'],['Past clients','Message every client from the last two years with one clear offer','Messages sent'],['People who asked','Follow up everyone who enquired and never booked','Follow-ups sent'],['Day 30 check','Ask three happy clients for one introduction each. Check you are at '+money(P.d30),'Introductions asked for']];
  W=W.concat(POOL[P.b1]); W.push(['Day 60 check','Double what worked and drop what did not. Check you are at '+money(P.d60),'Cash collected this month']);
  W=W.concat(POOL[P.b2]); W.push(['Referrals','Ask every client who has had a result to name one person','Referrals asked for']); W.push(['Day 90','Score everything again, bank the number and set the next ninety','Cash collected']);
  P.weeks=W; return P; }
function build(){ try{history.replaceState(null,'',location.pathname)}catch(e){}
  flow.classList.add('busy'); body.innerHTML='<div class="building"><p class="lbl">Building your plan</p><h2 class="q" id="bl">Reading your numbers.</h2></div>'; $('pf-foot').hidden=true; bar.style.transform='scaleX(1)';
  var msgs=['Finding what is capping you.','Working the goal back to this week.','Laying out thirteen weeks.'],i=0,tm=setInterval(function(){var el=$('bl');if(el&&msgs[i])el.textContent=msgs[i++];},900);
  var P=calc(), t0=Date.now(), doneOnce=false, finish=function(){ if(doneOnce)return; doneOnce=true; var wait=Math.max(0,2900-(Date.now()-t0)); setTimeout(function(){clearInterval(tm);save();show(P);},wait); };
  if(lead&&(lead.id||lead.g)){ var scores={};['leads','price','yes','time'].forEach(function(k){scores[k]=a.biz[k]});['energy','sleep','train','focus'].forEach(function(k){scores[k]=a.me[k]});
    var ctl=window.AbortController?new AbortController():null; setTimeout(function(){if(ctl)ctl.abort();finish();},9000);
    fetch('/api/planner',{method:'POST',headers:{'content-type':'application/json'},signal:ctl?ctl.signal:undefined,body:JSON.stringify({id:lead.id,t:lead.t,g:lead.g,a:{role:a.role,good:a.good,slow:a.slow,cost:a.cost,cur:a.cur,scores:scores,cap:CAP[P.cap[0]][0],hours:a.hours,sentence:a.sentence,block:(BLOCKS.filter(function(b){return b[0]===a.block})[0]||[])[1],goal:'Reach '+money(P.target)+' a month by day 90, from an average of '+money(P.avg)}})})
    .then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&j.ok)ai=j;finish();}).catch(finish);
  } else finish(); }
function save(){try{localStorage.setItem(KEY,JSON.stringify({a:a,ai:ai,name:name}))}catch(e){}}
function show(P){ flow.hidden=true; document.documentElement.classList.remove('pf-open'); $('landing').hidden=true; var el=$('plan'); el.hidden=false;
  var cap=CAP[P.cap[0]], lvl=P.level, sent=ai&&ai.sentences&&ai.sentences.length?ai.sentences:null, start=new Date(Date.UTC(2027,0,4)), now=new Date();
  if(now>start){start=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()));start.setUTCDate(start.getUTCDate()+((8-start.getUTCDay())%7||7));}
  var wk=function(i){var d=new Date(start);d.setUTCDate(d.getUTCDate()+i*7);return d.toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'})};
  var h='<section class="wrap pl-top"><p class="lbl mute">The 90 Day Planner / '+esc(a.role)+'</p><h1 class="big">'+(name?esc(name)+'’s':'Your')+' first<br>ninety days.</h1><p class="lead">'+P.line+'</p></section>'
  +'<section class="pl-nums"><div><span class="lbl">Average month now</span><b>'+money(P.avg)+'</b></div><div><span class="lbl">What the life costs</span><b>'+money(P.cost)+'</b></div><div class="y"><span class="lbl">Day 90 goal, a month</span><b>'+money(P.target)+'</b></div></section>'
  +'<section class="wrap pl-sec"><div class="pl-h"><span class="lbl">01 / What is capping you</span><span class="lbl">'+P.cap[1]+' out of 10</span></div><h2 class="big sm">'+esc(cap[0])+'.</h2><p class="lead">'+esc(ai&&ai.cap?ai.cap:cap[1])+'</p></section>'
  +'<section class="wrap pl-sec"><div class="pl-h"><span class="lbl">02 / Ninety days, worked back</span><span class="lbl">'+money(P.extra)+' extra to find</span></div><ol class="back"><li><span class="lbl">Day 90</span><b>'+money(P.target)+'</b><span>a month, as the new normal</span></li><li><span class="lbl">Day 60</span><b>'+money(P.d60)+'</b><span>a month</span></li><li><span class="lbl">Day 30</span><b>'+money(P.d30)+'</b><span>a month</span></li><li><span class="lbl">This week</span><b class="t">'+esc(ai&&ai.first?ai.first:P.weeks[0][1]+'.')+'</b></li></ol></section>'
  +'<section class="wrap pl-sec"><div class="pl-h"><span class="lbl">03 / Your sentence</span><span class="lbl">Chosen, not compared</span></div><p class="was"><span class="lbl">You say</span>“'+esc(a.sentence.trim())+'”</p>'
  +(sent?'<p class="lbl mute" style="margin:22px 0 8px">Try one of these</p>'+sent.map(function(s){return '<p class="now">'+esc(s)+'</p>'}).join(''):'<p class="lead" style="margin-top:18px">That says what you make. It does not say who it is for or what changes for them. Rewrite it in this shape: <strong>I help [who] get [the result they want] without [the thing they are stuck with].</strong></p>')+'</section>'
  +'<section class="wrap pl-sec"><div class="pl-h"><span class="lbl">04 / Thirteen weeks</span><span class="lbl">One money move a week</span></div><div class="wks">'+P.weeks.map(function(w,i){return '<div class="wk'+(i===3||i===7||i===12?' rv':'')+'"><span class="lbl">Wk '+String(i+1).padStart(2,'0')+' / '+wk(i)+'</span><b>'+esc(w[0])+'</b><p>'+esc(w[1])+'.</p><span class="lbl mute">Track: '+esc(w[2])+'</span></div>'}).join('')+'</div></section>'
  +'<section class="wrap pl-sec dark"><div class="pl-h"><span class="lbl">05 / The floor</span><span class="lbl">Level '+(lvl+1)+' of 3</span></div><p class="lead">Four small habits that keep you sharp enough to run this on your worst day. Set to what you will actually keep.</p><div class="fl">'+FLOOR.map(function(f,i){return '<div><span class="lbl">Habit 0'+(i+1)+'</span><b>'+f[0]+'</b><p>'+f[1][lvl]+'.</p></div>'}).join('')+'</div></section>'
  +'<section class="wrap pl-sec"><div class="pl-h"><span class="lbl">06 / Your week</span><span class="lbl">'+esc(a.hours)+' hours to grow it</span></div><ul class="list"><li><span class="lbl">Sun</span><span><strong>Plan it.</strong> Twenty minutes. Pick the week’s money move and book your training days.</span></li><li><span class="lbl">Daily</span><span><strong>One next action.</strong> Do it before client work. Tick the four habits. Close the day in three lines.</span></li><li><span class="lbl">Fri</span><span><strong>Check the number.</strong> Write down what you tracked and what came in.</span></li></ul></section>'
  +'<section class="wrap pl-sec"><div class="pl-h"><span class="lbl">07 / When it goes wrong</span><span class="lbl">The minimum week</span></div><p class="lead">'+FALL[a.block]+'</p></section>'
  +'<section class="wrap pl-sec pl-cta">'+(LIVE?'<p class="lbl"><span class="tag">You are in</span></p><h2 class="big sm">Bring this on Wednesday.</h2><p class="lead">Free live workshop, Wednesday 30 December, 11am UK. We pressure-test this plan together and you leave with week one locked. The link is in your inbox.</p>'.replace('<p class="lbl"><span class="tag">You are in</span></p>',lead&&lead.g?'':'<p class="lbl"><span class="tag">You are in</span></p>')+'<p class="row2"><a class="btn y" href="/workshop/make-2027-consistent.ics"><span>Add it to my calendar</span>'+ARW+'</a><button class="btn" type="button" id="pl-print"><span>Save or print my plan</span>'+ARW+'</button></p>'
    :'<h2 class="big sm">A plan is the easy part.</h2><p class="lead">The 90 Days is where it gets done: a daily plan in the app and a live call every Tuesday.</p><p class="row2"><a class="btn y" href="/90-days"><span>See the 90 Days</span>'+ARW+'</a><button class="btn" type="button" id="pl-print"><span>Save or print my plan</span>'+ARW+'</button></p>')
  +'<p class="lbl mute" style="margin-top:22px;line-height:1.6">Your plan is saved on this device. <button type="button" class="lnk" id="pl-again">Start again</button></p></section>';
  el.innerHTML=h; window.scrollTo(0,0);
  $('pl-print').addEventListener('click',function(){window.print()});
  $('pl-again').addEventListener('click',function(){try{localStorage.removeItem(KEY)}catch(e){} ai=null; step=0; el.hidden=true; $('landing').hidden=false; open(); });
}
var ARW='<svg aria-hidden="true" width="22" height="12" viewBox="0 0 22 12" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M0 6h20M15 1l5 5-5 5"></path></svg>';
function open(){ flow.hidden=false; flow.classList.remove('busy'); $('pf-foot').hidden=false; document.documentElement.classList.add('pf-open'); render(); }
document.querySelectorAll('[data-start]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();open();})});
$('pf-close').addEventListener('click',function(){flow.hidden=true;document.documentElement.classList.remove('pf-open');});
back.addEventListener('click',function(){if(step>0){step--;render();}}); next.addEventListener('click',go);
flow.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&e.target.tagName!=='TEXTAREA'&&e.target.tagName!=='BUTTON'&&!next.disabled){e.preventDefault();go();}});
try{var sv=JSON.parse(localStorage.getItem(KEY)||'null');if(sv&&sv.a&&sv.a.block){a=sv.a;ai=sv.ai;name=sv.name||name;show(calc());}}catch(e){}
window.__planner={set:function(x){for(var k in x)a[k]=x[k]},calc:calc};
})();
