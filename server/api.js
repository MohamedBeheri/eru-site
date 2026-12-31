/**
 * api.js — واجهة البيانات (REST API) بصيغة JSON
 *
 *  GET /api/health                     حالة السيرفر
 *  GET /api/stats                      أرقام الصفحة الرئيسية
 *  GET /api/faculties                  كل الكليات
 *  GET /api/faculties/:key             كلية واحدة (ai, pharmacy, eng, …)
 *  GET /api/publications               قائمة الأبحاث  ?q= &sort=cite|num &page= &per=
 *  GET /api/publications.csv           نفس القائمة كملف CSV يفتح في Excel
 *  GET /api/search?q=                  بحث في الموقع كله (بيفهم الحروف العربية المتشابهة)
 *  GET /api/files/:page                ملفات Drive الخاصة بصفحة
 */
'use strict';
const data = require('./data');

const startedAt = Date.now();

/* ---------- أدوات ---------- */
// توحيد الحروف العربية: أ إ آ ← ا، ة ← ه، ى ← ي، وإزالة التشكيل والتطويل
const norm = s => String(s || '')
  .toLowerCase()
  .replace(/[ً-ٰٟـ]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
  .replace(/\s+/g, ' ').trim();

const num = s => typeof s === 'number' ? s : Number(String(s).replace(/,/g, '')) || 0;
const int = (v, d, min, max) => { const n = parseInt(v, 10); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d; };
const driveView = id => `https://drive.google.com/file/d/${id}/view`;
const driveDl = id => `https://drive.google.com/uc?export=download&id=${id}`;

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }

/* ---------- تحويل البيانات لشكل واضح ---------- */
const faculty = f => ({
  key: f[0], name: `كلية ${f[1]}`, students: f[3] == null ? null : num(f[3]),
  scopus: { 2026: f[4], 2025: f[5] }, programs: f[6], url: `/#faculty-${f[0]}`
});
const pub = p => ({ no: p[0], title: p[1] || null, authors: p[2] || null, journal: p[3] || null, citations: p[4] ?? null, readable: !!p[1] });

function publications(q, sort) {
  const { PUBS } = data.get();
  const t = norm(q);
  let a = PUBS.filter(p => !t || (p[1] && norm(`${p[1]} ${p[2]} ${p[3]}`).includes(t)));
  a = sort === 'num'
    ? a.slice().sort((x, y) => x[0] - y[0])
    : a.slice().sort((x, y) => (y[4] ?? -1) - (x[4] ?? -1) || x[0] - y[0]);
  return a;
}

/* ---------- المسارات ---------- */
const routes = [
  ['/api/health', () => ({
    ok: true, service: 'eru-site', node: process.version,
    uptimeSeconds: Math.round((Date.now() - startedAt) / 1000), dataVersion: data.getVersion()
  })],

  ['/api/stats', () => {
    const { FAC, PUBS, SC } = data.get();
    const withStudents = FAC.filter(f => f[3] != null);
    return {
      faculties: FAC.length,
      students: withStudents.reduce((s, f) => s + num(f[3]), 0),
      facultiesWithStudentData: withStudents.length,
      scopus: { 2026: SC.reduce((s, r) => s + (r[2] || 0), 0), 2025: SC.reduce((s, r) => s + (r[1] || 0), 0) },
      publications2026: PUBS.length,
      unreadablePublications: PUBS.filter(p => !p[1]).map(p => p[0])
    };
  }],

  ['/api/faculties', () => data.get().FAC.map(faculty)],

  [/^\/api\/faculties\/([\w-]+)$/, (_, m) => {
    const f = data.get().FAC.find(x => x[0] === m[1]);
    if (!f) throw new HttpError(404, 'الكلية غير موجودة');
    return faculty(f);
  }],

  ['/api/publications', url => {
    const sp = url.searchParams;
    const per = int(sp.get('per'), 20, 1, 100);
    const all = publications(sp.get('q'), sp.get('sort'));
    const pages = Math.max(1, Math.ceil(all.length / per));
    const page = int(sp.get('page'), 1, 1, pages);
    return { total: all.length, page, pages, per, items: all.slice((page - 1) * per, page * per).map(pub) };
  }],

  ['/api/publications.csv', url => {
    const rows = publications(url.searchParams.get('q'), url.searchParams.get('sort'));
    const cell = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [['رقم البحث', 'العنوان', 'المؤلفون', 'المجلة', 'الاستشهادات'].map(cell).join(',')]
      .concat(rows.map(p => [p[0], p[1] || 'تعذّر قراءة هذا البحث من الملف', p[2], p[3], p[4]].map(cell).join(',')))
      .join('\r\n');
    // ﻿ في الأول علشان Excel يفهم إن الملف UTF-8 والعربي يظهر صح
    return { $raw: '﻿' + csv, type: 'text/csv; charset=utf-8', filename: 'eru-publications-2026.csv' };
  }],

  ['/api/search', url => {
    const { FAC, CAFES, CAFE_SHOPS, PUBS, PARTNERS, RANKS, SCHOLARS } = data.get();
    const q = url.searchParams.get('q') || '';
    const t = norm(q);
    if (!t) return { q, total: 0, results: [] };
    const idx = [
      ['الرئيسية', 'قسم', '/#home'], ['الكليات', 'قسم', '/#faculties'], ['البحث العلمي وتصنيفات الجامعة', 'قسم', '/#research'],
      ['أبحاث Scopus لكليات الجامعة 2025 و2026', 'قسم', '/#research'], ['تقارير الجامعة', 'قسم', '/#reports'],
      ['الكافيهات', 'قسم', '/#cafes'], ['التقرير السنوي لكلية طب الفم والأسنان', 'تقرير', '/#annual'],
      ['التحول الرقمي وميكنة الجامعة', 'تقرير', '/#digital'], ['الوضع الحالي للبنية التحتية', 'تقرير', '/#infra'], ['تقرير الفعاليات والأنشطة السنوي · التسويق', 'قسم', '/#marketing'], ['البنية التحتية قبل وبعد 2026 · صور وفيديو', 'قسم', '/#before-after'], ['موقف الزراعة وتنسيق الموقع ومكافحة الآفات', 'قسم', '/#infra'],
      ['المشروعات المستقبلية', 'تقرير', '/#future'], ['الشراكات والتعاون الدولي', 'تقرير', '/#partners'], ['التنسيق والقبول 2026/2027', 'تقرير', '/#admission'], ['المنح الدراسية والدعم الطلابي', 'تقرير', '/#grants'],
      ['الموارد البشرية', 'تقرير', '/#hr'], ['الأنشطة الطلابية', 'تقرير', '/#activities'], ['التسويق والتواصل الاجتماعي', 'تقرير', '/#marketing'], ['مركز تميز العلوم والابتكار', 'تقرير', '/#sice'], ['مركز ضمان الجودة', 'تقرير', '/#qa'], ['تصنيفات الجامعة', 'تقرير', '/#ranking'], ['التصنيف العربي للجامعات (ARU)', 'تقرير', '/#aru'],
      ...(RANKS || []).map(r => [r[0], 'تصنيف', '/#ranking']),
      ['Top 1000 Scholar · أفضل الباحثين', 'تصنيف', '/#scholars'], ...(SCHOLARS || []).map(r => [r[0], 'باحث · Top 1000 Scholar', '/#scholars']),
      ...FAC.map(f => [`كلية ${f[1]}`, 'كلية', `/#faculty-${f[0]}`]),
      ...FAC.flatMap(f => f[6].map(p => [`${p} · كلية ${f[1]}`, 'برنامج', `/#faculty-${f[0]}`])),
      ...CAFES.map(c => [c, 'كافيه', '/#cafes']),
      ...(CAFE_SHOPS || []).map(c => [c[0], 'كافيه', '/#cafes']),
      ...(PARTNERS || []).map(p => [p[1], 'اتفاقية', '/#partners'])
    ];
    const results = idx.filter(x => norm(x[0]).includes(t)).map(([title, type, url]) => ({ title, type, url }));
    const pubs = PUBS.filter(p => p[1] && norm(`${p[1]} ${p[2]} ${p[3]}`).includes(t));
    return {
      q, total: results.length + pubs.length, results,
      publications: { total: pubs.length, top: pubs.slice(0, 5).map(pub), url: '/#research' }
    };
  }],

  [/^\/api\/files\/([\w-]+)$/, (_, m) => {
    const { FILES, D, FT } = data.get();
    const key = m[1];
    const list = FILES[key] || (key.startsWith('faculty-') ? FILES.faculties : null);
    if (!list) throw new HttpError(404, 'مفيش ملفات للصفحة دي');
    return list.map(([id, chapter]) => {
      const f = D[id];
      return { id, name: f[0], type: FT[f[1]], size: f[2], chapter, view: driveView(f[3]), download: driveDl(f[3]) };
    });
  }],
];

/** بيرجع نتيجة المسار، أو null لو المسار مش موجود */
function handle(url) {
  for (const [p, fn] of routes) {
    if (typeof p === 'string' ? url.pathname === p : p.test(url.pathname)) {
      return fn(url, typeof p === 'string' ? null : url.pathname.match(p));
    }
  }
  throw new HttpError(404, 'المسار غير موجود في الـ API');
}

module.exports = { handle, HttpError, norm };
