/* ==========================================================================
 * api-client.js — ربط الواجهة بسيرفر Node.js
 *
 * الموقع بيشتغل لوحده من غير سيرفر (حتى لو فتحت index.html بدبل كليك).
 * لو اتفتح من سيرفر Node (npm start)، الملف ده بيضيف:
 *  1. زرار "تنزيل CSV" لقائمة الأبحاث، بنفس البحث والترتيب اللي مختارهم
 *  2. بحث أذكى في الموقع: بيفهم الحروف المتشابهة (أ/ا، ة/ه، ى/ي) والتشكيل،
 *     فكلمة زي "الاسنان" بتلاقي "الأسنان"
 * لو السيرفر مش موجود، مفيش حاجة بتتغير.
 * ========================================================================== */
(() => {
  'use strict';
  let apiReady = null;
  const hasApi = () => apiReady ||= (/^https?:$/.test(location.protocol)
    ? fetch('/api/health', { cache: 'no-store' }).then(r => r.ok && r.json()).then(j => !!(j && j.ok)).catch(() => false)
    : Promise.resolve(false));

  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ICON = {
    file: 'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z M14 3v5h5 M9 13h6 M9 17h6',
    building: 'M3 21h18 M5 21V8l7-4 7 4v13 M9 21v-4h6v4 M9 10h.01 M15 10h.01 M9 14h.01 M15 14h.01',
    cup: 'M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z M17 10h2a2 2 0 0 1 0 4h-2 M8 2v3 M12 2v3',
    flask: 'M9 3h6 M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3 M7 15h10',
    chev: 'M15 6l-6 6 6 6', download: 'M12 4v11 M7 10l5 5 5-5 M5 20h14'
  };
  const I = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;

  /* ---------- 1) تنزيل قائمة الأبحاث CSV ---------- */
  const addCsv = () => {
    const bar = document.querySelector('#pubcard .toolbar');
    if (!bar || bar.querySelector('.mx-csv')) return;
    const a = document.createElement('a');
    a.className = 'btn btn-secondary btn-sm mx-csv';
    a.innerHTML = `${I('download')}تنزيل CSV`;
    a.title = 'تنزيل قائمة الأبحاث كملف يفتح في Excel';
    a.addEventListener('click', () => {
      const q = document.getElementById('pq')?.value.trim() || '';
      const sort = /الترتيب/.test(document.getElementById('sortl')?.textContent || '') ? 'num' : 'cite';
      a.href = `/api/publications.csv?sort=${sort}${q ? `&q=${encodeURIComponent(q)}` : ''}`;
    });
    a.href = '/api/publications.csv';
    a.setAttribute('download', '');
    bar.append(a);
  };

  /* ---------- 2) بحث أذكى من السيرفر ---------- */
  const smartSearch = async () => {
    const q = new URLSearchParams((decodeURIComponent(location.hash).split('?')[1] || '')).get('q');
    if (!q) return;
    const box = document.querySelector('#main .container > .card.rows, #main .container > .empty');
    if (!box) return;
    const shown = box.querySelectorAll('.srow').length;
    let r;
    try { r = await fetch(`/api/search?q=${encodeURIComponent(q)}`).then(x => x.json()); } catch { return; }
    const extra = r.publications.total ? 1 : 0;
    if (!r || r.results.length + extra <= shown || !box.isConnected) return;   // السيرفر ما لقاش أكتر
    const icon = t => t === 'كافيه' ? 'cup' : (t === 'كلية' || t === 'برنامج') ? 'building' : 'file';
    const rows = r.results.map(h => `<a class="row srow" href="${esc(h.url.replace(/^\//, ''))}"><span class="tile">${I(icon(h.type))}</span><span><b>${esc(h.title)}</b><small>${esc(h.type)}</small></span>${I('chev')}</a>`).join('')
      + (r.publications.total ? `<a class="row srow" href="#research" data-act="pubq" data-v="${esc(q)}"><span class="tile">${I('flask')}</span><span><b>${r.publications.total} بحثاً تطابق "${esc(q)}"</b><small>في تقرير الأبحاث العلمية 2026</small></span>${I('chev')}</a>` : '');
    const card = document.createElement('div');
    card.className = 'card rows';
    card.innerHTML = rows;
    box.replaceWith(card);
  };

  document.addEventListener('eru:render', async e => {
    if (!(await hasApi())) return;
    const page = e.detail && e.detail.page;
    if (page === 'research') addCsv();
    if (page === 'search') smartSearch();
  });
})();
