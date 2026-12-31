/* ==========================================================================
 * assistant.js — شخصية Eeru (روبوت بقبعة تخرج) ونافذة المحادثة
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
  // عناوين الأعمدة، وفيها الجداول اللي عناوينها على صفين (colspan/rowspan): «المتقدمون · ثانوية عامة»
  const heads = e => {
    const g = []; e.querySelectorAll('thead tr').forEach((tr, y) => { let x = 0; [...tr.children].forEach(c => { while ((g[y] || [])[x] != null) x++; for (let i = 0; i < c.rowSpan; i++) for (let j = 0; j < c.colSpan; j++) (g[y + i] = g[y + i] || [])[x + j] = i ? '' : tx(c); x += c.colSpan; }); });
    return g.length ? Array.from({ length: Math.max(...g.map(r => r.length)) }, (_, i) => g.map(r => r[i]).filter(Boolean).join(' · ')) : null;
  };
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
          const h = heads(e);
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
  // رسم الشخصية في auth.js لأنها بتظهر في الافتتاحية وصفحة الدخول قبل تحميل الملف ده
  const EERU = window.ERU_EERU, robot = id => EERU ? EERU.svg(id) : '';
  const IC = { x: 'M6 6l12 12M18 6L6 18', send: 'M20 12H5M11 6l-6 6 6 6', doc: 'M7 3h7l4 4v14H7zM14 3v4h4', redo: 'M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5', guide: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z' };
  const ic = n => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n]}"/></svg>`;

  const root = document.createElement('div'); root.className = 'ast'; root.dir = 'rtl';
  root.innerHTML = `<p class="ast-hint" hidden><button type="button" class="ast-hint-x" aria-label="إخفاء">${ic('x')}</button><span><em>هل تبحث عن رقم أو معلومة؟ </em><b>اسأل <bdi>Eeru</bdi></b></span></p>
 <button type="button" class="ast-btn" aria-haspopup="dialog" aria-expanded="false" aria-controls="ast-panel" aria-label="اسأل Eeru، مساعد التقرير">${robot('ra')}</button>
 <section class="ast-panel" id="ast-panel" role="dialog" aria-labelledby="ast-t" hidden>
  <header><span class="ast-face">${robot('rb')}</span><div><h2 id="ast-t"><bdi>Eeru</bdi></h2><p>مساعد التقرير السنوي</p></div>
   <button type="button" data-tour="hub" aria-label="دليلك إلى الموقع" title="دليلك إلى الموقع">${ic('guide')}</button><button type="button" data-a="new" aria-label="محادثة جديدة" title="محادثة جديدة">${ic('redo')}</button><button type="button" data-a="close" aria-label="إغلاق" title="إغلاق">${ic('x')}</button></header>
  <div class="ast-log" role="log" aria-live="polite" tabindex="0" aria-label="المحادثة"></div>
  <form><label class="ast-sr" for="ast-q">اكتب سؤالك</label><input id="ast-q" type="text" maxlength="300" autocomplete="off" enterkeyhint="send" placeholder="اسأل عن أي رقم في التقرير"><button type="submit" aria-label="إرسال">${ic('send')}</button></form>
  <p class="ast-foot">يجيب من بيانات هذا التقرير فقط، ولا تُرسل أسئلتك إلى أي جهة.</p></section>`;
  document.body.append(root);
  if (EERU && EERU.adopt()) root.classList.add('no-in');       // Eeru واصل من الافتتاحية أو صفحة الدخول: الزر يظهر مكانه على طول
  const $ = s => root.querySelector(s), btn = $('.ast-btn'), panel = $('.ast-panel'), log = $('.ast-log'), inp = $('#ast-q'), hint = $('.ast-hint');
  let ctx = null, busy = 0, isOpen = false;
  const mood = m => { root.dataset.mood = m; clearTimeout(mood.t); if (m === 'happy' || m === 'sorry') mood.t = setTimeout(() => mood('idle'), 2200); };

  /* ---------- عرض الإجابة ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const chips = a => a && a.length ? `<div class="ast-chips">${a.map(q => `<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>` : '';
  // أزرار تفتح الجولة أو شرح الصفحة (tour.js)
  const acts = a => { const T = window.ERU_TOUR; a = T ? a.filter(x => x[0] !== 'page' || T.can(route())) : []; return a.length ? `<div class="ast-acts">${a.map(x => `<button type="button" data-tour="${x[0]}"${x[2] ? ` data-v="${x[2]}"` : ''}>${esc(x[1])}</button>`).join('')}</div>` : ''; };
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
    if (o.act) h += acts(o.act);
    if (o.also) h += `<hr>${view(o.also)}`;
    if (o.src && o.src.length) h += `<div class="ast-src">${[...new Set(o.src)].slice(0, 3).map(r => `<a href="#${r}">${ic('doc')}<span>${esc(K.pageName(r))}</span></a>`).join('')}</div>`;
    return h;
  };
  const push = (cls, html) => { const d = document.createElement('div'); d.className = 'ast-m ' + cls; d.innerHTML = html; log.append(d); return d; };
  const down = el => { const top = el.offsetTop - 14; log.scrollTo({ top, behavior: calm.matches ? 'auto' : 'smooth' }); };
  const route = () => decodeURIComponent((location.hash || '#home').slice(1)).split('+')[0] || 'home';
  const starters = () => {
    const r = route(), n = r.startsWith('faculty-') && K.pageName(r);
    const P = { admission: ['كم عدد المتقدمين والمقبولين؟', 'أي كلية لها أعلى نسبة قبول؟', 'ما مواعيد التنسيق؟'], grants: ['ما أنواع المنح؟', 'أي كلية حصلت على أعلى قيمة منح؟'], research: ['كم بحثًا على Scopus في 2026؟', 'ما أعلى الأبحاث استشهادًا؟'], hr: ['كم عدد أعضاء هيئة التدريس؟', 'أي كلية بها أكبر عدد من المعيدين؟', 'كم عدد الموظفين الإداريين؟'], ranking: ['ما ترتيب الجامعة في THE؟', 'ما موقع الجامعة عربيًا؟'], aru: ['ما الترتيب المصري للجامعة؟', 'ما محاور التصنيف العربي؟'], partners: ['ما الاتفاقيات الدولية؟', 'ما أحدث الاتفاقيات؟'], activities: ['ما أبرز جوائز الطلاب؟', 'أي شهر كان الأكثر نشاطًا؟'], marketing: ['كم عدد متابعي فيسبوك؟', 'ما أعلى المنشورات في الإعجابات؟'], cafes: ['كم منفذًا داخل الحرم؟'], infra: ['كم تكلفة تطوير مبنى طب الأسنان؟', 'ما الذي تغيّر قبل وبعد 2026؟'], 'before-after': ['ما الذي تغيّر قبل وبعد 2026؟', 'كم تكلفة تطوير مبنى طب الأسنان؟'], sice: ['كم براءة اختراع للمركز؟', 'كم بحثًا لباحثي مركز التميز؟'], qa: ['ما الخطة الاستراتيجية؟'], digital: ['ما قواعد البيانات في الجامعة؟'], scholars: ['ما أعلى الأبحاث استشهادًا؟'] };
    return n ? ['ما أهم الأرقام في هذه الصفحة؟', `كم عدد طلاب ${n}؟`, `ما تخصصات ${n}؟`, `كم عدد أعضاء هيئة التدريس في ${n}؟`, `ما جوائز ${n}؟`] : [...(K.has(r) ? ['ما أهم الأرقام في هذه الصفحة؟'] : []), ...(P[r] || []), ...K.start].slice(0, 5);
  };
  const hello = () => { log.innerHTML = ''; ctx = null; push('bot', `<p>أهلًا بك، أنا <b><bdi>Eeru</bdi></b>. اسألني عن أي رقم أو معلومة في التقرير: الطلاب، والقبول، والمنح، والأبحاث، والتصنيفات، والموارد البشرية، وغيرها.</p>${acts([['page', 'اشرح لي هذه الصفحة'], ['hub', 'عرّفني على الموقع']])}${chips(starters())}`); };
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
    const q = e.target.closest('[data-q]'), a = e.target.closest('[data-a]'), l = e.target.closest('a[href^="#"]'), g = e.target.closest('[data-tour]');
    if (g) { const T = window.ERU_TOUR; close(false); if (T) g.dataset.tour === 'stop' ? T.tour(g.dataset.v) : T[g.dataset.tour](); return; }
    if (q) { send(q.dataset.q); if (matchMedia('(hover:hover)').matches) inp.focus(); } else if (a) { if (a.dataset.a === 'close') close(); else { clearTimeout(busy); busy = 0; hello(); mood('happy'); inp.focus(); } } else if (l && innerWidth <= 640) close(false);
  });
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen) { e.stopPropagation(); close(); } });
  mood('idle');
  let seen = 0; try { seen = sessionStorage.getItem('eru-ast'); } catch (e) { /* تصفح خاص */ }
  if (!seen) setTimeout(() => { if (!isOpen && !(window.ERU_TOUR && window.ERU_TOUR.first)) hint.hidden = false; setTimeout(hideHint, 9000); }, 3500);
  return { open, close, extract, prepare };
})();
