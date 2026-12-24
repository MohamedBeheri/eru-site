/* ==========================================================================
 * assistant.js — شخصية «مُرشد» (روبوت بقبعة تخرج) ونافذة المحادثة
 *
 * الإجابات كلها من assistant-kb.js جوه المتصفح: مفيش أي سؤال بيتبعت لأي سيرفر.
 * نصوص الصفحات بتتجمع مرة واحدة مع أول فتح للنافذة (ERU_PAGES من app.js).
 * العنصر متعلق في body مش في #app، لأن render() بيمسح #app مع كل صفحة.
 * ========================================================================== */
window.ERU_BOT = (() => {
  'use strict';
  const K = window.ERU_ASK; if (!K || document.querySelector('.ast')) return null;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- نصوص الصفحات: كل كارت بعنوانه وصفوفه ---------- */
  const flat = n => n.nodeType === 3 ? n.data : n.nodeType === 1 ? [...n.childNodes].map(flat).join(' ') : '';
  const tx = e => flat(e).replace(/\s+/g, ' ').replace(/ ([،.:؛)»])/g, '$1').replace(/([(«]) /g, '$1').trim();
  const cellsOf = e => {
    if ([...e.childNodes].some(n => n.nodeType === 3 && /[^\s·|:،]/.test(n.data)) || !e.children.length) { const t = tx(e); return t ? [t] : []; }
    return [...e.children].flatMap(cellsOf);
  };
  const SPLIT = 'tr,li,h2,h3,h4,.r,.stat,.card,.kv,summary';
  const extract = () => {
    const out = [];
    window.ERU_PAGES.routes().forEach(r => {
      const p = window.ERU_PAGES.html(r), d = new DOMParser().parseFromString(`<body>${p.html}</body>`, 'text/html').body;
      d.querySelectorAll('svg,script,style,button,input,select,.src-l,.ord,.dots,.tile,.pn,.gb').forEach(e => e.remove());
      const strip = s => { const x = document.createElement('div'); x.innerHTML = s || ''; return tx(x); };
      let cur = { r, t: strip(p.title), s: strip(p.desc), rows: [] }; out.push(cur);
      const open = (t, s = '') => { cur = { r, t, s, rows: [] }; out.push(cur); };
      const walk = e => {
        if (e.matches('table')) {
          const hr = e.querySelectorAll('thead tr'), h = hr.length === 1 ? [...hr[0].children].map(tx) : null;
          e.querySelectorAll('tbody tr,tfoot tr').forEach(tr => { const c = [...tr.children].map(tx); if (c.some(Boolean)) cur.rows.push(c.map((v, i) => h && h.length === c.length && i && h[i] && /^[−+\d.,%–-]+$/.test(v) ? `${h[i]}: ${v}` : v).filter(v => v && v !== '–')); });
          return;
        }
        if (e.matches('.card-h')) { const t = e.querySelector('h3'), s = e.querySelector('p'); open(t ? tx(t) : tx(e), s ? tx(s) : ''); return; }
        if (e.matches('h2,h3')) { open(tx(e)); return; }
        const t = tx(e); if (!t) return;
        if (e.matches('.r,.stat,li,tr') || !e.children.length || (t.length <= 260 && !e.querySelector(SPLIT)) || [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim().length > 3)) { const c = cellsOf(e); if (c.length && !(c.length === 1 && c[0].length < 4)) cur.rows.push(c); return; }
        [...e.children].forEach(walk);
      };
      [...d.children].forEach(walk);
    });
    return out.filter(x => x.rows.length);
  };
  let ready = false; const prepare = () => { if (!ready && window.ERU_PAGES) { ready = true; K.load(extract()); } };

  /* ---------- الشخصية ---------- */
  const robot = id => `<svg class="ast-bot" viewBox="0 0 96 96" aria-hidden="true">
  <defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A4F7C"/><stop offset="1" stop-color="#122640"/></linearGradient>
  <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D5DFEB"/></linearGradient></defs>
  <g class="b-body"><path d="M30 78c0-7 7-11 18-11s18 4 18 11v7a5 5 0 0 1-5 5H35a5 5 0 0 1-5-5z" fill="url(#${id}b)"/><path d="M41 68l7 8 7-8" fill="none" stroke="#A52A43" stroke-width="4" stroke-linejoin="round"/><circle cx="48" cy="82" r="2.6" fill="#E4B96B"/></g>
  <g class="b-arm"><path d="M67 79c6 0 9-4 10-10" fill="none" stroke="#D5DFEB" stroke-width="6" stroke-linecap="round"/><circle cx="77.5" cy="66" r="4.6" fill="#fff"/></g>
  <g class="b-head"><rect x="14" y="44" width="7" height="14" rx="3.5" fill="#A52A43"/><rect x="75" y="44" width="7" height="14" rx="3.5" fill="#A52A43"/>
   <rect x="18" y="29" width="60" height="42" rx="17" fill="url(#${id}b)"/><rect x="24" y="36" width="48" height="29" rx="12.5" fill="url(#${id}a)"/>
   <g class="b-eyes"><rect x="34" y="44" width="7" height="11" rx="3.5" fill="#FFE3A8"/><rect x="55" y="44" width="7" height="11" rx="3.5" fill="#FFE3A8"/></g>
   <path class="b-mouth" d="M43 58.5q5 3.6 10 0" fill="none" stroke="#FFE3A8" stroke-width="2.2" stroke-linecap="round"/>
   <g class="b-cap"><path d="M31 23v8c0 3.4 7.6 6 17 6s17-2.6 17-6v-8z" fill="#0E1F36"/><path d="M48 7L12 20l36 13 36-13z" fill="#183153" stroke="#35587F" stroke-width="1"/><circle cx="48" cy="20" r="2.2" fill="#E4B96B"/>
    <g class="b-tassel"><path d="M48 20L76 23.5V35" fill="none" stroke="#E4B96B" stroke-width="1.8" stroke-linejoin="round"/><path d="M73.4 35h5.2l1 8.5h-7.2z" fill="#E4B96B"/></g></g></g></svg>`;
  const IC = { x: 'M6 6l12 12M18 6L6 18', send: 'M20 12H5M11 6l-6 6 6 6', doc: 'M7 3h7l4 4v14H7zM14 3v4h4', redo: 'M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5' };
  const ic = n => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n]}"/></svg>`;

  const root = document.createElement('div'); root.className = 'ast'; root.dir = 'rtl';
  root.innerHTML = `<p class="ast-hint" hidden><button type="button" class="ast-hint-x" aria-label="إخفاء">${ic('x')}</button><span><em>هل تبحث عن رقم أو معلومة؟ </em><b>اسأل مُرشد</b></span></p>
 <button type="button" class="ast-btn" aria-haspopup="dialog" aria-expanded="false" aria-controls="ast-panel" aria-label="اسأل مُرشد، مساعد التقرير">${robot('ra')}</button>
 <section class="ast-panel" id="ast-panel" role="dialog" aria-labelledby="ast-t" hidden>
  <header><span class="ast-face">${robot('rb')}</span><div><h2 id="ast-t">مُرشد</h2><p>مساعد التقرير السنوي 2025/2026</p></div>
   <button type="button" data-a="new" aria-label="محادثة جديدة" title="محادثة جديدة">${ic('redo')}</button><button type="button" data-a="close" aria-label="إغلاق" title="إغلاق">${ic('x')}</button></header>
  <div class="ast-log" role="log" aria-live="polite" tabindex="0" aria-label="المحادثة"></div>
  <form><label class="ast-sr" for="ast-q">اكتب سؤالك</label><input id="ast-q" type="text" maxlength="300" autocomplete="off" enterkeyhint="send" placeholder="اسأل عن أي رقم في التقرير"><button type="submit" aria-label="إرسال">${ic('send')}</button></form>
  <p class="ast-foot">يجيب من بيانات هذا التقرير فقط، ولا تُرسل أسئلتك إلى أي جهة.</p></section>`;
  document.body.append(root);
  const $ = s => root.querySelector(s), btn = $('.ast-btn'), panel = $('.ast-panel'), log = $('.ast-log'), inp = $('#ast-q'), hint = $('.ast-hint');
  let ctx = null, busy = 0, isOpen = false;
  const mood = m => { root.dataset.mood = m; clearTimeout(mood.t); if (m === 'happy' || m === 'sorry') mood.t = setTimeout(() => mood('idle'), 2200); };

  /* ---------- عرض الإجابة ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const chips = a => a && a.length ? `<div class="ast-chips">${a.map(q => `<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>` : '';
  const isNum = v => /^[−+\d.,%/ –-]+$/.test(String(v));
  const view = o => {
    let h = ''; const mx = o.bars && Math.max(...o.bars.map(r => r[1]), 1e-9);
    if (o.big) h += `<div class="ast-big"><b${isNum(o.big[0]) ? ' dir="ltr"' : ''}>${esc(o.big[0])}</b><span>${esc(o.big[1])}</span></div>`;
    h += o.text.map(t => `<p>${t}</p>`).join('');
    if (o.bars && o.bars.length > 1) h += `${o.cap ? `<p class="ast-cap">${esc(o.cap)}</p>` : ''}<div class="ast-bars">${o.bars.map(r => `<div${r[3] ? ' class="on"' : ''}><span>${esc(r[0])}</span><i><em style="width:${Math.max(1, r[1] / mx * 100).toFixed(1)}%"></em></i><b dir="ltr">${esc(r[2])}</b></div>`).join('')}</div>`;
    if (o.table) h += `<div class="ast-tb" tabindex="0" role="region" aria-label="جدول"><table><thead><tr>${o.table.h.map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${o.table.r.map(r => `<tr>${r.map((x, i) => i ? `<td>${isNum(x) ? `<bdi dir="ltr">${esc(x)}</bdi>` : esc(x)}</td>` : `<th scope="row">${esc(x)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    if (o.list && o.list.length) h += `<ul>${o.list.map(x => `<li>${x}</li>`).join('')}</ul>`;
    if (o.more) h += `<p class="ast-more">وهناك ${o.more} أخرى في الصفحة.</p>`;
    if (o.tags) h += `<div class="ast-tags">${o.tags.map(t => `<span dir="auto">${esc(t)}</span>`).join('')}</div>`;
    if (o.note) h += `<p class="ast-note">${esc(o.note)}</p>`;
    if (o.also) h += `<hr>${view(o.also)}`;
    if (o.src && o.src.length) h += `<div class="ast-src">${[...new Set(o.src)].slice(0, 3).map(r => `<a href="#${r}">${ic('doc')}<span>${esc(K.pageName(r))}</span></a>`).join('')}</div>`;
    return h;
  };
  const push = (cls, html) => { const d = document.createElement('div'); d.className = 'ast-m ' + cls; d.innerHTML = html; log.append(d); return d; };
  const down = el => { const top = el.offsetTop - 14; log.scrollTo({ top, behavior: calm.matches ? 'auto' : 'smooth' }); };
  const route = () => decodeURIComponent((location.hash || '#home').slice(1)).split('+')[0] || 'home';
  const starters = () => {
    const r = route(), n = r.startsWith('faculty-') && K.pageName(r);
    const P = { admission: ['كم عدد المتقدمين والمقبولين؟', 'أي كلية لها أعلى نسبة قبول؟', 'ما مواعيد التنسيق؟'], grants: ['ما أنواع المنح؟', 'أي كلية حصلت على أعلى قيمة منح؟'], research: ['كم بحثًا على Scopus في 2026؟', 'ما أعلى الأبحاث استشهادًا؟'], hr: ['كم عدد أعضاء هيئة التدريس؟', 'أي كلية بها أكبر عدد من المعيدين؟', 'كم عدد الموظفين الإداريين؟'], ranking: ['ما ترتيب الجامعة في THE؟', 'ما موقع الجامعة عربيًا؟'], aru: ['ما الترتيب المصري للجامعة؟', 'ما محاور التصنيف العربي؟'], partners: ['ما الاتفاقيات الدولية؟', 'ما أحدث الاتفاقيات؟'], activities: ['ما أبرز جوائز الطلاب؟', 'أي شهر كان الأكثر نشاطًا؟'], marketing: ['كم عدد متابعي فيسبوك؟', 'ما أعلى المنشورات في الإعجابات؟'], cafes: ['كم منفذًا داخل الحرم؟'] };
    return n ? [`كم عدد طلاب ${n}؟`, `ما تخصصات ${n}؟`, `كم عدد أعضاء هيئة التدريس في ${n}؟`, `ما جوائز ${n}؟`] : [...(P[r] || []), ...K.start].slice(0, 5);
  };
  const hello = () => { log.innerHTML = ''; ctx = null; push('bot', `<p>أهلًا بك، أنا <b>مُرشد</b>. اسألني عن أي رقم أو معلومة في التقرير: الطلاب، والقبول، والمنح، والأبحاث، والتصنيفات، والموارد البشرية، وغيرها.</p>${chips(starters())}`); };
  const send = q => {
    q = q.trim(); if (!q || busy) return; inp.value = ''; log.querySelectorAll('.ast-chips').forEach(e => e.remove());
    const me = push('me', ''); me.textContent = q; const w = push('bot wait', '<i></i><i></i><i></i><span class="ast-sr">يبحث في التقرير</span>'); down(me); mood('think');
    busy = setTimeout(() => {
      busy = 0; let o; prepare();
      try { o = K.ask(q, ctx, route()); } catch (e) { console.error('assistant', e); o = { none: true, text: ['تعذّرت معالجة هذا السؤال. جرّب صياغة أخرى.'], next: K.start.slice(0, 3) }; }
      if (o.id) ctx = { topic: o.id, s: o.s, keep: o.keep }; w.remove(); push('bot' + (o.none ? ' none' : ''), view(o) + chips(o.next)); down(me); mood(o.none ? 'sorry' : 'happy');
    }, calm.matches ? 0 : 420);
  };

  /* ---------- الفتح والقفل ---------- */
  const hideHint = () => { hint.hidden = true; try { sessionStorage.setItem('eru-ast', '1'); } catch (e) { /* تصفح خاص */ } };
  const open = () => { if (isOpen) return; isOpen = true; hideHint(); panel.hidden = false; root.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); if (!log.children.length || (!ctx && log.children.length === 1)) hello(); mood('happy'); setTimeout(prepare, 60); if (matchMedia('(hover:hover)').matches) inp.focus(); else panel.querySelector('[data-a=close]').focus(); };
  const close = (back = true) => { if (!isOpen) return; isOpen = false; root.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); setTimeout(() => { if (!isOpen) panel.hidden = true; }, calm.matches ? 0 : 220); if (back) btn.focus(); mood('idle'); };
  btn.addEventListener('click', () => isOpen ? close() : open());
  $('.ast-hint-x').addEventListener('click', hideHint); hint.querySelector('span').addEventListener('click', open);
  $('form').addEventListener('submit', e => { e.preventDefault(); send(inp.value); });
  panel.addEventListener('click', e => {
    const q = e.target.closest('[data-q]'), a = e.target.closest('[data-a]'), l = e.target.closest('a[href^="#"]');
    if (q) { send(q.dataset.q); if (matchMedia('(hover:hover)').matches) inp.focus(); } else if (a) { if (a.dataset.a === 'close') close(); else { clearTimeout(busy); busy = 0; hello(); mood('happy'); inp.focus(); } } else if (l && innerWidth <= 640) close(false);
  });
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen) { e.stopPropagation(); close(); } });
  mood('idle');
  let seen = 0; try { seen = sessionStorage.getItem('eru-ast'); } catch (e) { /* تصفح خاص */ }
  if (!seen) setTimeout(() => { if (!isOpen) hint.hidden = false; setTimeout(hideHint, 9000); }, 3500);
  return { open, close, extract, prepare };
})();
