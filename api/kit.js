// Opt-ins. The 90 Day Planner (list: "planner", note starts "PLANNER") gets one email with a link back to the planner.
// Retainer Pricing Kit opt-in: saves the lead (note starts "KIT"), sends the kit email now.
// Lessons 1 to 5 follow from api/course.js. Email needs RESEND_API_KEY; the save works without it.
const crypto = require("crypto");
const { send } = require("./_mail");
const course = require("./_course");
const workshop = require("./_workshop");
const clean = (s, n) => String(s || "").replace(/\s+/g, " ").trim().slice(0, n);
const token = id => crypto.createHmac("sha256", process.env.CRON_SECRET || process.env.UNSUB_SECRET || "lid-unsub").update(id).digest("hex").slice(0, 24);
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const trap = !!b.lid_trap; // hidden trap field. It used to be called "company" and browser autofill filled it, which silently dropped real signups. A tripped trap is now saved and flagged, never dropped; it just gets no email.
  if (b.action === "calc") return saveCalc(b, res);
  const name = clean(b.name, 80), email = clean(b.email, 200).toLowerCase(), handle = clean(b.handle, 80).replace(/^@/, "");
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ error: "Add your name and a valid email." });
  const id = crypto.randomUUID(), ws = b.list === "workshop", pl = b.list === "planner"; // workshop and planner signups share this endpoint
  const url = process.env.SUPABASE_URL || "https://pqsgymxddtrmzpcawzxi.supabase.co";
  const anon = process.env.SUPABASE_ANON_KEY || "sb_publishable_wBq1dszXPJ2CZzqkQIRXTA_hXE3b3zI";
  let mailed = false, mailNote = "Mail: not sent";
  if (trap) mailNote = "Mail: not sent\nFlag: hidden field was filled, possible bot";
  else try {
    const first = name.split(" ")[0];
    const unsub = `https://lockedindept.com/api/course?unsub=${id}&t=${token(id)}`;
    const [nowMail, later] = ws ? workshop.onSignup(first, Date.now()) : pl ? [plannerMail(first, id), null] : [course.kit(first), null];
    await send(Object.assign({ to: email }, nowMail, { unsub }));
    mailed = true; mailNote = "Mail: accepted";
    if (later) await send(Object.assign({ to: email }, later, { unsub })).catch(() => {}); // the 15-minute reminder, scheduled with the email service
  } catch (e) { mailNote = "Mail: FAILED " + clean(e.message, 160); }
  let saved = false;
  try {
    const r = await fetch(url + "/rest/v1/leads", { method: "POST",
      headers: { apikey: anon, authorization: "Bearer " + anon, "content-type": "application/json", prefer: "return=minimal" },
      body: JSON.stringify({ id, email, handle: handle || null, note: `${ws ? "WORKSHOP / Make 2027 your most consistent year / 30 Dec" : pl ? "PLANNER / The 90 Day Planner" : "KIT / Retainer Pricing Kit"}\nName: ${name}\nSource: ${clean(b.source, 120) || "-"}\n${mailNote}` }) });
    saved = r.ok;
  } catch (e) {}
  if (!saved && !mailed) return res.status(502).json({ error: "Something went wrong. Try again in a minute." });
  return res.status(200).json({ ok: true, id: saved ? id : null, t: saved ? token(id) : null });
};
// The one email a planner sign-up gets: a link that opens the planner without asking for the email again.
function plannerMail(first, id) {
  const live = Date.now() < Date.UTC(2026, 11, 30, 11, 0);
  return { subject: "Your 90 Day Planner", kicker: "Free / The 90 Day Planner", title: "Your planner.",
    body: `${first}, here's your 90 Day Planner.\n\nEleven questions, about four minutes. It works out the month you can count on, three ways to get there, and thirteen weeks with one money move in each.\n\nYour plan is saved on the phone or computer you build it on, so open it where you'll want to keep it.${live ? "\n\nOne more thing. I'm running a free live session on Wednesday 30 December at 11am UK, where we work on these plans together. Save a seat at https://lockedindept.com/workshop" : ""}\n\nJosh`,
    cta: "Open the planner", url: `https://lockedindept.com/planner?k=${id}&t=${token(id)}`, why: "you asked for the 90 Day Planner at lockedindept.com" };
}
// Calculator numbers: replaces the "Calc:" line on the lead. Needs SUPABASE_SERVICE_ROLE_KEY (anon can't update leads).
async function saveCalc(b, res) {
  const id = String(b.id || ""), c = b.calc || {}, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!/^[0-9a-f-]{36}$/i.test(id) || b.t !== token(id)) return res.status(400).json({ error: "bad id" });
  if (!key) return res.status(503).json({ error: "not configured" });
  const n = k => Math.max(0, Math.min(1e6, Math.round(+c[k] || 0)));
  const line = `Calc: now=${n("now")} price=${n("price")} floor=${n("floor")} gap=${n("gap")} day=${n("day")} hours=${n("hours")} hnow=${n("hnow")} hprice=${n("hprice")}`;
  const url = process.env.SUPABASE_URL || "https://pqsgymxddtrmzpcawzxi.supabase.co", H = { apikey: key, authorization: "Bearer " + key, "content-type": "application/json" };
  const g = await fetch(`${url}/rest/v1/leads?id=eq.${id}&select=note`, { headers: H }); const row = g.ok ? (await g.json())[0] : null;
  if (!row) return res.status(404).json({ error: "not found" });
  const note = (row.note || "").split("\n").filter(l => !l.startsWith("Calc: ")).concat(line).join("\n");
  await fetch(`${url}/rest/v1/leads?id=eq.${id}`, { method: "PATCH", headers: H, body: JSON.stringify({ note }) });
  return res.status(200).json({ ok: true });
}
module.exports.token = token;
