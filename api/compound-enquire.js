// Enquiry form for the Compound site. Lives in this project so it can use the email key already set here.
// Only accepts requests from the Compound site.
const ALLOWED = ["https://madebycompound.com", "https://www.madebycompound.com", "https://compound-site-ten.vercel.app"];
const TO = process.env.ENQUIRY_TO || "info@madebycompound.com";
const FROM = process.env.ENQUIRY_FROM || "Compound enquiries <hello@lockedindept.com>";
const clean = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim().slice(0, n);
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

module.exports = async (req, res) => {
  const origin = req.headers.origin || "";
  if (ALLOWED.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Max-Age", "86400");
  }
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") { res.setHeader("Allow", "POST, OPTIONS"); return res.status(405).json({ error: "POST only" }); }
  if (!ALLOWED.includes(origin)) return res.status(403).json({ error: "Not allowed." });

  let b = req.body; if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } } b = b || {};
  if (clean(b.company_url, 200)) return res.status(200).json({ ok: true }); // bots fill the hidden field
  const name = clean(b.name, 120), email = clean(b.email, 200), phone = clean(b.phone, 40), role = clean(Array.isArray(b.role) ? b.role.join(", ") : b.role, 80), business = clean(b.business, 300), sells = clean(b.sells || b.revenue, 300), goal = clean(b.goal, 4000);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "Name and a valid email are needed." });
  const key = process.env.RESEND_API_KEY; if (!key) return res.status(500).json({ error: "Email is not set up." });

  const rows = [["Name", name], ["Email", email], ["Phone", phone], ["Role", role], ["Business", business], ["Sells", sells], ["Coming up", goal]];
  const html = `<table cellpadding="8" style="font:15px/1.5 Helvetica,Arial,sans-serif;border-collapse:collapse">${rows.map(r => `<tr><td style="vertical-align:top;color:#777;border-bottom:1px solid #eee">${r[0]}</td><td style="border-bottom:1px solid #eee;white-space:pre-wrap">${esc(r[1]) || "-"}</td></tr>`).join("")}</table>`;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { authorization: "Bearer " + key, "content-type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [TO], reply_to: email, subject: "New enquiry: " + name + (business ? " / " + business.slice(0, 60) : ""), html, text: rows.map(r => r[0] + ": " + r[1]).join("\n") })
    });
    if (!r.ok) return res.status(502).json({ error: "Could not send." });
    return res.status(200).json({ ok: true });
  } catch (e) { return res.status(502).json({ error: "Could not send." }); }
};
