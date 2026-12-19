// Client review portal on the Compound site: uploaded cuts.
// Studio (signed in as the studio account): start an upload, finish it, cancel it, delete files.
// Client (holding a project's private link): get a time-limited link to play or download one cut.
// Files sit in a private Cloudflare R2 bucket. The browser sends file parts straight to the bucket;
// this function only hands out short-lived links, so no film data passes through it.
const crypto = require("crypto");
const r2 = require("./_r2");
const ALLOWED = ["https://madebycompound.com", "https://www.madebycompound.com", "https://compound-site-ten.vercel.app", "https://compound-site-git-client-review-portal-locked-in-dept.vercel.app"];
const PREVIEW = /^https:\/\/compound-site-[a-z0-9-]+\.vercel\.app$/;
const SB = process.env.SUPABASE_URL || "https://pqsgymxddtrmzpcawzxi.supabase.co";
const ANON = process.env.SUPABASE_ANON_KEY || "sb_publishable_wBq1dszXPJ2CZzqkQIRXTA_hXE3b3zI";
const KEY = /^cuts\/[0-9a-f-]{36}\/[A-Za-z0-9._-]{1,180}$/;
const MAX = 20 * 1024 * 1024 * 1024, PART = 16 * 1024 * 1024;
let corsSet = false;

async function isStudio(req) {
  const t = (req.headers.authorization || "").replace(/^Bearer /, ""); if (!t) return false;
  try {
    const r = await fetch(SB + "/rest/v1/rpc/cp_is_admin", { method: "POST", headers: { apikey: ANON, authorization: "Bearer " + t, "content-type": "application/json" }, body: "{}" });
    return r.ok && (await r.json()) === true;
  } catch (e) { return false; }
}
function safeName(n) {
  n = String(n || "file").normalize("NFKD").replace(/[^\x20-\x7e]/g, "").replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^[-.]+|-+$/g, "").slice(-120);
  return n || "file";
}

module.exports = async (req, res) => {
  const origin = req.headers.origin || "", ok = ALLOWED.includes(origin) || PREVIEW.test(origin);
  if (ok) {
    res.setHeader("Access-Control-Allow-Origin", origin); res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS"); res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization"); res.setHeader("Access-Control-Max-Age", "86400");
  }
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") { res.setHeader("Allow", "POST, OPTIONS"); return res.status(405).json({ error: "POST only" }); }
  if (!ok) return res.status(403).json({ error: "Not allowed." });
  let b = req.body; if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } } b = b || {};
  const c = r2.config();
  if (!c) return res.status(503).json({ error: "File storage is not connected yet. Paste a link for now.", setup: true });

  try {
    // Client: a link to play a cut and a link to download it, both valid for 12 hours.
    if (b.action === "get") {
      const token = String(b.token || ""), id = String(b.version || "");
      if (!/^[0-9a-f]{32,64}$/.test(token) || !/^[0-9a-f-]{36}$/.test(id)) return res.status(400).json({ error: "Bad request." });
      const r = await fetch(SB + "/rest/v1/rpc/cp_portal", { method: "POST", headers: { apikey: ANON, authorization: "Bearer " + ANON, "content-type": "application/json" }, body: JSON.stringify({ p_token: token }) });
      const p = r.ok ? await r.json() : null; let v = null;
      if (p) (p.deliverables || []).forEach(d => d.versions.forEach(x => { if (x.id === id) v = x; }));
      if (!v || !v.file_key || !KEY.test(v.file_key)) return res.status(404).json({ error: "File not found." });
      const name = safeName(v.file_name || v.file_key.split("/").pop());
      return res.status(200).json({ play: r2.presign(c, "GET", v.file_key, {}, 43200), download: r2.presign(c, "GET", v.file_key, { "response-content-disposition": 'attachment; filename="' + name + '"' }, 43200) });
    }

    if (!(await isStudio(req))) return res.status(403).json({ error: "Studio only." });

    if (b.action === "start") {
      const size = Number(b.size);
      if (!(size > 0) || size > MAX) return res.status(400).json({ error: "Files can be up to 20 GB." });
      if (!corsSet) { try { corsSet = await r2.setCors(c, ALLOWED); } catch (e) {} }
      const key = "cuts/" + crypto.randomUUID() + "/" + safeName(b.name);
      const type = /^[\w.+-]+\/[\w.+-]+$/.test(String(b.type || "")) ? b.type : "application/octet-stream";
      const uploadId = await r2.createUpload(c, key, type);
      const partSize = Math.max(PART, Math.ceil(size / 1000 / 1048576) * 1048576), count = Math.ceil(size / partSize), urls = [];
      for (let n = 1; n <= count; n++) urls.push(r2.presign(c, "PUT", key, { partNumber: String(n), uploadId }, 86400));
      return res.status(200).json({ key, uploadId, partSize, urls });
    }
    const key = String(b.key || ""), uploadId = String(b.uploadId || "");
    if (b.action === "complete") {
      if (!KEY.test(key) || !uploadId) return res.status(400).json({ error: "Bad request." });
      const parts = await r2.listParts(c, key, uploadId);
      const total = parts.reduce((s, p) => s + p.size, 0);
      if (!parts.length || (b.size && total !== Number(b.size))) return res.status(409).json({ error: "The upload is incomplete. Try it again." });
      await r2.completeUpload(c, key, uploadId, parts);
      return res.status(200).json({ ok: true, key, size: total });
    }
    if (b.action === "abort") {
      if (!KEY.test(key) || !uploadId) return res.status(400).json({ error: "Bad request." });
      await r2.abortUpload(c, key, uploadId); return res.status(200).json({ ok: true });
    }
    if (b.action === "delete") {
      const keys = (Array.isArray(b.keys) ? b.keys : []).filter(k => KEY.test(String(k))).slice(0, 100);
      for (const k of keys) await r2.remove(c, k);
      return res.status(200).json({ ok: true, deleted: keys.length });
    }
    return res.status(400).json({ error: "Unknown action." });
  } catch (e) { return res.status(502).json({ error: (e && e.message) || "Storage error." }); }
};
