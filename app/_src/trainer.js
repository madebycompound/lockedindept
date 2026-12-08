/* ---- Trainer: plan builder and session log (rules, no AI call). Lives in S.tr so it syncs with the rest. ---- */
var TX={
 goblet:['Goblet squat','Hold the weight at your chest. Sit between your heels, chest up.','kg'],
 backsq:['Back squat','Brace, sit down and back, drive the floor away.','kg'],
 bwsq:['Squat','Three seconds down, fast up. Full depth you can own.','bw'],
 splitbw:['Split squat','Long stance, drop the back knee straight down. Reps each leg.','bw'],
 boxsqw:['Box squat','Sit back to a box or bench, pause, stand. Keep the shins upright.','kg'],
 boxsq:['Box squat','Sit back to a chair, pause, stand. Keep the shins upright.','bw'],
 rdl:['Romanian deadlift','Soft knees, push the hips back, bar close to the legs.','kg'],
 deadlift:['Deadlift','Bar over mid foot, brace, push the floor away. Flat back.','kg'],
 dbrdl:['Dumbbell Romanian deadlift','Soft knees, hips back, weights close to the legs.','kg'],
 hipthrust:['Hip thrust','Shoulders on a bench or sofa, drive through the heels, squeeze at the top.','kg'],
 bridge:['Glute bridge','Heels close, drive the hips up, pause for a second at the top.','bw'],
 slbridge:['Single leg glute bridge','One foot down, hips level, pause at the top. Reps each leg.','bw'],
 bench:['Bench press','Shoulder blades back and down, bar to the lower chest.','kg'],
 chestpress:['Machine chest press','Seat set so the handles sit at mid chest. Smooth reps.','kg'],
 dbfloor:['Dumbbell floor press','Lie on the floor, elbows at 45 degrees, press and squeeze.','kg'],
 pushup:['Press-up','Body in one line, chest to the floor. Knees down if you need to.','bw'],
 slowpu:['Slow press-up','Three seconds down, pause, press. Knees down if you need to.','bw'],
 inclpu:['Incline press-up','Hands on a bench or sofa, body in one line.','bw'],
 closepu:['Close grip press-up','Hands under the shoulders, elbows brushing the ribs.','bw'],
 ohp:['Overhead press','Squeeze the glutes, press straight up, head through at the top.','kg'],
 dbohp:['Dumbbell shoulder press','Ribs down, press up and slightly in.','kg'],
 neutral:['Neutral grip dumbbell press','Seated, palms facing in, lower to ear height only.','kg'],
 pike:['Pike press-up','Hips high, head towards the floor between your hands.','bw'],
 incl:['Incline dumbbell press','Bench at 30 degrees, elbows at 45, full stretch at the bottom.','kg'],
 cablerow:['Seated cable row','Tall chest, pull to the belly button, pause.','kg'],
 barrow:['Barbell row','Hinge to 45 degrees, flat back, pull to the lower ribs.','kg'],
 dbrow:['One arm dumbbell row','Hand on a bench or chair, pull the elbow to the hip. Reps each arm.','kg'],
 bprow:['Backpack row','Load a backpack, flat back, pull it to the hip. Reps each arm.','kg'],
 latpd:['Lat pulldown','Chest up, pull the bar to the collarbone, control it back.','kg'],
 pullup:['Pull-up','Full hang, chest to the bar. Use a band or the assisted machine if you need it.','bw'],
 pullover:['Dumbbell pullover','Lie down, arms nearly straight, lower behind the head and pull back over.','kg'],
 superman:['Superman pull','Face down, lift the chest, pull the elbows to the ribs. Pause.','bw'],
 revl:['Reverse lunge','Step back, front shin upright, push through the front heel. Reps each leg.','kg'],
 revlb:['Reverse lunge','Step back, front shin upright, push through the front heel. Reps each leg.','bw'],
 bss:['Bulgarian split squat','Back foot on a bench, drop straight down. Reps each leg.','kg'],
 bssb:['Bulgarian split squat','Back foot on a chair, drop straight down. Reps each leg.','bw'],
 stepupw:['Step-up','Low step, whole foot on, stand tall, lower slowly. Reps each leg.','kg'],
 stepup:['Step-up','Low step, whole foot on, stand tall, lower slowly. Reps each leg.','bw'],
 plank:['Plank','Elbows under shoulders, squeeze everything. Stop when the hips drop.','s'],
 sideplank:['Side plank','Elbow under the shoulder, hips high. Time each side.','s'],
 deadbug:['Dead bug','Lower back flat on the floor, opposite arm and leg out slowly.','bw'],
 hangknee:['Hanging knee raise','No swing. Knees to the chest, lower slowly.','bw'],
 curl:['Dumbbell curl','Elbows by your sides, no swing.','kg'],
 pushdown:['Triceps pushdown','Elbows pinned, lock out, control the return.','kg'],
 ohtri:['Overhead triceps extension','One dumbbell in both hands, elbows pointing up.','kg'],
 latraise:['Lateral raise','Light weight, lead with the elbows, stop at shoulder height.','kg'],
 facepull:['Face pull','Rope to the eyebrows, elbows high, pause.','kg'],
 reardb:['Rear delt raise','Hinge over, light weights, lift out to the sides.','kg'],
 ywt:['Prone Y raise','Face down, thumbs up, lift the arms into a Y. Pause at the top.','bw'],
 hamcurl:['Hamstring curl','Hips down on the pad, curl all the way, lower slowly.','kg'],
 calf:['Calf raise','Full stretch at the bottom, pause at the top.','kg'],
 calfb:['Calf raise','On a step, one leg if two is easy. Pause at the top.','bw'],
 intervals:['Intervals','30 seconds hard, 90 seconds easy. Bike, rower, run or skipping. Count the rounds.','rd'],
 walk:['Brisk walk','No phone in your hand. Count the minutes.','min']
};
var TSL={ // slot: [gym beginner, gym, dumbbells beginner, dumbbells, no kit beginner, no kit]
 sq:['goblet','backsq','goblet','goblet','bwsq','splitbw'], hinge:['rdl','deadlift','dbrdl','dbrdl','bridge','slbridge'], hinge2:['hipthrust','hipthrust','hipthrust','hipthrust','bridge','slbridge'],
 pushh:['chestpress','bench','dbfloor','dbfloor','pushup','pushup'], pushv:['dbohp','ohp','dbohp','dbohp','pike','pike'], incl:['incl','incl','pushup','pushup','slowpu','slowpu'],
 pullh:['cablerow','barrow','dbrow','dbrow','bprow','bprow'], pullv:['latpd','pullup','pullover','pullover','superman','superman'],
 lunge:['revl','bss','revl','bss','revlb','bssb'], core:['plank','plank','plank','plank','plank','plank'], core2:['deadbug','hangknee','deadbug','deadbug','deadbug','deadbug'], core3:['sideplank','sideplank','sideplank','sideplank','sideplank','sideplank'],
 curl:['curl','curl','curl','curl','sideplank','sideplank'], tri:['pushdown','pushdown','ohtri','ohtri','closepu','closepu'], lat:['latraise','latraise','latraise','latraise','ywt','ywt'], rear:['facepull','facepull','reardb','reardb','ywt','ywt'],
 ham:['hamcurl','hamcurl','slbridge','slbridge','slbridge','slbridge'], calf:['calf','calf','calf','calf','calfb','calfb'], cond:['intervals','intervals','intervals','intervals','intervals','intervals'], walk:['walk','walk','walk','walk','walk','walk']};
var TDAY={FA:['Full body A',['sq','pushh','pullh','hinge2','core','curl']],FB:['Full body B',['hinge','pushv','pullv','lunge','core2','tri']],UP:['Upper body',['pushh','pullh','pushv','pullv','curl','tri']],LO:['Lower body',['sq','hinge','lunge','ham','core','calf']],
 PU:['Push',['pushh','pushv','incl','lat','tri','core']],PL:['Pull',['pullv','pullh','rear','curl','core2','core3']],LE:['Legs',['hinge','sq','lunge','ham','calf','core']],CO:['Conditioning',['cond','core','core2','walk']]};
var TQS=[
 {k:'level',a:'Trainer / 1 of 7',q:'How often will you move?',h:'This is your level on the ritual for the next four weeks. Pick the one you will keep, not the one that sounds best.',o:['Three days a week','Five days a week','Every day']},
 {k:'exp',a:'Trainer / 2 of 7',q:'How long have you trained?',h:'Consistent training, not on and off.',o:['Under six months','Six months to three years','Over three years']},
 {k:'kit',a:'Trainer / 3 of 7',q:'Where do you train?',h:'The plan only uses what you have.',o:['Gym','Home with dumbbells','Home, no kit']},
 {k:'time',a:'Trainer / 4 of 7',q:'How long per session?',h:'Shorter and done beats longer and skipped.',o:['30 min','45 min','60 min']},
 {k:'goal',a:'Trainer / 5 of 7',q:'What is the goal?',h:'For the next twelve weeks. One answer.',o:['More energy','Lose fat','Build muscle','Get stronger','Fit for a sport']},
 {k:'inj',a:'Trainer / 6 of 7',q:'Anything to work around?',h:'Tick what gives you trouble. The plan swaps those movements out.',o:['Knees','Shoulders','Lower back','Nothing'],multi:1},
 {k:'fuel',a:'Trainer / 7 of 7',q:'Want food targets?',h:'Optional. The numbers are used once to work out your targets and are not saved.',fuel:1}];
var tq=0,tdraft=null,tmsg='';
function T(){ if(!S.tr) S.tr={ans:null,plan:null,n:0,log:{},last:{},best:{}}; var t=S.tr; t.log=t.log||{}; t.last=t.last||{}; t.best=t.best||{}; return t }
function twk(){var p=T().plan; return Math.floor(Math.max(0,parse(fmt(now()))-parse(p.made))/6048e5)%4+1}
function tsch(a,main,u){var beg=a.exp===0;
  if(u==='s') return beg?[3,20,30,45]:[3,30,45,45];
  if(u==='rd') return [1,beg?5:6,beg?8:10,90];
  if(u==='min') return [1,15,25,0];
  if(!main) return [beg?2:3,10,15,60];
  return [[3,8,12,75],[3,10,15,60],[beg?3:4,8,12,90],beg?[3,6,8,120]:[4,4,6,150],[3,8,12,75]][a.goal]; }
function tbuild(a){var col=a.kit*2+(a.exp===0?0:1),inj=a.inj||[],knee=inj.indexOf(0)>-1,sh=inj.indexOf(1)>-1,back=inj.indexOf(2)>-1,n=[4,5,6][a.time],kg=a.kit<2;
  var order=a.level===0?['FA','FB']:a.level===1?(a.exp===0?['FA','CO','FB','CO','FA']:['UP','LO','PU','PL','LE']):['UP','LO'];
  function pick(slot){var id=TSL[slot][col];
    if(knee){ if(slot==='sq') id=kg?'boxsqw':'boxsq'; if(slot==='lunge') id=kg?'stepupw':'stepup'; }
    if(sh){ if(slot==='pushv') id=kg?'neutral':'inclpu'; if(id==='pike') id='inclpu'; }
    if(back){ if(slot==='hinge') id=kg?'hipthrust':'bridge'; if(id==='barrow') id='cablerow'; if(id==='backsq') id='goblet'; if(id==='deadlift') id='hipthrust'; }
    return id; }
  var days=order.map(function(code){var d=TDAY[code],used={},ex=[];
    d[1].forEach(function(slot,i){ if(ex.length>=(code==='CO'?4:n)) return; var id=pick(slot); if(used[id]) return; used[id]=1; var x=TX[id],s=tsch(a,i<2&&code!=='CO',x[2]);
      ex.push({id:id,n:x[0],c:x[1],u:x[2],s:s[0],lo:s[1],hi:s[2],rest:s[3]}); });
    return {name:d[0],ex:ex}; });
  return {made:fmt(now()),per:[3,5,4][a.level],easy:a.level===2,days:days,flag:inj.filter(function(i){return i<3}).map(function(i){return ['knees','shoulders','lower back'][i]})}; }
function tfuel(a){var g=function(id){var e=document.getElementById(id);return e?parseFloat(e.value):NaN},w=g('fw'),h=g('fh'),age=g('fa');
  if(!(w>30&&w<300)) return null; var prot=Math.round(w*(a.goal===1?2:1.8)/10)*10, out={p:prot};
  if(h>120&&h<230&&age>15&&age<100&&tdraft.sex!=null&&tdraft.job!=null){var m=(10*w+6.25*h-5*age+(tdraft.sex===0?5:-161))*[1.4,1.6,1.75][tdraft.job];
    out.k=Math.round((m+[0,-400,250,0,0][a.goal])/50)*50; out.m=Math.round(m/50)*50;}
  return out; }
function tunit(u){return {kg:'reps',bw:'reps',s:'seconds',rd:'rounds',min:'minutes'}[u]}
function tlast(x,rows){return rows.map(function(r){return (x.u==='kg'&&r.w?r.w+' kg x ':'')+(r.r||'-')}).join(', ')}
function topen(i){var t=T(),k=fmt(now()); if(!t.cur||t.cur.d!==i||t.cur.k!==k){var sets={}; t.plan.days[i].ex.forEach(function(x,j){var l=t.last[x.id]||[]; sets[j]=[]; for(var s=0;s<x.s;s++){var p=l[s]||l[l.length-1]||{}; sets[j].push({w:p.w||'',r:x.u==='kg'?(p.r||''):'',ok:false})}}); t.cur={d:i,k:k,sets:sets}; save();} go('trs'); }
function tfinish(){var t=T(),c=t.cur,day=t.plan.days[c.d],done=0,vol=0;
  day.ex.forEach(function(x,j){var rows=(c.sets[j]||[]).filter(function(r){return r.ok||r.r||r.w}); if(!rows.length) return; done+=rows.length;
    t.last[x.id]=rows.map(function(r){return {w:r.w||0,r:r.r||0}}); rows.forEach(function(r){ if(x.u==='kg'&&r.w){vol+=r.w*(r.r||0); if(!(t.best[x.id]>=r.w)) t.best[x.id]=r.w;} }); });
  t.log[c.k]={d:day.name,n:done,v:Math.round(vol)}; t.n=c.d+1; delete t.cur; var dy=D(); dy.trained=true; dy.ritual.move=true; tmsg='Session logged. '+done+' sets'+(vol?', '+Math.round(vol).toLocaleString('en-GB')+' kg moved':'')+'.'; save(); go('train'); }
V.train=function(){var t=T(),p=t.plan,back='<div class="top p m"><button data-go="today" class="p m" style="padding:12px 0">← Today</button><span>Training</span></div>';
  if(!p) return back+'<h1 class="h h1">Your<br>plan.</h1><p style="margin:16px 0 0;font-size:18px;line-height:1.45">Seven questions. You get a four week plan built for your level, your kit and your time, with every set logged as you train.</p><p class="note">Josh was a personal trainer before he coached creatives. The plan is written the way he would write it: simple, progressive, built to fit a busy week.</p><button class="bt y" data-tstart style="margin-top:26px"><span>Build my plan</span><span aria-hidden="true">→</span></button><p class="note">Not medical advice. If you have an injury or a health condition, check with a GP or physio before you start.</p>';
  var i=t.n%p.days.length,day=p.days[i],wk=twk(),log=Object.keys(t.log).sort().reverse(),doneToday=!!t.log[fmt(now())];
  var out=back+(tmsg?'<p class="p" role="status" style="margin:10px 0 0;color:var(--yellow)">'+esc(tmsg)+'</p>':'')+'<div class="card"><div class="p" style="display:flex;justify-content:space-between"><span>'+(doneToday?'Next time':'Next session')+'</span><span>Week '+wk+' of 4</span></div><div class="h t">'+day.name+'.</div><div style="font-size:14px;line-height:1.4">'+day.ex.map(function(x){return x.n}).join(', ')+'.</div><button class="bt k" data-tday="'+i+'"><span>'+(t.cur&&t.cur.d===i&&t.cur.k===fmt(now())?'Carry on':'Start session')+'</span><span aria-hidden="true">→</span></button></div>';
  tmsg='';
  if(wk===4) out+='<p class="note" style="color:var(--paper)">Week 4 is lighter on purpose. One set less on everything, then build a new block.</p>';
  if(p.flag&&p.flag.length) out+='<p class="note">You flagged your '+p.flag.join(' and ')+'. The plan works around that. Check with a GP or physio before you start, and stop if anything hurts.</p>';
  out+='<div class="sec"><h2 class="h h2">The plan</h2><span class="p m">'+p.per+' sessions a week</span></div>'+p.days.map(function(d,k){return '<button class="ls'+(k===i?' cur':'')+'" data-tday="'+k+'"><span><b>'+d.name+'</b></span><span class="p m">'+d.ex.length+' moves →</span></button>'}).join('');
  if(p.easy) out+='<p class="note">Every day counts on the ritual, not every day is hard. On the other three days: a 30 minute walk, a sport, or easy cardio.</p>';
  out+='<p class="note">Progress rule: when you hit the top of the rep range on every set, add a little weight next time.</p>';
  out+='<div class="sec"><h2 class="h h2">Fuel</h2><span class="p m">Daily</span></div>'+(p.fuel?'<div class="two">'+(p.fuel.k?'<div><b>'+p.fuel.k.toLocaleString('en-GB')+'</b><span class="p m">Calories</span></div>':'')+'<div><b>'+p.fuel.p+'g</b><span class="p m">Protein</span></div></div>'+(p.fuel.k?'<p class="note">An estimate from a standard formula. Your maintenance is around '+p.fuel.m.toLocaleString('en-GB')+'. Adjust after two weeks by how you feel and what the scales do.</p>':''):'')+['Protein at every meal','Mostly real food, plenty of plants','Water before coffee','Do not drink your calories most days','8,000 steps a day'].map(function(r){return '<div class="rw"><span>'+r+'</span></div>'}).join('');
  if(log.length) out+='<div class="sec"><h2 class="h h2">Logged</h2><span class="p m">'+log.length+' sessions</span></div>'+log.slice(0,6).map(function(k){var l=t.log[k],d=parse(k);return '<div class="rw"><span>'+DAYS[idx(d)]+' '+d.getDate()+' / '+esc(l.d)+'</span><b>'+l.n+' sets'+(l.v?' / '+l.v.toLocaleString('en-GB')+' kg':'')+'</b></div>'}).join('');
  return out+'<button class="bt o" data-tstart style="margin-top:26px"><span>Build a new plan</span><span aria-hidden="true">→</span></button><p class="note">Your logged sessions and last weights stay when you rebuild.</p>'; };
V.trq=function(){var c=TQS[tq],sel=tdraft[c.k],body;
  if(c.fuel){var f=function(id,l,ph,u){return '<label class="ff"><span class="p">'+l+'</span><span class="ffr"><input id="'+id+'" type="number" inputmode="decimal" min="0" placeholder="'+ph+'"><span class="p">'+u+'</span></span></label>'},ch=function(key,o){return '<div class="chips" style="margin-top:0">'+o.map(function(x,k){return '<button class="chip" data-tc="'+key+'.'+k+'" aria-pressed="'+(tdraft[key]===k)+'">'+x+'</button>'}).join('')+'</div>'};
    body='<div class="ffg">'+f('fw','Weight','80','kg')+f('fh','Height','178','cm')+f('fa','Age','32','yrs')+'</div><p class="p" style="margin:0">Formula</p>'+ch('sex',['Male','Female'])+'<p class="p" style="margin:0">Your working day</p>'+ch('job',['At a desk','On my feet','Physical'])+'<p style="margin:0;font-size:13px;line-height:1.4;color:#4A4A46">Weight alone gives a protein target. Fill in everything for calories too. Leave it empty to skip.</p>';
  } else body='<div class="chips">'+c.o.map(function(o,k){var on=c.multi?sel.indexOf(k)>-1:sel===k;return '<button class="chip" data-tc="'+c.k+'.'+k+'" aria-pressed="'+on+'">'+o+'</button>'}).join('')+'</div>';
  return '<div class="top p m"><span>Build the plan</span><span>'+(tq+1)+' of 7</span></div><div class="dots" style="grid-template-columns:repeat(7,1fr)">'+TQS.map(function(x,k){return '<i'+(k<=tq?' class="on"':'')+'></i>'}).join('')+'</div>'+
   '<div class="pc"><div class="p">'+c.a+'</div><h1 class="h q">'+c.q+'</h1><p style="margin:0;font-size:15px;line-height:1.4;color:#4A4A46">'+c.h+'</p><p class="err" id="terr"></p>'+body+'</div>'+
   '<div style="display:flex;gap:8px;margin-top:14px"><button class="bt o" data-tb style="flex:0 0 96px;justify-content:center">'+(tq?'Back':'Close')+'</button><button class="bt y" data-tn style="flex:1"><span>'+(tq<6?'Next':'Build my plan')+'</span><span aria-hidden="true">→</span></button></div>'; };
V.trs=function(){var t=T(),p=t.plan,c=t.cur; if(!p||!c) return V.train(); var day=p.days[c.d],wk=twk(),light=wk===4;
  var out='<div class="top p m"><button data-go="train" class="p m" style="padding:12px 0">← Training</button><span>Week '+wk+' of 4</span></div><h1 class="h h1">'+day.name+'.</h1><p class="note" style="font-size:15px;color:var(--paper)">Warm up for five minutes, then one light set of the first move. '+(light?'Lighter week: one set less on everything.':'Log each set as you go.')+'</p>';
  day.ex.forEach(function(x,j){var n=x.s>1?Math.max(2,x.s-(light?1:0)):1,last=t.last[x.id],rows=c.sets[j]||(c.sets[j]=[]),top=last&&last.length&&last.every(function(r){return r.r>=x.hi});
    out+='<section class="mo" style="border-top:2px solid var(--paper);padding-top:14px"><p class="p m" style="margin:0 0 6px">'+(j+1)+' of '+day.ex.length+'</p><h2 class="h" style="font-size:26px;line-height:.95">'+x.n+'</h2><p class="p" style="margin:10px 0 0;color:var(--yellow)">'+(n>1?n+' sets / ':'')+x.lo+' to '+x.hi+' '+tunit(x.u)+(x.rest?' / rest '+x.rest+'s':'')+'</p><p class="note">'+x.c+'</p>'+(last?'<p class="note" style="color:var(--paper)">Last time: '+tlast(x,last)+'. '+(top?(x.u==='kg'?'Top of the range. Add a little weight today.':'Top of the range. Slow it down or add a rep.'):'Beat one number.')+'</p>':'');
    for(var s=0;s<n;s++){var r=rows[s]||(rows[s]={w:'',r:'',ok:false});
      out+='<div class="sr"><span class="p m">Set '+(s+1)+'</span>'+(x.u==='kg'?'<label class="sf"><input type="number" inputmode="decimal" step="0.5" min="0" data-ts="'+j+'.'+s+'.w" value="'+(r.w||'')+'" placeholder="0" aria-label="Weight in kilos"><span class="p m">kg</span></label>':'<span></span>')+'<label class="sf"><input type="number" inputmode="numeric" step="1" min="0" data-ts="'+j+'.'+s+'.r" value="'+(r.r||'')+'" placeholder="'+x.hi+'" aria-label="'+tunit(x.u)+'"><span class="p m">'+{kg:'reps',bw:'reps',s:'secs',rd:'rds',min:'min'}[x.u]+'</span></label><button class="sk" data-tok="'+j+'.'+s+'" aria-pressed="'+!!r.ok+'" aria-label="Set '+(s+1)+' done">✓</button></div>';} 
    out+='</section>'; });
  return out+'<button class="bt y" data-tfin style="margin-top:26px"><span>Finish session</span><span aria-hidden="true">→</span></button><p class="note">Numbers save as you type. Finish to log the session and tick Move the body.</p>'; };
document.getElementById('app').addEventListener('input',function(e){var d=e.target.dataset; if(!d||!('ts' in d)) return; var a=d.ts.split('.'),c=T().cur; if(!c) return; var v=parseFloat(e.target.value); c.sets[a[0]][a[1]][a[2]]=v>=0?v:''; save(); });
function tclick(d,b){
  if('tstart' in d){var a=T().ans; tdraft=a?{level:a.level,exp:a.exp,kit:a.kit,time:a.time,goal:a.goal,inj:(a.inj||[]).slice(),sex:null,job:null}:{level:null,exp:null,kit:null,time:null,goal:null,inj:[],sex:null,job:null}; tq=0; go('trq'); return true;}
  if('tc' in d){var p=d.tc.split('.'),k=p[0],n=+p[1]; if(k==='inj'){var arr=tdraft.inj; if(n===3) tdraft.inj=[3]; else {var at=arr.indexOf(n),no=arr.indexOf(3); if(no>-1)arr.splice(no,1); at=arr.indexOf(n); if(at>-1)arr.splice(at,1); else arr.push(n);} render(); }
    else if(k==='sex'||k==='job'){tdraft[k]=n; [].forEach.call(b.parentNode.children,function(x){x.setAttribute('aria-pressed',x===b)});}
    else {tdraft[k]=n; render();} return true;}
  if('tb' in d){ if(tq>0){tq--;render()} else go(T().plan?'train':'today'); return true;}
  if('tn' in d){var c=TQS[tq],er=document.getElementById('terr');
    if(!c.fuel&&(c.multi?!tdraft[c.k].length:tdraft[c.k]===null)){er.textContent='Pick one to carry on.';return true}
    if(tq<6){tq++;render();scrollTo(0,0);return true}
    var t=T(),ans={level:tdraft.level,exp:tdraft.exp,kit:tdraft.kit,time:tdraft.time,goal:tdraft.goal,inj:tdraft.inj.slice()},plan=tbuild(ans),fu=tfuel(ans); if(fu) plan.fuel=fu; else if(t.plan&&t.plan.fuel) plan.fuel=t.plan.fuel;
    t.ans=ans; t.plan=plan; t.n=0; delete t.cur; tmsg='Plan built. Four weeks, '+plan.per+' sessions a week.'; save(); go('train'); return true;}
  if('tday' in d){topen(+d.tday); return true;}
  if('tok' in d){var q=d.tok.split('.'),r=T().cur.sets[q[0]][q[1]]; r.ok=!r.ok; b.setAttribute('aria-pressed',r.ok); save(); return true;}
  if('tfin' in d){tfinish(); return true;}
  return false; }
