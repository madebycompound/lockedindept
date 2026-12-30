// Lets the coach invite a member to the app from inside the app.
// Checks the caller is logged in as the coach, then sends the same branded invite a purchase sends.
const COACHES = ["info@madebycompound.com"];
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const url = process.env.SUPABASE_URL || "https://pqsgymxddtrmzpcawzxi.supabase.co";
  const anon = process.env.SUPABASE_ANON_KEY || "sb_publishable_wBq1dszXPJ2CZzqkQIRXTA_hXE3b3zI";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const token = (req.headers.authorization || "").replace(/^Bearer /, "");
  if (!token) return res.status(401).json({ error: "log in first" });
  let me = null;
  try { const u = await fetch(url + "/auth/v1/user", { headers: { apikey: anon, authorization: "Bearer " + token } }); me = u.ok ? await u.json() : null; } catch (e) {}
  if (!me || !me.id) return res.status(401).json({ error: "log in first" });
  if (COACHES.indexOf(String(me.email || "").toLowerCase()) < 0) return res.status(403).json({ error: "coach only" });
  const b = req.body || {};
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
};
