// Cloudflare R2 over its S3 API, with request signing done here so the project needs no extra packages.
// Used by compound-files.js for the client review portal's uploads and playback links.
const crypto = require("crypto");
const enc = s => encodeURIComponent(s).replace(/[!'()*]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase());
const hmac = (k, s) => crypto.createHmac("sha256", k).update(s).digest();
const sha = s => crypto.createHash("sha256").update(s).digest("hex");

function config() {
  const a = process.env.R2_ACCOUNT_ID, key = process.env.R2_ACCESS_KEY_ID, secret = process.env.R2_SECRET_ACCESS_KEY;
  if (!key || !secret || !(a || process.env.R2_ENDPOINT_HOST)) return null;
  return { host: process.env.R2_ENDPOINT_HOST || a + ".r2.cloudflarestorage.com", scheme: process.env.R2_SCHEME || "https", key, secret, bucket: process.env.R2_BUCKET || "compound-review", region: process.env.R2_REGION || "auto" };
}
const stamp = d => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
const path = (c, key) => "/" + c.bucket + (key ? "/" + key.split("/").map(enc).join("/") : "");
const cq = q => Object.keys(q).map(k => [enc(k), enc(String(q[k]))]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).map(p => p[0] + "=" + p[1]).join("&");
function sigKey(c, date) { return hmac(hmac(hmac(hmac("AWS4" + c.secret, date), c.region), "s3"), "aws4_request"); }

// A link the browser can use directly for one object and one method, valid for `expires` seconds.
function presign(c, method, key, query, expires, now) {
  const t = stamp(now || new Date()), date = t.slice(0, 8), scope = date + "/" + c.region + "/s3/aws4_request";
  const q = Object.assign({}, query, { "X-Amz-Algorithm": "AWS4-HMAC-SHA256", "X-Amz-Credential": c.key + "/" + scope, "X-Amz-Date": t, "X-Amz-Expires": String(expires), "X-Amz-SignedHeaders": "host" });
  const p = path(c, key), qs = cq(q);
  const canon = [method, p, qs, "host:" + c.host + "\n", "host", "UNSIGNED-PAYLOAD"].join("\n");
  const sig = hmac(sigKey(c, date), ["AWS4-HMAC-SHA256", t, scope, sha(canon)].join("\n")).toString("hex");
  return c.scheme + "://" + c.host + p + "?" + qs + "&X-Amz-Signature=" + sig;
}

// The headers for a request this server sends itself.
function signHeaders(c, method, key, query, body, extra, now) {
  const t = stamp(now || new Date()), date = t.slice(0, 8), scope = date + "/" + c.region + "/s3/aws4_request";
  const h = Object.assign({ host: c.host, "x-amz-content-sha256": sha(body || ""), "x-amz-date": t }, extra || {});
  const names = Object.keys(h).map(k => k.toLowerCase()).sort();
  const low = {}; Object.keys(h).forEach(k => { low[k.toLowerCase()] = String(h[k]).trim(); });
  const canon = [method, path(c, key), cq(query || {}), names.map(n => n + ":" + low[n] + "\n").join(""), names.join(";"), low["x-amz-content-sha256"]].join("\n");
  const sig = hmac(sigKey(c, date), ["AWS4-HMAC-SHA256", t, scope, sha(canon)].join("\n")).toString("hex");
  low.authorization = "AWS4-HMAC-SHA256 Credential=" + c.key + "/" + scope + ", SignedHeaders=" + names.join(";") + ", Signature=" + sig;
  return low;
}
async function call(c, method, key, query, body, extra) {
  const h = signHeaders(c, method, key, query, body, extra); delete h.host;
  const qs = cq(query || {});
  const r = await fetch(c.scheme + "://" + c.host + path(c, key) + (qs ? "?" + qs : ""), { method, headers: h, body: body || undefined });
  return { ok: r.ok, status: r.status, text: await r.text() };
}
const tag = (xml, name) => { const m = new RegExp("<" + name + ">([\\s\\S]*?)</" + name + ">").exec(xml); return m ? m[1] : null; };
const xesc = s => String(s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

async function createUpload(c, key, type) {
  const r = await call(c, "POST", key, { uploads: "" }, "", { "content-type": type || "application/octet-stream" });
  const id = r.ok ? tag(r.text, "UploadId") : null; if (!id) throw new Error("Storage would not start the upload (" + r.status + ").");
  return id;
}
async function listParts(c, key, uploadId) {
  const parts = []; let marker = "0";
  for (let i = 0; i < 20; i++) {
    const r = await call(c, "GET", key, { uploadId, "part-number-marker": marker, "max-parts": "1000" });
    if (!r.ok) throw new Error("Storage could not list the upload (" + r.status + ").");
    r.text.replace(/<Part>([\s\S]*?)<\/Part>/g, (m, x) => { parts.push({ n: parseInt(tag(x, "PartNumber"), 10), etag: (tag(x, "ETag") || "").replace(/&quot;|&#34;|"/g, ""), size: parseInt(tag(x, "Size"), 10) || 0 }); return m; });
    if (tag(r.text, "IsTruncated") !== "true") break;
    marker = tag(r.text, "NextPartNumberMarker") || String(parts.length);
  }
  return parts.sort((a, b) => a.n - b.n);
}
async function completeUpload(c, key, uploadId, parts) {
  const body = "<CompleteMultipartUpload>" + parts.map(p => "<Part><PartNumber>" + p.n + "</PartNumber><ETag>\"" + p.etag + "\"</ETag></Part>").join("") + "</CompleteMultipartUpload>";
  const r = await call(c, "POST", key, { uploadId }, body, { "content-type": "application/xml" });
  if (!r.ok || /<Error>/.test(r.text)) throw new Error("Storage could not finish the upload (" + r.status + ").");
}
const abortUpload = (c, key, uploadId) => call(c, "DELETE", key, { uploadId });
const remove = (c, key) => call(c, "DELETE", key, {});
// Lets the studio page send file parts straight from the browser to the bucket.
async function setCors(c, origins) {
  const body = "<CORSConfiguration><CORSRule>" + origins.map(o => "<AllowedOrigin>" + xesc(o) + "</AllowedOrigin>").join("") +
    "<AllowedMethod>PUT</AllowedMethod><AllowedMethod>GET</AllowedMethod><AllowedMethod>HEAD</AllowedMethod><AllowedHeader>*</AllowedHeader><ExposeHeader>ETag</ExposeHeader><MaxAgeSeconds>3600</MaxAgeSeconds></CORSRule></CORSConfiguration>";
  const r = await call(c, "PUT", "", { cors: "" }, body, { "content-type": "application/xml", "content-md5": crypto.createHash("md5").update(body).digest("base64") });
  return r.ok;
}
module.exports = { config, presign, signHeaders, createUpload, listParts, completeUpload, abortUpload, remove, setCors };
