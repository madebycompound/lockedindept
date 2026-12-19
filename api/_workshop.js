// The free end-of-year workshop: "Make 2027 your most consistent year". Wednesday 30 December 2026, 11:00 UK time.
// Signups come in through api/kit.js (list: "workshop") and are saved as leads whose note starts "WORKSHOP".
// The confirmation goes out on signup. The reminder and the replay email go out from the daily cron in api/course.js.
const SITE = "https://lockedindept.com";
// Set these when Josh supplies them. Until LIVE_URL is set the reminder is held, and until REPLAY_URL is set the replay email is held,
// so nobody is ever emailed a link that goes nowhere.
const LIVE_URL = "https://meet.google.com/nry-vjia-odr"; // Google Meet room. The same link is on /workshop/live.
const REPLAY_URL = ""; // where the recording can be watched
const WHY = "you saved a seat for the 30 December workshop at lockedindept.com";
const PITCH = "The 90 Days is where this plan gets done, with a daily plan in the app and a live call every Tuesday from 5 January. £697 until midnight on 31 December, then £1,497.";
module.exports = {
  LIVE_URL, REPLAY_URL,
  day: "2026-12-30", after: "2026-12-31",
  confirm: first => ({
    subject: "You're in. Wednesday 30 December, 11am",
    kicker: "Workshop / 30 December", title: "You're in.",
    body: `${first}, you've got a seat.\n\nMake 2027 your most consistent year.\nWednesday 30 December, 11am UK time. About an hour, live with me.\n\nIt's a working session, so bring something to write on. You'll leave with three things: what is really capping your business, one sentence that positions you as a brand and not a freelancer, and your first ninety days planned back to this week.\n\nI'll email the link on the morning. If you can't make it live, stay on the list and I'll send the replay. It comes down at midnight on the 31st.\n\nJosh`,
    cta: "Add it to your calendar", url: SITE + "/workshop/make-2027-consistent.ics", why: WHY
  }),
  reminder: first => ({
    subject: "Today at 11am: plan your first ninety days",
    kicker: "Workshop / Today", title: "Today. 11am.",
    body: `${first}, we start at 11am UK time. About an hour.\n\nBring something to write on, and one honest number: what a good month looked like for you this year.\n\nWe'll find what is capping you, write the sentence that gets you chosen and not compared, and plan your first ninety days of 2027.\n\nIf the button gives you trouble, the link and a dial-in number are at lockedindept.com/workshop/live\n\nSee you in there.\n\nJosh`,
    cta: "Join on Google Meet", url: LIVE_URL || SITE + "/workshop/live", why: WHY
  }),
  replay: first => ({
    subject: "The replay, and the last day at £697",
    kicker: "Workshop / Replay", title: "Here's the replay.",
    body: `${first}, the recording of yesterday's session is up until midnight tonight.\n\nIf you were there, the plan you wrote is only worth anything if week one happens. Put the first move in your diary before you close this email.\n\nIf you missed it, give it the hour. You'll finish with your first ninety days planned.\n\nJosh`,
    cta: "Watch the replay", url: REPLAY_URL, why: WHY, ps: PITCH, psUrl: SITE + "/90-days"
  })
};
