// Client review portal on the Compound site: emails Josh when a client approves a cut or sends changes.
// Lives in this project so it can use the email key already set here. The page sends only the project's
// link token and the deliverable id; everything in the email is read back from the database, so nobody
// can use this endpoint to send arbitrary text.
const ALLOWED = ["https://madebycompound.com", "https://www.madebycompound.com", "https://compound-site-ten.vercel.app"];
const PREVIEW = /^https:\/\/compound-site-[a-z0-9-]+\.vercel\.app$/;
const TO = process.env.ENQUIRY_TO || "info@madebycompound.com";
const FROM = process.env.REVIEW_FROM || "Compound reviews <hello@lockedindept.com>";
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const tc = s => { s = Math.max(0, Math.floor(Number(s) || 0)); const m = Math.floor(s / 60), r = s % 60; return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r; };

module.exports = async (req, res) => {
  const origin = req.headers.origin || "";
  const ok = ALLOWED.includes(origin) || PREVIEW.test(origin);
  if (ok) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Max-Age", "86400");
  }
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") { res.setHeader("Allow", "POST, OPTIONS"); return res.status(405).json({ error: "POST only" }); }
  if (!ok) return res.status(403).json({ error: "Not allowed." });

  let b = req.body; if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } } b = b || {};
  const token = String(b.token || ""), id = String(b.deliverable || "");
  if (!/^[0-9a-f]{32,64}$/.test(token) || !/^[0-9a-f-]{36}$/.test(id)) return res.status(400).json({ error: "Bad request." });
  const key = process.env.RESEND_API_KEY; if (!key) return res.status(500).json({ error: "Email is not set up." });

  const url = process.env.SUPABASE_URL || "https://pqsgymxddtrmzpcawzxi.supabase.co";
  const anon = process.env.SUPABASE_ANON_KEY || "sb_publishable_wBq1dszXPJ2CZzqkQIRXTA_hXE3b3zI";
  let p = null;
  try {
    const r = await fetch(url + "/rest/v1/rpc/cp_portal", { method: "POST", headers: { apikey: anon, authorization: "Bearer " + anon, "content-type": "application/json" }, body: JSON.stringify({ p_token: token }) });
    p = r.ok ? await r.json() : null;
  } catch (e) {}
  const d = p && (p.deliverables || []).find(x => x.id === id);
  if (!d || !["approved", "changes"].includes(d.status)) return res.status(404).json({ error: "Nothing to send." });
  const v = d.versions[d.versions.length - 1];
  const open = (v ? v.notes : []).filter(n => !n.done && !n.from_studio);
  const what = d.status === "approved" ? "approved" : "changes requested";
  const head = `${p.client} / ${p.title} / ${d.title}${v ? " V" + v.n : ""}`;
  const lines = d.status === "changes" ? open.map(n => `${n.t == null ? "--:--" : tc(n.t)}  ${n.author}: ${n.body}`) : [];
  const html = `<div style="font:15px/1.6 Helvetica,Arial,sans-serif;color:#111"><p style="color:#777;margin:0 0 6px">${esc(head)}</p><p style="font-size:22px;font-weight:700;margin:0 0 18px">${d.status === "approved" ? "Approved." : "Changes requested."}</p>${lines.length ? `<table cellpadding="8" style="border-collapse:collapse">${open.map(n => `<tr><td style="vertical-align:top;color:#777;border-bottom:1px solid #eee;white-space:nowrap">${n.t == null ? "" : tc(n.t)}</td><td style="border-bottom:1px solid #eee;white-space:pre-wrap">${esc(n.body)}<br><span style="color:#777">${esc(n.author)}</span></td></tr>`).join("")}</table>` : ""}<p style="margin:22px 0 0"><a href="https://madebycompound.com/studio/" style="color:#111">Open the studio</a></p></div>`;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { authorization: "Bearer " + key, "content-type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [TO], subject: `Review: ${d.title} ${what} (${p.client})`.slice(0, 180), html, text: [head, what, ...lines, "https://madebycompound.com/studio/"].join("\n") })
    });
    if (!r.ok) return res.status(502).json({ error: "Could not send." });
    return res.status(200).json({ ok: true });
  } catch (e) { return res.status(502).json({ error: "Could not send." }); }
};
