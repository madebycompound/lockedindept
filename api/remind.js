// Vercel cron (see vercel.json): runs daily at 09:00 UTC.
// Every day: the coach gets a short email naming any member who has gone quiet, has no plan, or lost a streak. Nothing is sent when nobody needs him.
// Sunday: every active member gets their week back, wins first, then the prompt to plan the next one.
// Monday: anyone who has not planned the new week in the app gets one nudge.
// Needs SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, CRON_SECRET in Vercel.
const { send, weekKey } = require("./_mail");
const SITE = "https://lockedindept.com";
const gbp = n => "£" + Math.round(+n || 0).toLocaleString("en-GB");
const COACHES = ["info@madebycompound.com"];
const ymd = d => d.toISOString().slice(0, 10);
const gapDays = (a, b) => Math.round((new Date(b + "T12:00:00Z") - new Date(a + "T12:00:00Z")) / 864e5);
// Same rules as the coach view. s: 3 urgent, 2 needs a nudge, 1 worth knowing.
function risk(A, today) {
  const out = []; if (!A || !A.start) return [{ t: "Not set up in the app", s: 2 }];
  if (A.start > today) return [];
  const days = A.days || {}, closed = Object.keys(days).filter(k => days[k] && days[k].closed).sort(), last = closed[closed.length - 1] || null;
  const gap = gapDays(last || A.start, today);
  if (!last && gap >= 2) out.push({ t: "never closed a day", s: 3 });
  else if (last && gap >= 4) out.push({ t: "quiet " + (gap - 1) + " days", s: 3 });
  else if (last && gap === 3) out.push({ t: "missed 2 days", s: 2 });
  const now = new Date(today + "T12:00:00Z"), di = (now.getUTCDay() + 6) % 7, mon = new Date(now); mon.setUTCDate(now.getUTCDate() - di);
  const w = (A.weeks || {})[ymd(mon)];
  if (!w && di >= 1) out.push({ t: "no plan this week", s: 2 });
  if (A.sum && A.sum.streak >= 5 && last && gap >= 3) out.push({ t: "lost a " + A.sum.streak + " day streak", s: 3 });
  return out;
}

module.exports = async (req, res) => {
  const auth = req.headers.authorization || "", q = req.query || {};
  // Vercel cron sends the secret as a bearer header. To run it by hand: /api/remind?force=1&key=<CRON_SECRET>&to=<your email>&day=0
  if (process.env.CRON_SECRET && auth !== "Bearer " + process.env.CRON_SECRET && q.key !== process.env.CRON_SECRET) return res.status(401).json({ error: "no" });
  const url = process.env.SUPABASE_URL || "https://pqsgymxddtrmzpcawzxi.supabase.co", key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return res.status(503).json({ error: "SUPABASE_SERVICE_ROLE_KEY not set" });
  const force = q.force === "1", only = (q.to || "").toLowerCase();
  const day = force && q.day != null ? +q.day : new Date().getUTCDay(); // 0 Sun, 1 Mon
  const H = { apikey: key, authorization: "Bearer " + key };
  const r = await fetch(url + "/rest/v1/member_state?select=user_id,email,state", { headers: H });
  const rows = await r.json(); const wk = weekKey(), today = new Date().toISOString().slice(0, 10); const sent = [];

  // Coach digest, every day.
  let digest = 0;
  try {
    const pr = await fetch(url + "/rest/v1/room_profiles?select=user_id,name", { headers: H }); const names = {};
    ((await pr.json()) || []).forEach(x => { names[x.user_id] = x.name; });
    const need = rows.filter(m => m.email && COACHES.indexOf(m.email.toLowerCase()) < 0)
      .map(m => ({ who: (m.state || {}).name || names[m.user_id] || m.email.split("@")[0], email: m.email, r: risk((m.state || {}).app, today) }))
      .filter(x => x.r.some(y => y.s >= 2)).sort((a, b) => Math.max(...b.r.map(y => y.s)) - Math.max(...a.r.map(y => y.s)));
    digest = need.length;
    if (need.length && (!only || COACHES.indexOf(only) > -1)) {
      await send({ to: COACHES[0], subject: need.length + (need.length === 1 ? " member needs" : " members need") + " you today",
        kicker: "Locked In Dept. / Coach", title: need.length === 1 ? "One to check on." : need.length + " to check on.",
        body: need.map(x => x.who + ": " + x.r.map(y => y.t).join(", ") + "\n" + x.email).join("\n\n") + "\n\nA two line message today is worth more than a long one next week.",
        cta: "Open the coach view", url: SITE + "/portal/coach" });
    }
  } catch (e) { console.error("digest", e.message); }
  if (day !== 0 && day !== 1) return res.status(200).json({ digest, skipped: "member emails only go on Sunday and Monday" });

  for (const m of rows) {
    const S = m.state || {}, A = S.app; if (!m.email || S.unsubscribed) continue;
    if (only && m.email.toLowerCase() !== only) continue;
    if (!A || !A.start || A.start > today) continue; // not set up yet, or their 90 days have not started
    const first = (S.name || "").split(" ")[0], hi = first ? first + ", " : "";
    try {
      if (day === 0) {
        const sum = A.sum && A.sum.week === wk ? A.sum : null;
        const wins = (A.wins || []).filter(w => w.k >= wk).map(w => w.t);
        let subject, title, body;
        if (sum) {
          const lines = ["Score " + sum.score + ".", sum.sessions[0] + " of " + sum.sessions[1] + " sessions.",
            gbp(sum.cashIn) + " collected" + (sum.target > 0 ? " against a target of " + gbp(sum.target) : "") + ".",
            sum.closed + (sum.closed === 1 ? " day" : " days") + " closed." + (sum.streak > 1 ? " Streak " + sum.streak + "." : "")];
          subject = wins.length ? "Your week: " + wins.length + (wins.length === 1 ? " win" : " wins") : "Your week in numbers";
          title = wins.length ? "Good week." : "Your week.";
          body = hi + "here is what you did this week.\n\n" + lines.join("\n") +
            (wins.length ? "\n\nWins:\n" + wins.map(w => "+ " + w).join("\n") : "") +
            "\n\nNone of that was luck. You did it. Now plan the next one: five cards, two minutes, and the week is decided before it starts.";
        } else {
          subject = "A new week starts tomorrow"; title = "New week.";
          body = hi + "nothing logged in the app this week. That week is gone and you cannot have it back. The next one is still yours. It starts with a two minute plan: five cards, and the week is decided before it begins.";
        }
        await send({ to: m.email, subject, kicker: "Locked In Dept. / The 90 Days", title, body, cta: "Open the app", url: SITE + "/app" });
        sent.push(m.email);
      } else if (!(A.weeks || {})[wk]) {
        await send({ to: m.email, subject: "Plan the week", kicker: "Locked In Dept. / The 90 Days", title: "Plan the week.",
          body: hi + "this week has no plan yet. Two minutes: pick your training days, your cash target and your one money move. Then the app puts the next thing in front of you every day.",
          cta: "Plan it now", url: SITE + "/app" });
        sent.push(m.email);
      }
    } catch (e) { console.error(m.email, e.message); }
  }
  return res.status(200).json({ week: wk, day, digest, sent });
};
