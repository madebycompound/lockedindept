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
const START = Date.UTC(2026, 11, 30, 11, 0), END = START + 36e5, SOON_AT = "2026-12-30T10:45:00Z";
const soon = first => ({
  subject: "We start in 15 minutes",
  kicker: "Workshop / 11am", title: "15 minutes.",
  body: `${first}, we start at 11am UK time. Grab a pen and something to write on.\n\nThe room is open now.\n\nJosh`,
  cta: "Join on Google Meet", url: LIVE_URL || SITE + "/workshop/live", why: WHY, at: SOON_AT
});
// What a new signup gets, depending on when they sign up: [email to send now, email to schedule for 10:45 or null].
function onSignup(first, now) {
  const m = module.exports;
  if (now >= Date.UTC(2026, 11, 31) && now < Date.UTC(2027, 0, 1) && REPLAY_URL) return [m.replay(first), null];
  if (now >= END) return [{ subject: "You're on the list for the replay", kicker: "Workshop / Replay", title: "Replay's coming.",
    body: `${first}, the live session has finished. I'll send you the recording as soon as it's up. It stays up until midnight on 31 December.\n\nJosh`, why: WHY }, null];
  if (now >= Date.UTC(2026, 11, 30, 8, 0) && LIVE_URL) return [Object.assign(m.reminder(first), { subject: "You're in. It's today at 11am", title: "You're in. Today." }), now < Date.parse(SOON_AT) - 6e5 ? soon(first) : null];
  return [m.confirm(first), null];
}
module.exports = {
  LIVE_URL, REPLAY_URL, SOON_AT, soon, onSignup,
  day: "2026-12-30", after: "2026-12-31",
  confirm: first => ({
    subject: "You're in. Wednesday 30 December, 11am",
    kicker: "Workshop / 30 December", title: "You're in.",
    body: `${first}, you've got a seat.\n\nMake 2027 your most consistent year.\nWednesday 30 December, 11am UK time. About an hour, live with me.\n\nIt's a working session, so bring something to write on. You'll leave with three things: what is really capping your business, one sentence that positions you as a brand and not a freelancer, and your first ninety days planned back to this week.\n\nHere's the link to the room. Save it now:\n${LIVE_URL}\n\nI'll send it again on the morning.\n\nYour AI 90 Day Planner is ready now. Paste it into ChatGPT or Claude, answer eight questions and it drafts your first ninety days, so you arrive with something to work on:\n${SITE}/planner?open=1\n\nOne more reason to be there live: everyone in the room gets The Money Messages. Four messages, word for word, for the money already sitting in your business. It isn't in the replay.\n\nIf you can't make it live, stay on the list and I'll send the replay. It comes down at midnight on the 31st.\n\nJosh`,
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
