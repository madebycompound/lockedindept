// The 5-day email course that follows the Retainer Pricing Kit. Day 0 is the kit delivery, sent by api/kit.js.
// Days 1 to 5 are sent by api/course.js (daily cron), one per calendar day after signup.
const SITE = "https://lockedindept.com";
const CLOSE = Date.UTC(2026, 11, 31, 23, 59, 59); // founding price ends 31 Dec 2026
const open = () => Date.now() <= CLOSE;
// A short 90 Days block under every kit email (day 0 to day 4; day 5 is the pitch itself). Dropped once doors close, and for anyone who has applied.
const PS = [
  "The kit gives you the number. The 90 Days is where you learn to say it and get paid it. £697 until 31 December, then £1,497.",
  "Closing that gap is what The 90 Days is built for: the offer, the price and the pitch, with a daily ritual so you don't pay for it with your health. £697 until 31 December, then £1,497.",
  "Rebuilding your offer around a result is the first of three things we fix in The 90 Days: the offer, the price and the pitch. Live every Tuesday from 5 January.",
  "Knowing the pitch and saying it on a real call are different things. In The 90 Days you do it with a cohort around you and me on a live call every Tuesday.",
  "Do the work and if you haven't made back the £697 by day 90, the next cohort is free. Doors close 31 December."
];
const withPs = (m, i) => open() ? Object.assign(m, { ps: PS[i], psUrl: SITE + "/90-days" }) : m;
module.exports = {
  kit: (first) => withPs({
    subject: "Your Retainer Pricing Kit",
    kicker: "Kit 01 / Retainer pricing", title: "Here's the kit.",
    body: `${first}, here it is: the formula, the ladder and the calculator.\n\nThere's a PDF version too, with a worksheet you can print and fill in for your next client: https://lockedindept.com/pricing-kit/retainer-pricing-kit.pdf\n\nStart with the calculator. Put in a client you're working with right now, or one you want, and see what the number should be. Most people find they've been quoting somewhere near their floor.\n\nTomorrow morning: lesson one. Why your price has almost nothing to do with your skill.\n\nJosh`,
    cta: "Open the kit", url: SITE + "/pricing-kit/kit"
  }, 0),
  lessons: [
    null,
    (first, c) => ({
      subject: c && c.gap > 0 ? `You're leaving £${c.gap.toLocaleString("en-GB")} a month on the table` : "Your biggest client might be your worst paid",
      kicker: "Lesson 01 of 05 / Pricing", title: "Your price isn't your skill.",
      body: `${first}, here's something most pricing advice won't tell you.\n\nI've had big retainers that needed a second person and half my week. I've had small ones that take a few hours a month and have run for years.\n\nPer hour, the small ones paid me more. Every time I've done the maths, the client I thought was my best one wasn't.\n\nTake two made-up retainers. One is £6,000 a month and eats 12 days. The other is £1,500 and takes one. The big one pays £500 a day. The small one pays £1,500.\n\nIt's time in, money out.\n\n${c && c.gap > 0 ? `You ran the numbers yesterday. You're charging £${c.now.toLocaleString("en-GB")} a month for work the formula prices at £${c.price.toLocaleString("en-GB")}. That's £${(c.gap * 12).toLocaleString("en-GB")} a year you're not charging for.${c.hours ? ` Or put the way that matters: right now an hour of your time pays you £${c.hnow}. At your price, the same hour pays £${c.hprice}.` : ""}\n\n` : ""}Your price isn't set by how good you are. It's set by the result the client believes you can deliver, and whether they can afford to pay for it.\n\nIf you just learned to use a camera, you're not getting £10k months, and you shouldn't. But if you've been at this a few years and you're still hovering around £5k months, skill isn't the problem. How you communicate it is.\n\nToday: open the calculator and run one real client through it. Look at the gap between your floor and your price. That gap is what you've been leaving on the table.\n\nJosh`,
      cta: "Open the calculator", url: SITE + "/pricing-kit/kit#calc"
    }),
    (first) => ({
      subject: "Sell the result, not the hours",
      kicker: "Lesson 02 of 05 / Offer", title: "Sell the result, not the hours.",
      body: `${first}, nobody wakes up wanting four videos a month.\n\nThey want people to notice them. They want the phone to ring. They want the launch to land. The videos are how you get them there.\n\nWhen you sell hours or deliverables, you get compared on price. When you sell the result, you get compared on whether you can deliver it, and the price follows.\n\nSo rewrite your offer around three things:\n1. Who it's for, specifically.\n2. The result they get, in their words.\n3. What's included, last, as the proof you can deliver.\n\nAnd make it monthly. Project work keeps you on the hamster wheel. Retainers give you a floor every month.\n\nThe honest part: the more of the result you own, the more it's worth. Owning a result takes a stack of skills (strategy, production, editing, copy, ads, reporting) that used to need a team. It's never been easier to stack them yourself. AI now does a lot of what a second person would have done. Own more of the result, without adding more of your hours.\n\nJosh`,
      cta: "See the ladder", url: SITE + "/pricing-kit/kit"
    }),
    (first) => ({
      subject: "Diagnose, then prescribe",
      kicker: "Lesson 03 of 05 / Pitch", title: "Diagnose, then prescribe.",
      body: `${first}, the fastest way to lose a good client is to send a price list.\n\nA doctor doesn't hand you a menu. They ask questions, find the problem, then tell you what you need. You don't haggle, because it's a prescription, not a quote.\n\nSell the same way. On the call, ask:\n• What are you selling, and what's a new customer worth?\n• What's working, and what isn't?\n• If this went perfectly, what would be different in 90 days?\n\nThen prescribe. Three options, the middle one is the one you want. Say the number and stop talking.\n\nIt does two things: it reduces the guesswork, and it builds the emotional buy-in. They buy logically and emotionally, which is how people actually buy.\n\nJosh`,
      cta: "Read: saying the number", url: SITE + "/pricing-kit/kit"
    }),
    (first) => ({
      subject: "Stop being the hired tripod",
      kicker: "Lesson 04 of 05 / Positioning", title: "Stop being the hired tripod.",
      body: `${first}, if a client could swap you for the next person on Instagram and get the same thing, you're a hired tripod. You'll be paid like one.\n\nThe way out isn't a better showreel. It's owning your expertise: being clear on who you're the leader for, and saying it everywhere.\n\nNot "filmmaker for brands". Something like: "I make content for independent food brands that turns followers into customers." Narrow feels scary. It's what lets you charge more, because to that client, you're the obvious choice.\n\nThen add leverage. You win on expertise × leverage, not as a service provider. Expertise without leverage burns you out. Leverage without expertise makes you a commodity. The expert who owns the result and lets agents carry the work is the one who wins.\n\nToday: write your one line. Who you're for, and the result you get them. Put it in your bio. Watch who it pulls in.\n\nJosh`,
      cta: "Score your Core Four", url: SITE + "/score"
    }),
    (first, c) => ({
      subject: "The number you're scared to say",
      kicker: "Lesson 05 of 05 / Belief", title: "The number you're scared to say.",
      body: `${first}, last one.\n\nYou can know all of this and still quote low. Pricing isn't a maths problem. It's a belief problem. The number you're scared to say out loud is usually the right one.\n\n${c && c.price ? `For you, that number is £${c.price.toLocaleString("en-GB")} a month. Say it out loud once today.\n\n` : ""}Josh Gore went from £500 shoots to £5,000 a month retainers, then landed a room of 100 of his ideal clients. He didn't get better at filming. He stopped thinking like a freelancer and started acting like the expert he already was.\n\nAnd start from the life, not the business. Decide the constraint first: how many hours you'll work, what's protected for your health and your family. Mine is four-hour days, building toward a multi seven-figure business inside them. Yours doesn't have to be seven figures. A £20k to £50k a month agency that doesn't own you is a great business, and it's closer than you think. The constraint is what forces you to charge like the expert and build leverage, because selling hours stops being an option.\n\nThat's what the 90 days are for. Money, expertise and capacity: we fix the offer, the price and the pitch, and we work on the person who has to say the number, with a daily ritual to get you back to full power. It's £697 for the founding cohort. After 31 December the price is £1,497, and the 14-day cash sprint opens the day you join. Guarantee: do the work, and if you haven't made back the £697 by day 90, your seat in the next cohort is free.\n\n${open() ? "Doors close 31 December." : "Doors for January have closed. Reply to this email and I'll tell you when the next round opens."}\n\nJosh`,
      cta: open() ? "Join for £697" : null, url: open() ? SITE + "/90-days#join" : ""
    })
  ],
  // Sent by api/course.js to kit subscribers who haven't applied, in the run-up to the close.
  closing: [
    (first) => ({
      subject: "Five days left for January",
      kicker: "90 days / Closing soon", title: "Five days left.",
      body: `${first}, doors for the founding cohort close on 31 December.\n\nIf you're undercharging, overbooked or running on empty, the 90 days is built for you. Money, expertise and capacity, with a daily ritual so you stop paying for the business with your health and your people.\n\nIt's £697, or 3 payments of £247. After 31 December the same programme costs £1,497. Join today and the 14-day cash sprint opens straight away, so you can start earning it back before we begin on 1 January.\n\nJosh`,
      cta: "Join for £697", url: SITE + "/90-days#join"
    }),
    (first) => ({
      subject: "Last day tomorrow",
      kicker: "90 days / Final call", title: "Last chance.",
      body: `${first}, doors close tomorrow night. After that the founding price is gone and it costs £1,497.\n\nIf you've been thinking about it, join today and start the cash sprint tonight. If it isn't for you, no problem, the kit is yours to keep.\n\nJosh`,
      cta: "Join for £697", url: SITE + "/90-days#join"
    })
  ],
  // Sent to applicants two days after applying, if they're still on the list.
  applicantNudge: (first) => ({
    subject: "Booked your call yet?",
    kicker: "Locked In Dept. / Your call", title: "Pick a time.",
    body: `${first}, your application is in. The next step is a 30-minute call with me.\n\nIf you've already booked, ignore this. If not, grab a time here and we'll go from there.\n\nJosh`,
    cta: "Book your call", url: SITE + "/book"
  }),
  isOpen: open,
  withPs
};
