// Vercel cron (see vercel.json): runs daily at 09:00 UTC.
// Sunday: every active member gets their week back, wins first, then the prompt to plan the next one.
// Monday: anyone who has not planned the new week in the app gets one nudge.
// Needs SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, CRON_SECRET in Vercel.
const { send, weekKey } = require("./_mail");
const SITE = "https://lockedindept.com";
const gbp = n => "£" + Math.round(+n || 0).toLocaleString("en-GB");

module.exports = async (req, res) => {
  const auth = req.headers.authorization || "", q = req.query || {};
  // Vercel cron sends the secret as a bearer header. To run it by hand: /api/remind?force=1&key=<CRON_SECRET>&to=<your email>&day=0
  if (process.env.CRON_SECRET && auth !== "Bearer " + process.env.CRON_SECRET && q.key !== process.env.CRON_SECRET) return res.status(401).json({ error: "no" });
  const url = process.env.SUPABASE_URL || "https://pqsgymxddtrmzpcawzxi.supabase.co", key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return res.status(503).json({ error: "SUPABASE_SERVICE_ROLE_KEY not set" });
  const force = q.force === "1", only = (q.to || "").toLowerCase();
  const day = force && q.day != null ? +q.day : new Date().getUTCDay(); // 0 Sun, 1 Mon
  if (day !== 0 && day !== 1) return res.status(200).json({ skipped: "not Sunday or Monday" });

  const r = await fetch(url + "/rest/v1/member_state?select=user_id,email,state", { headers: { apikey: key, authorization: "Bearer " + key } });
  const rows = await r.json(); const wk = weekKey(), today = new Date().toISOString().slice(0, 10); const sent = [];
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
  return res.status(200).json({ week: wk, day, sent });
};
