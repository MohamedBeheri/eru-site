#!/usr/bin/env node
/**
 * سيرفر الموقع — Node.js من غير أي مكتبات خارجية (مش محتاج npm install)
 *
 * التشغيل:   npm start            (أو: node server 8080)
 * للتطوير:   npm run dev          (بيعيد التشغيل لوحده لما تعدّل كود السيرفر)
 *
 * بيعمل إيه:
 *  - يعرض ملفات الموقع (index.html و assets و data) بس، وأي حاجة تانية ممنوعة
 *  - يضغط الملفات (Brotli أو Gzip) علشان الموقع يحمّل أسرع
 *  - ETag: المتصفح ما يحمّلش الملف تاني لو ما اتغيرش (304)
 *  - هيدرز أمان (CSP، nosniff، …)
 *  - API بصيغة JSON على /api (التفاصيل في server/api.js)
 *  - حد أقصى للطلبات على الـ API لكل جهاز
 *
 * متغيرات البيئة: PORT (الافتراضي 8080)، HOST (الافتراضي 127.0.0.1؛
 * خليه 0.0.0.0 لو عايز أجهزة تانية على الشبكة تفتح الموقع).
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const data = require('./data');
const api = require('./api');

const ROOT = data.ROOT;
const PORT = Number(process.env.PORT || process.argv[2] || 8080);
const HOST = process.env.HOST || '127.0.0.1';
const ALLOWED = [/^\/index\.html$/, /^\/assets\//, /^\/data\//, /^\/favicon\.ico$/];

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4'
};
const COMPRESSIBLE = /^(text\/|application\/json|image\/svg)/;

const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' blob: https://cdn.jsdelivr.net", // مكتبات تحميل الصفحة PDF (html2canvas وjsPDF) بتتحمّل عند الضغط بس
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob:",
    "connect-src 'self' https://ihgndsldsdsksbrhddzl.supabase.co",
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self'"
  ].join('; ')
};

const log = (...a) => console.log(new Date().toLocaleTimeString('en-GB'), ...a);

/* ---------- ضغط الملفات مع ذاكرة مؤقتة ---------- */
const fileCache = new Map();   // path -> { mtime, raw, br, gz, etag }
function readFile(file) {
  const st = fs.statSync(file);
  const hit = fileCache.get(file);
  if (hit && hit.mtime === st.mtimeMs) return hit;
  const raw = fs.readFileSync(file);
  const entry = { mtime: st.mtimeMs, raw, etag: `"${crypto.createHash('sha1').update(raw).digest('base64url').slice(0, 20)}"` };
  fileCache.set(file, entry);
  return entry;
}
function encode(entry, type, accept = '') {
  if (!COMPRESSIBLE.test(type) || entry.raw.length < 1024) return [entry.raw, null];
  if (/\bbr\b/.test(accept)) return [entry.br ||= zlib.brotliCompressSync(entry.raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 10 } }), 'br'];
  if (/\bgzip\b/.test(accept)) return [entry.gz ||= zlib.gzipSync(entry.raw, { level: 9 }), 'gzip'];
  return [entry.raw, null];
}

function send(req, res, status, body, type, extra = {}) {
  const entry = Buffer.isBuffer(body) || typeof body === 'string'
    ? { raw: Buffer.from(body), etag: null } : body;
  entry.etag ||= `"${crypto.createHash('sha1').update(entry.raw).digest('base64url').slice(0, 20)}"`;
  if (status === 200 && req.headers['if-none-match'] === entry.etag) {
    res.writeHead(304, { ETag: entry.etag, ...SECURITY }); return res.end();
  }
  const [buf, enc] = encode(entry, type, req.headers['accept-encoding']);
  res.writeHead(status, {
    'Content-Type': type, 'Content-Length': buf.length, ETag: entry.etag, Vary: 'Accept-Encoding',
    'Cache-Control': 'no-cache', ...(enc ? { 'Content-Encoding': enc } : {}), ...SECURITY, ...extra
  });
  res.end(req.method === 'HEAD' ? undefined : buf);
}

/* ---------- حد الطلبات على الـ API: 120 طلب كل دقيقة لكل جهاز ---------- */
const hits = new Map();
const LIMIT = 120, WINDOW = 60_000;
function limited(ip) {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now - h.start > WINDOW) { hits.set(ip, { start: now, n: 1 }); return false; }
  return ++h.n > LIMIT;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (now - v.start > WINDOW) hits.delete(k); }, WINDOW).unref();

/* ---------- السيرفر ---------- */
const server = http.createServer((req, res) => {
  const t0 = process.hrtime.bigint();
  res.on('finish', () => log(req.method, req.url, res.statusCode, `${Number(process.hrtime.bigint() - t0) / 1e6 | 0}ms`));

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD', ...SECURITY }); return res.end();
  }
  let url;
  try { url = new URL(req.url, 'http://localhost'); } catch { res.writeHead(400); return res.end(); }

  /* --- API --- */
  if (url.pathname.startsWith('/api/')) {
    const json = (status, obj) => send(req, res, status, JSON.stringify(obj), 'application/json; charset=utf-8',
      { 'Access-Control-Allow-Origin': '*' });
    if (limited(req.socket.remoteAddress)) return json(429, { error: 'طلبات كتير، جرّب بعد دقيقة' });
    try {
      const out = api.handle(url);
      if (out && out.$raw != null) {
        return send(req, res, 200, out.$raw, out.type,
          { 'Content-Disposition': `attachment; filename="${out.filename}"` });
      }
      return json(200, out);
    } catch (e) {
      if (!e.status) log('API error:', e);
      return json(e.status || 500, { error: e.status ? e.message : 'حصل خطأ في السيرفر' });
    }
  }

  /* --- ملفات الموقع --- */
  let p;
  try { p = decodeURIComponent(url.pathname); } catch { res.writeHead(400); return res.end(); }
  if (p === '/') p = '/index.html';
  if (p === '/favicon.ico') p = '/assets/img/logo.png';
  const file = path.normalize(path.join(ROOT, p));
  // الفحص على المسار بعد التطبيع: /assets/..%2f.env كان بيعدّي ويعرض ملف .env ومفتاح النشر
  const rel = '/' + path.relative(ROOT, file).split(path.sep).join('/');
  const allowed = file.startsWith(ROOT + path.sep) && ALLOWED.some(r => r.test(rel)) && !p.includes('\0');
  if (!allowed || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    return send(req, res, 404, 'الصفحة غير موجودة', 'text/plain; charset=utf-8');
  }
  send(req, res, 200, readFile(file), TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream');
});

data.load();
data.watch(log);
server.listen(PORT, HOST, () => {
  const s = data.get();
  log(`الموقع شغّال على http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
  log(`البيانات: ${s.FAC.length} كليات · ${s.PUBS.length} بحث · الـ API على /api/health`);
});
server.on('error', e => {
  if (e.code === 'EADDRINUSE') console.error(`البورت ${PORT} مستخدم. جرّب: PORT=${PORT + 1} npm start`);
  else console.error(e);
  process.exit(1);
});
const stop = () => { log('بيقفل السيرفر…'); server.close(() => process.exit(0)); setTimeout(() => process.exit(0), 2000).unref(); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
