// Emails the other side when a private message is sent in the app.
// The app has already saved the message. This only sends the notification, and only for a message the caller wrote.
const { send } = require("./_mail");
const COACHES = ["info@madebycompound.com"];
const NOTIFY = "info@madebycompound.com";
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const url = process.env.SUPABASE_URL || "https://pqsgymxddtrmzpcawzxi.supabase.co";
  const anon = process.env.SUPABASE_ANON_KEY || "sb_publishable_wBq1dszXPJ2CZzqkQIRXTA_hXE3b3zI";
  // Login help, no login needed: a member who was invited but never opened the invite link cannot get a login code,
  // because their email was never confirmed. If that is the case for this email, confirm it so the code can be sent.
  // It only ever touches people who were invited (by the coach or by buying), and always answers the same way.
  if ((req.body || {}).unlock) {
    const em = String(req.body.unlock || "").trim().toLowerCase(), key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    try {
      if (key && /^\S+@\S+\.\S+$/.test(em) && em.length < 200) {
        const HA = { apikey: key, authorization: "Bearer " + key, "content-type": "application/json" };
        const r = await fetch(url + "/auth/v1/admin/users?per_page=1000", { headers: HA });
        const j = r.ok ? await r.json() : null, list = (j && (j.users || j)) || [];
        const x = (Array.isArray(list) ? list : []).find(v => String(v.email || "").toLowerCase() === em);
        if (x && x.invited_at && !x.email_confirmed_at) await fetch(url + "/auth/v1/admin/users/" + x.id, { method: "PUT", headers: HA, body: JSON.stringify({ email_confirm: true }) });
      }
    } catch (e) {}
    return res.status(200).json({ ok: true });
  }
  const token = (req.headers.authorization || "").replace(/^Bearer /, "");
  if (!token) return res.status(401).json({ error: "log in first" });
  const H = { apikey: anon, authorization: "Bearer " + token };
  const u = await fetch(url + "/auth/v1/user", { headers: H });
  const me = u.ok ? await u.json() : null;
  if (!me || !me.id) return res.status(401).json({ error: "log in first" });
  // The coach's list of everyone with a login, so the app can show who was invited and has not started.
  if ((req.body || {}).members) {
    if (COACHES.indexOf(String(me.email || "").toLowerCase()) < 0) return res.status(403).json({ error: "coach only" });
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!key) return res.status(500).json({ error: "The server key is missing." });
    try {
      const r = await fetch(url + "/auth/v1/admin/users?page=1&per_page=500", { headers: { apikey: key, authorization: "Bearer " + key } });
      if (!r.ok) return res.status(502).json({ error: "Could not load the list." });
      const j = await r.json(), list = Array.isArray(j) ? j : (j.users || []);
      return res.status(200).json({ ok: true, users: list.map(x => ({ id: x.id, email: x.email || "", name: (x.user_metadata && x.user_metadata.name) || "", invited_at: x.invited_at || x.created_at || null, last_sign_in_at: x.last_sign_in_at || null })) });
    } catch (e) { return res.status(502).json({ error: "Could not load the list." }); }
  }
  // The coach's sales and sign-ups list (kept in this route so the site stays within its function limit).
  if ((req.body || {}).leads) {
    if (COACHES.indexOf(String(me.email || "").toLowerCase()) < 0) return res.status(403).json({ error: "coach only" });
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!key) return res.status(500).json({ error: "The server key is missing." });
    try {
      const r = await fetch(url + "/rest/v1/leads?select=id,created_at,email,handle,total,lowest,note&order=created_at.desc&limit=1000", { headers: { apikey: key, authorization: "Bearer " + key } });
      if (!r.ok) return res.status(502).json({ error: "Could not load the list." });
      const rows = await r.json();
      return res.status(200).json({ ok: true, leads: (Array.isArray(rows) ? rows : []).map(x => ({ at: x.created_at, email: x.email || "", handle: x.handle || "", total: x.total, lowest: x.lowest || "", note: String(x.note || "").slice(0, 400) })) });
    } catch (e) { return res.status(502).json({ error: "Could not load the list." }); }
  }
  // The coach inviting a member from the app (kept in this route so the site stays within its function limit).
  if ((req.body || {}).invite) {
    if (COACHES.indexOf(String(me.email || "").toLowerCase()) < 0) return res.status(403).json({ error: "coach only" });
    const b = req.body.invite || {}, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const email = String(b.email || "").trim().toLowerCase().slice(0, 200), name = String(b.name || "").trim().slice(0, 80);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ error: "That email does not look right." });
    if (!key) return res.status(500).json({ error: "The server key is missing, so the invite could not be sent." });
    try {
      const r = await fetch(url + "/auth/v1/invite?redirect_to=" + encodeURIComponent("https://lockedindept.com/app/"), { method: "POST",
        headers: { apikey: key, authorization: "Bearer " + key, "content-type": "application/json" }, body: JSON.stringify({ email, data: { name, plan: "invited" } }) });
      if (r.ok) return res.status(200).json({ ok: true, email });
      if (r.status === 422) return res.status(200).json({ ok: true, already: true, email });
      return res.status(502).json({ error: "The invite was not sent. Try again." });
    } catch (e) { return res.status(502).json({ error: "The invite was not sent. Try again." }); }
  }
  const id = parseInt((req.body || {}).id, 10);
  if (!id) return res.status(400).json({ error: "id required" });
  // Read the message as the caller, so nobody can trigger an email about a message they cannot see.
  const r = await fetch(`${url}/rest/v1/member_messages?id=eq.${id}&select=id,member_id,from_coach,body,created_at`, { headers: H });
  const row = (r.ok ? await r.json() : [])[0];
  if (!row) return res.status(404).json({ error: "message not found" });
  const coach = COACHES.indexOf((me.email || "").toLowerCase()) > -1;
  if (row.from_coach !== coach || (!coach && row.member_id !== me.id)) return res.status(403).json({ error: "not your message" });
  if (Date.now() - Date.parse(row.created_at) > 10 * 60 * 1000) return res.status(200).json({ ok: true, skipped: "old" });
  const text = row.body.length > 600 ? row.body.slice(0, 600) + "..." : row.body;
  try {
    if (coach) {
      const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (!key) return res.status(503).json({ error: "SUPABASE_SERVICE_ROLE_KEY not set" });
      const m = await fetch(`${url}/auth/v1/admin/users/${row.member_id}`, { headers: { apikey: key, authorization: "Bearer " + key } });
      const member = m.ok ? await m.json() : null;
      if (!member || !member.email) return res.status(404).json({ error: "member not found" });
      await send({ to: member.email, subject: "Josh sent you a message", kicker: "Locked In Dept. / From Josh", title: "From Josh.", body: text, cta: "Reply in the app", url: "https://lockedindept.com/app" });
    } else {
      const p = await fetch(`${url}/rest/v1/room_profiles?user_id=eq.${me.id}&select=name`, { headers: H });
      const name = ((p.ok ? await p.json() : [])[0] || {}).name || me.email || "A member";
      await send({ to: NOTIFY, subject: `Message from ${name}`, kicker: "Locked In Dept. / Inbox", title: "New message.", body: `${name} wrote:\n\n${text}`, cta: "Open the inbox", url: "https://lockedindept.com/app" });
    }
    return res.status(200).json({ ok: true });
  } catch (e) { return res.status(502).json({ error: e.message }); }
};
