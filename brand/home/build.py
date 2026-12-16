import re
R='/home/claude/lockedindept-repo/'
s=open(R+'home-previous/index.html',encoding='utf-8').read().replace('\n<meta name="robots" content="noindex,nofollow">','')  # head, footer and scripts come from the saved previous homepage
ARR='<svg aria-hidden="true" width="22" height="12" viewBox="0 0 22 12" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M0 6h20M15 1l5 5-5 5"></path></svg>'
head=s[:s.index('<body>')]
DESC='Locked In Dept. Creatives are the new athletes. Ninety days on your business, body and being. Locked in, not locked away.'
head=re.sub(r'(<meta name="description" content=")[^"]*','\\1'+DESC,head); head=re.sub(r'(<meta property="og:description" content=")[^"]*','\\1'+DESC,head)
head=head.replace('<title>Locked In Dept.</title>','<title>Locked In Dept. / Creatives are the new athletes</title>').replace('<meta property="og:title" content="Locked In Dept.">','<meta property="og:title" content="Locked In Dept. / Creatives are the new athletes">')
head=head.replace('</head>','''<style>
/* Brand homepage additions */
.std{display:flex;flex-wrap:wrap;gap:6px 32px;align-items:baseline;padding:18px 0;border-top:1px solid var(--ink)}
.std .n{flex:0 0 40px}.std .do{flex:1 1 280px;min-width:0;font-size:clamp(19px,1.9vw,26px);font-weight:800;letter-spacing:-.03em;line-height:1.1}
.std .dont{flex:1 1 280px;min-width:0;color:var(--mute);font-size:16px}
.vis{position:relative;overflow:hidden;background:var(--ink);color:var(--paper)}
.vis canvas{position:absolute;inset:0;width:100%;height:100%}
.vis .in2{position:relative;z-index:1;padding-block:clamp(72px,11vw,160px)}
.appimg{display:block;width:100%;height:auto}
.mem{display:flex;flex-wrap:wrap;border-top:1px solid var(--ink)}
.mem>div{flex:1 1 240px;min-width:0;padding:24px 24px 28px 0;border-bottom:1px solid var(--ink)}
.mem h3{font-size:clamp(20px,2vw,26px);font-weight:800;letter-spacing:-.03em;text-transform:uppercase;line-height:1;margin:0 0 10px}
.mem p{margin:0;font-size:15px;line-height:1.5;color:var(--mute)}
.hero.hx{padding-block:clamp(40px,6vw,88px) 0}.hero.hx .lines{font-size:clamp(34px,9.4vw,140px)}
.hxf{margin-top:clamp(36px,5vw,64px);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(6px,1vw,16px)}
.brk{position:relative;overflow:hidden;background:var(--ink);margin:44px 0;aspect-ratio:16/9}.brk img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.brk:after{content:"";position:absolute;inset:auto 0 0 0;height:30%;background:linear-gradient(transparent,rgba(0,0,0,.55))}.brk .cap{z-index:1;position:absolute;left:16px;bottom:14px;color:var(--paper);opacity:.9;text-shadow:0 1px 10px rgba(0,0,0,.55)}@media (max-width:640px){.brk{aspect-ratio:4/5;margin:36px 0}.brk.w{aspect-ratio:16/10}}
.hxf .fig{aspect-ratio:4/5}.hxf .fig img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
@media (max-width:640px){.hxf .fig{aspect-ratio:3/4}.hxf .cap{left:8px;bottom:8px;font-size:9px}.bar nav a.dk{display:none}.bar nav{gap:20px}}
@media (max-width:640px){.std{display:grid;grid-template-columns:32px minmax(0,1fr);gap:6px 12px}.std .dont{grid-column:2}.std .dont::before{content:"We don't: ";font-size:11px;letter-spacing:.04em;text-transform:uppercase}.std.hd{display:none}.mem>div{padding-right:0}}
</style>
</head>''')
tail=s[s.index('<section class="fin"'):]
body=f'''<body>

<div class="grain" aria-hidden="true"></div>

<header>
<div class="bar gut lbl">
<span style="font-weight:700">Locked In Dept.</span>
<span>Independent culture / 001</span>
<span>Est. 2026</span>
<span>Global</span>
<nav aria-label="Main"><a class="dk" href="#belief">The belief</a><a class="dk" href="#standard">The standard</a><a href="/pricing-kit">Free kit</a><a href="/90-days">The 90 days</a></nav>
</div>
</header>

<section class="hero hx gut" id="top" data-particles-stage>
<p class="lbl in" style="animation-delay:.05s;margin-bottom:22px">Locked In Dept.© / Est. 2026</p>
<h1 class="big lines" style="margin-top:0"><span class="mask"><span class="up" style="animation-delay:.15s">Locked in.</span></span><span class="mask"><span class="up" style="animation-delay:.25s">Not locked away.</span></span></h1>
<p class="lead in" style="animation-delay:.5s;margin:26px auto 0;text-align:center;max-width:40ch;font-size:clamp(17px,1.6vw,21px)">Creatives are the new athletes. This is where they train: business, body and being, ninety days at a time.</p>
<p class="in" style="animation-delay:.65s;margin-top:30px"><a class="btn" href="/90-days" style="background:var(--yellow);color:var(--ink);border-color:var(--yellow)">See the 90 days {ARR}</a></p>
<p class="lbl in" style="animation-delay:.8s;margin-top:18px">Founding cohort 001 / Starts 1 January</p>
<div class="hxf in" style="animation-delay:.9s">
<div class="fig o"><img src="/img/orange-motion.webp" alt="" fetchpriority="high" decoding="async"><span class="cap lbl">Fig. 01 / Move</span></div>
<div class="fig"><img src="/img/red-exit.webp" alt="" decoding="async"><span class="cap lbl">Fig. 02 / Focus</span></div>
<div class="fig r"><img src="/img/red-blur.webp" alt="" decoding="async"><span class="cap lbl">Fig. 03 / Become</span></div>
</div>
</section>

<div class="door gut lbl">
<span>Now enrolling / Founding cohort 001</span>
<span>Doors close 31 December</span>
<a class="arrow" href="/pricing-kit">Not ready? Get the free pricing kit {ARR}</a>
<a class="arrow" href="/90-days">Get locked in {ARR}</a>
</div>

<section class="rule sec gut" id="belief" aria-label="The belief">
<div class="side lbl"><span>01 / The belief</span><span>What we stand for</span></div>
<div class="main">
<h2 class="big h2 rv" style="margin-bottom:20px">Creatives are the new athletes.</h2>
<p class="lead rv" style="margin-bottom:40px">The best ones train, eat, rest and focus like their work depends on it. Because it does. Your body, your focus and your self-belief decide what you can make and what you can charge.</p>
<div class="row rv" style="align-items:baseline;gap:16px 24px"><span class="lbl" style="flex:0 0 40px">01</span><span style="flex:1 1 260px;min-width:0"><b style="font-weight:700">Creative work is a performance discipline.</b> <span style="color:var(--mute)">Treat it like one.</span></span></div>
<div class="row rv" style="align-items:baseline;gap:16px 24px"><span class="lbl" style="flex:0 0 40px">02</span><span style="flex:1 1 260px;min-width:0"><b style="font-weight:700">Most people never find their real level.</b> <span style="color:var(--mute)">Tired, distracted and playing small.</span></span></div>
<div class="row rv" style="align-items:baseline;gap:16px 24px"><span class="lbl" style="flex:0 0 40px">03</span><span style="flex:1 1 260px;min-width:0"><b style="font-weight:700">Money is the first proof, not the point.</b> <span style="color:var(--mute)">The point is finding out what you are capable of.</span></span></div>
<div class="row rv" style="align-items:baseline;gap:16px 24px;border-bottom:1px solid var(--ink)"><span class="lbl" style="flex:0 0 40px">04</span><span style="flex:1 1 260px;min-width:0"><b style="font-weight:700">Ninety days of doing what you said you would changes who you are.</b></span></div>
<figure class="brk rv"><img src="/img/blue-chair.webp" alt="" loading="lazy" decoding="async"><figcaption class="cap lbl">Fig. 04 / Recover</figcaption></figure>
<p class="lbl rv" style="margin-top:0;margin-bottom:6px">What we are against</p>
<div class="row shift rv"><span class="lbl" style="flex:0 0 40px">01</span><span class="b4">The starving artist</span><span class="af">Broke and exhausted is not the price of being creative</span></div>
<div class="row shift rv"><span class="lbl" style="flex:0 0 40px">02</span><span class="b4">Hustle that wrecks you</span><span class="af">Money made while your body runs into the ground does not count</span></div>
<div class="row shift rv" style="border-bottom:1px solid var(--ink)"><span class="lbl" style="flex:0 0 40px">03</span><span class="b4">Talent without discipline</span><span class="af">Nobody is coming to discover you. Good.</span></div>
</div>
</section>

<section class="band" aria-hidden="true">
<p class="crop rs">Dept.</p>
</section>

<section class="rule sec gut" id="standard" aria-label="The standard">
<div class="side lbl"><span>02 / The standard</span><span>How we operate</span></div>
<div class="main">
<h2 class="big h2 rv" style="margin-bottom:20px">The standard.</h2>
<p class="lead rv" style="margin-bottom:36px">Culture is what you do when nobody is checking. This is what members hold themselves to.</p>
<figure class="brk rv" style="margin-top:0"><img src="/img/josh-pearson-2.webp" alt="Josh Pearson working at a table" loading="lazy" decoding="async" style="object-position:50% 62%"><figcaption class="cap lbl">Fig. 05 / When nobody is checking</figcaption></figure>
<div class="std hd rv" style="border-top:0;padding-top:0"><span class="lbl n"></span><span class="lbl do" style="font-size:11px;letter-spacing:.04em;font-weight:500">We</span><span class="lbl dont">We don't</span></div>
<div class="std rv"><span class="lbl n">01</span><span class="do">Do what we said we would</span><span class="dont">Explain why we didn't</span></div>
<div class="std rv"><span class="lbl n">02</span><span class="do">Train like the work depends on it</span><span class="dont">Treat health as something for later</span></div>
<div class="std rv"><span class="lbl n">03</span><span class="do">Say the price and stop talking</span><span class="dont">Discount out of fear</span></div>
<div class="std rv"><span class="lbl n">04</span><span class="do">Share wins and respect each other's</span><span class="dont">Compare, or perform for the room</span></div>
<div class="std rv"><span class="lbl n">05</span><span class="do">Come back after a bad week</span><span class="dont">Disappear</span></div>
<div class="std rv"><span class="lbl n">06</span><span class="do">Put family and health in the plan first</span><span class="dont">Lock ourselves away to succeed</span></div>
<div class="std rv" style="border-bottom:1px solid var(--ink)"><span class="lbl n">07</span><span class="do">Judge ourselves on effort and action</span><span class="dont">Wait for the outcome to feel good</span></div>
</div>
</section>

<section class="rule dark" id="ritual" aria-label="The ritual">
<div class="strip gut meta lbl"><span>03 / The ritual</span><span>Four habits and a close. Every day.</span></div>
<div class="split">
<div class="core cellR"><span class="lbl">Habit</span><p class="ghost">01</p><div><h3>Feed the mind</h3><p style="font-size:15px;line-height:1.5">Ten minutes of something that makes you sharper, before the feed gets you.</p></div></div>
<div class="core cellR"><span class="lbl">Habit</span><p class="ghost">02</p><div><h3>Calm the body</h3><p style="font-size:15px;line-height:1.5">Breath, a walk, stillness. Calm is a skill. Train it like one.</p></div></div>
<div class="core cellR"><span class="lbl">Habit</span><p class="ghost">03</p><div><h3>Move the body</h3><p style="font-size:15px;line-height:1.5">Three, five or seven days a week. You choose the level and keep it.</p></div></div>
<div class="core"><span class="lbl">Habit</span><p class="ghost">04</p><div><h3>Fuel the body</h3><p style="font-size:15px;line-height:1.5">Protein at every meal, mostly real food. You can't show up powerfully on empty.</p></div></div>
</div>
<picture><source media="(max-width:720px)" srcset="/img/app-duo.jpg"><img class="appimg" src="/img/app-trio.jpg" alt="The Locked In Dept. app: a training session being logged, today's next action and ritual, and a 90 day progress grid" loading="lazy" decoding="async" width="2000" height="1180"></picture>
<div class="gut" style="display:flex;flex-wrap:wrap;gap:24px 48px;align-items:flex-end;padding-block:40px 56px">
<p class="big rv" style="flex:1 1 420px;min-width:0;font-size:clamp(30px,4vw,60px);line-height:.92;letter-spacing:-.045em;color:var(--paper)">Sixty seconds a day.<br>One next action.</p>
<p class="rv" style="flex:1 1 320px;min-width:0;max-width:460px;font-size:17px;line-height:1.5;margin:0">Plan the week on Sunday. Each day the app puts one thing in front of you, you tick the ritual, and you close the day in three lines. On the days nothing else goes to plan, this still happens.</p>
</div>
</section>

<section class="rule sec gut" id="dept" aria-label="The Dept.">
<div class="side lbl"><span>04 / The Dept.</span><span>Who you do it with</span></div>
<div class="main">
<h2 class="big h2 rv" style="margin-bottom:20px">A department.<br>Not a course.</h2>
<p class="lead rv" style="margin-bottom:36px">You get a number, a room, and people doing the same ninety days beside you.</p>
<div class="mem rv">
<div><span class="lbl">No. 001</span><h3 style="margin-top:14px">A number</h3><p>Every member has one, in the order they joined. Founding members keep theirs.</p></div>
<div><span class="lbl">The room</span><h3 style="margin-top:14px">Shared wins</h3><p>Wins posted, respect given, one tap. You see who closed the day and what the cohort collected.</p></div>
<div><span class="lbl">One total</span><h3 style="margin-top:14px">A shared goal</h3><p>Each member sets their own 90 day number in private. The room chases the sum.</p></div>
<div style="padding-right:0"><span class="lbl">Live</span><h3 style="margin-top:14px">Thirteen Tuesdays</h3><p>One call a week with Josh. Ask a question in the room and the most wanted get answered first.</p></div>
</div>
</div>
</section>

<section class="rule vis" id="vision" aria-label="The vision">
<canvas class="phys" data-phys="pull" aria-hidden="true"></canvas>
<div class="gut in2">
<p class="lbl" style="margin-bottom:28px;color:var(--paper)">05 / The vision</p>
<p class="big rv" style="font-size:clamp(34px,5.6vw,92px);line-height:.92;letter-spacing:-.05em;max-width:16ch;color:var(--paper)">A world where creative people are the fittest, most focused and best paid people in the room.</p>
</div>
</section>

<section class="rule sec gut" id="proof" aria-label="Proof">
<div class="side lbl"><span>06 / Proof</span><span>Case 001 and the founder's own rates</span></div>
<div class="main">
<div class="meta lbl rv" style="margin-bottom:20px"><span>Case 001</span><span>Josh Gore / Filmmaker</span></div>
<figure class="brk w rv" style="margin:0 0 28px"><img src="/img/case-001-poster.webp" alt="Josh Gore, mid-interview" loading="lazy" decoding="async" style="object-position:70% center"><figcaption class="cap lbl">Case 001 / Josh Gore</figcaption></figure>
<div class="rv" style="display:flex;flex-wrap:wrap;gap:24px 32px;margin-bottom:20px">
<div style="flex:1 1 140px"><p class="big" style="font-size:clamp(28px,3vw,44px);letter-spacing:-.04em">£5K<br>→ £40K</p><p class="lbl" style="margin-top:8px">A month, now running a team</p></div>
<div style="flex:1 1 140px"><p class="big" style="font-size:clamp(28px,3vw,44px);letter-spacing:-.04em">£500<br>→ £5K</p><p class="lbl" style="margin-top:8px">Shoots to monthly retainers</p></div>
<div style="flex:1 1 140px"><p class="big" style="font-size:clamp(28px,3vw,44px);letter-spacing:-.04em">100</p><p class="lbl" style="margin-top:8px">Ideal clients in one room</p></div>
</div>
<a class="link rv" href="/90-days#case" style="text-decoration:none;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;min-height:44px;display:inline-flex;align-items:center;gap:8px;margin-bottom:36px">Read Case 001 {ARR}</a>
<div class="meta lbl rv" style="margin-bottom:6px"><span>The founder's rates</span><span>Same service, sold three times</span></div>
<div class="row rv" style="align-items:baseline;gap:16px 24px"><span class="lbl" style="flex:0 0 40px">01</span><span style="flex:1 1 220px;min-width:0"><b style="font-weight:700">A local business.</b> <span style="color:var(--mute)">One town. Content for the feed.</span></span><span class="big" style="flex:0 0 auto;font-size:clamp(26px,3vw,40px);letter-spacing:-.04em">£1K <span class="lbl" style="letter-spacing:.04em">/ month</span></span></div>
<div class="row rv" style="align-items:baseline;gap:16px 24px"><span class="lbl" style="flex:0 0 40px">02</span><span style="flex:1 1 220px;min-width:0"><b style="font-weight:700">A national brand.</b> <span style="color:var(--mute)">One country. Content that had to convert.</span></span><span class="big" style="flex:0 0 auto;font-size:clamp(26px,3vw,40px);letter-spacing:-.04em">£10K <span class="lbl" style="letter-spacing:.04em">/ month</span></span></div>
<div class="row rv" style="align-items:baseline;gap:16px 24px;border-bottom:1px solid var(--ink)"><span class="lbl" style="flex:0 0 40px">03</span><span style="flex:1 1 220px;min-width:0"><b style="font-weight:700">A global online expert.</b> <span style="color:var(--mute)">Worldwide. A growth partner, not a supplier.</span></span><span class="big" style="flex:0 0 auto;font-size:clamp(26px,3vw,40px);letter-spacing:-.04em">£15K+ <span class="lbl" style="letter-spacing:.04em">/ month</span></span></div>
</div>
</section>

<section class="rule split" aria-label="Who's behind it">
<div class="cell cellR" style="flex:1 1 520px;gap:32px;justify-content:space-between">
<div class="meta lbl"><span>07 / Who's behind it</span><span>Josh Pearson, founder</span></div>
<p class="quote rv" style="font-size:clamp(22px,2.4vw,34px);line-height:1.2">This was never only about helping creatives make more money. It is about unlocking levels in life you didn't think were possible. Expansion, growth, and challenging what's possible. I hold myself to the same standard I ask of members, and I built the Dept. for people who want to find out how far that goes.</p>
<p class="lbl">Filmmaker and brand strategist. A decade in creative production. Former personal trainer.</p>
</div>
<div class="fig wp" style="flex:1 1 420px;min-height:520px;background:var(--ink)"><img src="/img/josh-pearson.webp" alt="Josh Pearson, founder of Locked In Dept." style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 68%" loading="lazy" decoding="async"><span class="cap lbl" style="top:14px;bottom:auto">Josh Pearson / Founder</span></div>
</section>

<section class="rule" id="enrol" aria-label="Ways in">
<div class="strip gut meta lbl"><span>08 / The way in</span><span>Founding cohort 001 / Starts 1 January</span></div>
<div class="split">
<div class="cell cellR" style="flex:1 1 520px;justify-content:space-between;gap:64px;padding-bottom:48px">
<h2 class="big rv" style="font-size:clamp(40px,6.4vw,100px);line-height:.88;letter-spacing:-.05em">Get locked in<br>for 90 days.</h2>
<p class="lbl">£697 or 3 × £247 / Price goes up to £1,497 after 31 December</p>
</div>
<div class="cell" style="flex:1 1 420px;justify-content:space-between;gap:40px;padding-bottom:48px">
<p class="lead rv">The 90 Days is how you join. Money, expertise and capacity, the daily ritual, thirteen live Tuesdays, the app, and AI agents that carry the admin. The 14-day cash sprint opens the day you join. Make back the £697 in 90 days, or your next cohort is free.</p>
<p class="rv" style="margin-top:16px;font-size:17px;line-height:1.45"><b style="font-weight:700">Want Josh 1:1?</b> £2,000 for three months: everything in the group plus fortnightly calls and direct access. 3 places. <a href="/90-days#oneone" style="font-weight:700">See 1:1</a></p>
<a class="btn" href="/90-days" style="justify-content:space-between;min-height:60px;padding:0 24px">See the 90 days {ARR}</a>
</div>
</div>
</section>

<section class="rule" aria-label="Free pricing kit" style="background:var(--ink);color:var(--paper)">
<div class="gut lbl" style="display:flex;justify-content:space-between;gap:16px;padding-block:20px;border-bottom:1px solid #333"><span>Not ready / Start free</span><span>The Retainer Pricing Kit</span></div>
<div class="gut" style="display:flex;flex-wrap:wrap;gap:32px 48px;align-items:flex-end;padding-block:56px">
<h2 class="big" style="flex:1 1 520px;min-width:0;margin:0;font-size:clamp(40px,6vw,96px);line-height:.88;letter-spacing:-.05em;color:var(--paper)">Same camera.<br>Same skill.<br>£1k or £10k.</h2>
<div style="flex:1 1 320px;min-width:0;max-width:460px;display:flex;flex-direction:column;gap:24px">
<p style="font-size:17px;line-height:1.5;margin:0">The formula Josh uses to price retainers from £1k to £15k+ a month, a calculator to run your own numbers, and five days of short lessons by email. Free.</p>
<a class="btn" href="/pricing-kit" style="background:var(--yellow);color:var(--ink);border-color:var(--yellow);justify-content:space-between">Get the kit {ARR}</a>
</div>
</div>
</section>
'''
import os
open(R+'index.html','w',encoding='utf-8').write(head+body+tail)
print('written',len(head+body+tail))
