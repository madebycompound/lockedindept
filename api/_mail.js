// Shared: branded email shell + send via Resend. Needs RESEND_API_KEY in Vercel.
const FROM = "Locked In Dept. <hello@lockedindept.com>";
function esc(s) { return String(s || "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])); }
function shell({ kicker, title, body, cta, url, unsub, ps, psUrl, why }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#ECEBE7;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ECEBE7;"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ECEBE7;border:1px solid #0B0B0B;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#0B0B0B;">
<tr><td style="padding:14px 24px;border-bottom:1px solid #0B0B0B;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap;">Locked In Dept.</td><td align="right" style="font-size:11px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap;">${esc(kicker)}</td></tr></table></td></tr>
<tr><td style="padding:40px 24px 8px;"><div style="font-size:44px;line-height:.95;font-weight:800;letter-spacing:-1.5px;text-transform:uppercase;">${esc(title)}</div></td></tr>
<tr><td style="padding:16px 24px 32px;font-size:17px;line-height:1.5;white-space:pre-line;">${esc(body)}</td></tr>
${cta ? `<tr><td style="padding:0 24px 40px;"><a href="${url}" style="display:block;background:#0B0B0B;color:#ECEBE7;text-decoration:none;padding:18px 24px;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;">${esc(cta)} &nbsp;→</a></td></tr>` : ""}
${ps ? `<tr><td style="padding:0 24px 40px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0B0B0B;"><tr><td style="padding:20px 22px 22px;"><div style="font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#E8FF2A;">The 90 Days / Starts 1 January</div><div style="padding-top:10px;font-size:15px;line-height:1.5;color:#ECEBE7;">${esc(ps)}</div><div style="padding-top:14px;"><a href="${psUrl}" style="color:#E8FF2A;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;text-decoration:underline;">See the 90 days &nbsp;→</a></div></td></tr></table></td></tr>` : ""}
<tr><td style="padding:14px 24px;border-top:1px solid #0B0B0B;font-size:11px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;">Independent culture / 001</td></tr>
${unsub ? `<tr><td style="padding:12px 24px 16px;font-size:11px;line-height:1.5;color:#6B6A66;">You're getting this because ${esc(why || "you asked for the Retainer Pricing Kit at lockedindept.com")}. <a href="${unsub}" style="color:#6B6A66;">Unsubscribe</a>.</td></tr>` : ""}
</table></td></tr></table></body></html>`;
}
async function send({ to, subject, ...rest }) {
  const key = process.env.RESEND_API_KEY; if (!key) throw new Error("RESEND_API_KEY not set");
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: "Bearer " + key, "content-type": "application/json" }, body: JSON.stringify(Object.assign({ from: FROM, reply_to: "info@madebycompound.com", to: [to], subject, html: shell(rest) }, rest.at ? { scheduled_at: rest.at } : {}, rest.unsub ? { headers: { "List-Unsubscribe": "<" + rest.unsub + ">", "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } } : {})) });
  if (!r.ok) throw new Error("Resend " + r.status + " " + await r.text());
  return r.json();
}
// What happened to an email after the service accepted it: delivered, bounced, complained, suppressed and so on.
async function status(id) {
  try {
    const r = await fetch("https://api.resend.com/emails/" + id, { headers: { authorization: "Bearer " + process.env.RESEND_API_KEY } });
    if (!r.ok) return "status check " + r.status;
    return (await r.json()).last_event || "unknown";
  } catch (e) { return "status check failed"; }
}
function weekKey(d) { const x = new Date(d || Date.now()); x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7)); return x.toISOString().slice(0, 10); }
module.exports = { send, shell, weekKey, status };
