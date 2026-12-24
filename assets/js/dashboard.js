/* ==========================================================================
 * dashboard.js — لوحة الأداء والمؤشرات في الصفحة الرئيسية
 *
 * كل رقم هنا محسوب من ملفات data/ (نفس بيانات باقي الموقع)، ومفيش أرقام تقديرية.
 * بيعرض:
 *  - دائرتين (Pie/Donut): توزيع الطلاب على الكليات، وأبحاث Scopus 2026 حسب الكلية
 *  - مؤشرات أداء: Scopus مقابل 2025، نسب النجاح، نمو الطلاب، تقدم المشروعات
 *  - اكتمال بيانات الدليل
 * app.js بيستدعي ERU_DASH() جوه الصفحة الرئيسية. الحركة من motion.js.
 * ========================================================================== */
(() => {
  'use strict';
  const fmt = v => Number(v).toLocaleString('en-US');
  const pct = (v, d = 1) => `${(v * 100).toFixed(d)}%`;
  const num = s => typeof s === 'number' ? s : Number(String(s ?? '').replace(/,/g, '')) || 0;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const N = x => `<span class="num">${x}</span>`;

  // ألوان الفئات بترتيب ثابت (اتراجعت بأداة فحص الألوان: مناسبة لعمى الألوان)
  const CAT = ['#1F5FAD', '#C0392B', '#E0A526', '#14917F', '#8E5BB5', '#5B8C2A'];
  const OTHER = '#98A2B3';

  const ICON = {
    flask: 'M9 3h6 M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3 M7 15h10',
    award: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12z M8.5 14 7 22l5-3 5 3-1.5-8',
    users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8',
    rocket: 'M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2 M14 4c3-1 6-1 6-1s0 3-1 6l-7 7-4-4z M9 11H6l-2 2 3 1 M13 15v3l-2 2-1-3',
    info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 11v5 M12 8h.01',
    check: 'M5 12l5 5 9-10', chev: 'M15 6l-6 6 6 6',
    up: 'M12 19V5 M6 11l6-6 6 6', down: 'M12 5v14 M6 13l6 6 6-6'
  };
  const I = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;

  // شارة التغيير: لون الحالة + سهم + نص، علشان المعنى ما يعتمدش على اللون بس
  const delta = (a, b, label = '') => {
    const d = b - a, p = a ? d / a : 0, up = d >= 0;
    return `<span class="dl ${up ? 'up' : 'down'}">${I(up ? 'up' : 'down')}${N((up ? '+' : '−') + Math.abs(p * 100).toFixed(1) + '%')}${label ? `<small>${label}</small>` : ''}</span>`;
  };

  // للنسب المئوية: الفرق بالنقاط (89.7% − 84.4% = +5.3 نقطة)
  const deltaPts = (a, b, label = '') => {
    const d = (b - a) * 100, up = d >= 0;
    return `<span class="dl ${up ? 'up' : 'down'}">${I(up ? 'up' : 'down')}${N((up ? '+' : '−') + Math.abs(d).toFixed(1))} نقطة${label ? `<small>${label}</small>` : ''}</span>`;
  };

  /* ---------- الحسابات ---------- */
  function compute() {
    const fac = FAC.map(f => ({ key: f[0], name: f[1], students: f[3] == null ? null : num(f[3]) }));
    const withStu = fac.filter(f => f.students != null).sort((a, b) => b.students - a.students);
    const totalStu = withStu.reduce((s, f) => s + f.students, 0);

    // Scopus 2026: الكليات الكبيرة لوحدها، والباقي "كليات أخرى"
    const sc = SC.filter(r => r[2] != null).map(r => ({ name: r[0], v26: r[2], v25: r[1] })).sort((a, b) => b.v26 - a.v26);
    const sc26 = sc.reduce((s, r) => s + r.v26, 0), sc25 = sc.reduce((s, r) => s + (r.v25 || 0), 0);
    const big = sc.filter(r => r.v26 / sc26 >= .03), small = sc.filter(r => r.v26 / sc26 < .03);
    const scSlices = big.map(r => ({ name: r.name, v: r.v26 }));
    if (small.length) scSlices.push({ name: `كليات أخرى (${small.length})`, v: small.reduce((s, r) => s + r.v26, 0), other: true, detail: small.map(r => `${r.name}: ${r.v26}`).join(' · ') });

    // نسبة النجاح المرجّحة بعدد الطلاب — كلية الصيدلة
    const ph = (typeof STU !== 'undefined' && STU.pharmacy) || null;
    const pass = ph && [0, 1].map(j => {
      let n = 0, ok = 0;
      ph.rows.forEach(r => { const e = r[2 + j], rt = parseFloat(String(r[4 + j]).replace('%', '')); if (e && rt) { n += e; ok += e * rt / 100; } });
      return { year: ph.years[j], rate: n ? ok / n : 0, n };
    });

    // نمو المقبولين الجدد 2025 ← 2026 (ملف التنسيق والقبول)
    const growth = typeof ADM === 'undefined' ? [] : ADM.map((r, i) => ({ key: ADM_KEYS[i], name: r[0], years: ['2025', '2026'], a: r[10], b: r[3] + r[4] }))
      .sort((x, y) => (y.b - y.a) / y.a - (x.b - x.a) / x.a);

    // مراحل المشروعات المستقبلية (من تقرير المشروعات المستقبلية — نفس تصنيف صفحة المشروعات)
    // أعداد الطلاب المقيدين: العام السابق مقابل الحالي (للكليات اللي ليها إحصائيتا العامين)
    const enrCmp = typeof ENR_PREV === 'undefined' ? [] : FAC.filter(f => ENR_PREV[f[0]] && ENR[f[0]])
      .map(f => ({ key: f[0], name: f[1], a: enrTotalP(f[0]), b: enrTotal(f[0]) })).sort((x, y) => (y.b - y.a) / y.a - (x.b - x.a) / x.a);
    const stages = [
      { name: 'جارٍ التنفيذ', v: 3, c: '#1F5FAD' },
      { name: 'تصميم وتخطيط', v: 3, c: '#84B9F3' },
      { name: 'بدون تفاصيل في التقرير', v: 2, c: '#D0D5DD' }
    ];

    // اكتمال بيانات الدليل
    const facFiles = FAC.filter(f => (FILES['faculty-' + f[0]] || []).length).length;
    const readable = PUBS.filter(p => p[1]).length;
    const coverage = [
      { name: 'كليات لها أعداد طلاب', v: withStu.length, of: FAC.length },
      { name: 'كليات لها أبحاث على Scopus', v: sc.length, of: FAC.length },
      { name: 'كليات لها ملفات خاصة', v: facFiles, of: FAC.length },
      { name: 'أبحاث 2026 مقروءة من التقرير', v: readable, of: PUBS.length }
    ];
    // اللون بيتبع الكلية نفسها في الدائرتين (الترتيب حسب عدد الطلاب)
    const colorOf = {};
    // أكبر 5 كليات بألوانها، والباقي يتجمّع في «كليات أخرى» (الباليتة 6 ألوان بس)
    const TOP = 5;
    withStu.forEach((f, i) => { if (i < TOP) colorOf[f.name] = CAT[i]; });
    const stuSlices = withStu.slice(0, TOP).map(f => ({ name: f.name, v: f.students, color: colorOf[f.name] }));
    const rest = withStu.slice(TOP);
    if (rest.length) stuSlices.push({ name: `كليات أخرى (${rest.length})`, v: rest.reduce((s, f) => s + f.students, 0), other: true, detail: rest.map(f => `${f.name}: ${fmt(f.students)}`).join(' · ') });
    scSlices.forEach(x => { if (!x.other) x.color = colorOf[x.name] || OTHER; });
    return { withStu, totalStu, stuSlices, scSlices, sc26, sc25, pass, growth, enrCmp, stages, coverage };
  }

  /* ---------- دائرة (Donut) ---------- */
  function donut({ id, title, sub, slices, total, unit, centerLabel, source, link }) {
    const GAP = .5; // فراغ صغير بين الشرائح (بوحدات pathLength=100)
    let start = 0;
    const segs = slices.map((s, i) => {
      const share = s.v / total, len = Math.max(share * 100 - GAP, .2);
      const color = s.other ? OTHER : (s.color || CAT[i]);
      const tip = `${s.name} · ${fmt(s.v)} ${unit} · ${pct(share)}${s.detail ? ` — ${s.detail}` : ''}`;
      const out = `<circle class="seg" data-i="${i}" cx="80" cy="80" r="62" pathLength="100" stroke="${color}"
        style="--len:${len.toFixed(2)};--off:${(-start).toFixed(2)};--i:${i}" data-tip="${esc(tip)}" tabindex="0" role="img" aria-label="${esc(tip)}"/>`;
      start += share * 100;
      return { out, color, share, s, i };
    });
    return `<div class="card card-b dcard">
      <div class="card-h"><div><h3>${title}</h3><p>${sub}</p></div>${link ? `<a class="link" href="${link[0]}">${link[1]} ${I('chev')}</a>` : ''}</div>
      <div class="dn dviz" id="${id}">
        <div class="dn-g">
          <svg viewBox="0 0 160 160" aria-hidden="false" role="group" aria-label="${esc(title)}">
            <circle cx="80" cy="80" r="62" class="trk"/>
            <g transform="rotate(-90 80 80)">${segs.map(x => x.out).join('')}</g>
          </svg>
          <div class="dn-c"><b class="kv">${fmt(total)}</b><span>${centerLabel}</span></div>
        </div>
        <ul class="lg">${segs.map(x => `<li data-i="${x.i}" data-tip="${esc(`${x.s.name} · ${fmt(x.s.v)} ${unit} · ${pct(x.share)}${x.s.detail ? ` — ${x.s.detail}` : ''}`)}"><i style="background:${x.color}"></i><span class="n">${x.s.name}</span><b>${N(fmt(x.s.v))}</b><small>${N(pct(x.share))}</small></li>`).join('')}</ul>
      </div>
      <p class="src">المصدر: ${source}</p>
    </div>`;
  }

  /* ---------- مؤشرات الأداء ---------- */
  const meter = (label, v, of, right, tip) => `<div class="mt" data-tip="${esc(tip || `${label}: ${right}`)}">
      <div class="mt-h"><span>${label}</span><b>${right}</b></div>
      <div class="mt-b"><i style="--w:${Math.min(100, v / of * 100).toFixed(1)}%"></i></div></div>`;

  function kpis(d) {
    const out = [];
    // 1) البحث العلمي
    out.push(`<div class="card card-b kp">
      <div class="kp-h"><span class="tile">${I('flask')}</span><div><h3>البحث العلمي · Scopus</h3><p>أبحاث 2026 مقارنة بمستوى 2025</p></div></div>
      <div class="kp-v"><b class="kv">${fmt(d.sc26)}</b><span>بحث في 2026 (أولي)</span>${delta(d.sc25, d.sc26, 'عن 2025')}</div>
      <div class="dviz">${meter('نسبة الوصول لمستوى 2025', d.sc26, d.sc25, `${N(pct(d.sc26 / d.sc25, 0))}`, `${fmt(d.sc26)} من ${fmt(d.sc25)} بحث (مستوى 2025)`)}</div>
      <p class="sc-note">${I('info')}<span>${typeof SC_NOTE !== 'undefined' ? SC_NOTE : ''}.</span></p>
      <p class="src">المصدر: أبحاث كليات الجامعة في منصة Scopus · <a href="#research">البحث العلمي والتصنيف العربي والدولي للجامعة</a></p></div>`);

    // 2) نسب النجاح
    if (d.pass) out.push(`<div class="card card-b kp">
      <div class="kp-h"><span class="tile">${I('award')}</span><div><h3>نسب النجاح · كلية الصيدلة</h3><p>متوسط مرجّح بعدد الطلاب المقيدين</p></div></div>
      <div class="kp-v"><b class="kv">${(d.pass[1].rate * 100).toFixed(1)}%</b><span>${d.pass[1].year}</span>${deltaPts(d.pass[0].rate, d.pass[1].rate, `عن ${d.pass[0].year}`)}</div>
      <div class="dviz">${d.pass.map(p => meter(p.year, p.rate, 1, N(pct(p.rate)), `${p.year}: ${pct(p.rate)} نجاح من ${fmt(p.n)} طالب مقيّد`)).join('')}</div>
      <p class="src">المصدر: تقرير نسب النجاح 2025-2026 · <a href="#faculty-pharmacy">كلية الصيدلة</a></p></div>`);

    // 3) نمو أعداد الطلاب
    if (d.growth.length) {
      const mx = Math.max(...d.growth.flatMap(g => [g.a, g.b]));
      out.push(`<div class="card card-b kp">
      <div class="kp-h"><span class="tile">${I('users')}</span><div><h3>نمو المقبولين الجدد</h3><p>تنسيق ${d.growth[0].years[0]} مقابل ${d.growth[0].years[1]}</p></div></div>
      <div class="gw dviz">${d.growth.map(g => `<div class="gr" data-tip="${esc(`كلية ${g.name}: ${fmt(g.a)} ← ${fmt(g.b)} طالب`)}">
          <div class="gr-h"><span>كلية ${g.name}</span>${delta(g.a, g.b)}</div>
          <div class="gb"><i class="a" style="--w:${(g.a / mx * 100).toFixed(1)}%"></i><b>${N(fmt(g.a))}</b></div>
          <div class="gb"><i class="b" style="--w:${(g.b / mx * 100).toFixed(1)}%"></i><b>${N(fmt(g.b))}</b></div></div>`).join('')}
        <div class="glg"><span><i class="a"></i>${N(d.growth[0].years[0])}</span><span><i class="b"></i>${N(d.growth[0].years[1])}</span></div></div>
      <p class="src">المصدر: ملف التنسيق والقبول · <a href="#admission">التنسيق والقبول</a></p></div>`);
    }

    // 4) تقدم المشروعات
    const tot = d.stages.reduce((s, x) => s + x.v, 0);
    out.push(`<div class="card card-b kp">
      <div class="kp-h"><span class="tile">${I('rocket')}</span><div><h3>تقدّم المشروعات المستقبلية</h3><p>${tot} مشروعات حسب مرحلتها</p></div></div>
      <div class="kp-v"><b class="kv">${d.stages[0].v}</b><span>من ${tot} جارٍ تنفيذها</span><span class="dl flat">${N(pct(d.stages[0].v / tot))}</span></div>
      <div class="sg dviz">${d.stages.map((s, i) => `<i style="--w:${(s.v / tot * 100).toFixed(2)}%;background:${s.c};--i:${i}" data-tip="${esc(`${s.name}: ${s.v} مشروعات`)}"></i>`).join('')}</div>
      <ul class="sgl">${d.stages.map(s => `<li><i style="background:${s.c}"></i>${s.name}<b>${N(s.v)}</b></li>`).join('')}</ul>
      <p class="src">المصدر: تقرير المشروعات المستقبلية · <a href="#future">المشروعات</a></p></div>`);
    return out.join('');
  }

  // أعداد الطلاب المقيدين بين العامين الجامعيين
  function enrCard(d) {
    if (!d.enrCmp.length) return '';
      const mx = Math.max(...d.enrCmp.flatMap(g => [g.a, g.b])), sa = d.enrCmp.reduce((t, g) => t + g.a, 0), sb = d.enrCmp.reduce((t, g) => t + g.b, 0);
      return `<div class="card card-b kp enr-kp">
      <div class="kp-h"><span class="tile">${I('users')}</span><div><h3>الطلاب المقيدون بين العامين</h3><p>${ENR_PREV_YEAR} مقابل ${ENR_YEAR} · ${d.enrCmp.length} كليات</p></div></div>
      <div class="kp-v"><b class="kv">${fmt(sb)}</b><span>طالب في ${ENR_YEAR} مقابل ${fmt(sa)}</span>${delta(sa, sb, `عن ${ENR_PREV_YEAR}`)}</div>
      <div class="gw dviz" style="margin-top:16px">${d.enrCmp.map(g => `<div class="gr" data-tip="${esc(`كلية ${g.name}: ${fmt(g.a)} ← ${fmt(g.b)} طالب`)}">
          <div class="gr-h"><span><a href="#faculty-${g.key}">كلية ${g.name}</a></span>${delta(g.a, g.b)}</div>
          <div class="gb"><i class="a" style="--w:${(g.a / mx * 100).toFixed(1)}%"></i><b>${N(fmt(g.a))}</b></div>
          <div class="gb"><i class="b" style="--w:${(g.b / mx * 100).toFixed(1)}%"></i><b>${N(fmt(g.b))}</b></div></div>`).join('')}
        <div class="glg"><span><i class="a"></i>${N(ENR_PREV_YEAR)}</span><span><i class="b"></i>${N(ENR_YEAR)}</span></div></div>
      <p class="src">المصدر: إحصائيات إدارة شئون الطلاب والخريجين لكل كلية · <a href="#faculties">الكليات</a></p></div>`;
    }


  function coverage(d) {
    return `<div class="card card-b cov">
      <div class="card-h"><div><h3>${I('check')}اكتمال بيانات الدليل</h3><p>نسبة ما غطته ملفات المجلد من محتوى الدليل حتى الآن</p></div></div>
      <div class="cov-l dviz">${d.coverage.map(c => meter(c.name, c.v, c.of, `${N(c.v)} <small>من ${N(c.of)}</small>`, `${c.name}: ${c.v} من ${c.of} (${pct(c.v / c.of, 0)})`)).join('')}</div>
    </div>`;
  }

  /* ---------- الواجهة اللي app.js بيستدعيها ---------- */
  window.ERU_DASH = () => {
    let d;
    try { d = compute(); } catch (e) { console.warn('dashboard:', e); return ''; }
    return `<section class="sec dash" aria-labelledby="dash-h"><div class="container">
      <div class="sec-h"><div><h2 id="dash-h">لوحة الأداء والمؤشرات</h2><p>قياس مستوى التقدّم في محاور الدليل، محسوب مباشرة من ملفات المجلد</p></div></div>
      <div class="dg2">
        ${donut({ id: 'dn-stu', title: 'توزيع الطلاب على الكليات', sub: `${fmt(d.totalStu)} طالب مقيّد في ${d.withStu.length} كليات · ${typeof ENR_YEAR !== 'undefined' ? ENR_YEAR : ''}`,
          slices: d.stuSlices, total: d.totalStu, unit: 'طالب', centerLabel: 'طالب',
          source: 'إحصائيات إدارة شئون الطلاب والخريجين لكل كلية', link: ['#faculties', 'الكليات'] })}
        ${donut({ id: 'dn-sc', title: 'أبحاث Scopus 2026 حسب الكلية', sub: `${fmt(d.sc26)} بحث منشور على Scopus في 2026 · أعداد أولية يُستكمل حصرها في يوليو 2027`,
          slices: d.scSlices, total: d.sc26, unit: 'بحث', centerLabel: 'بحث 2026',
          source: 'أبحاث كليات الجامعة في منصة Scopus لعامي 25-26', link: ['#research', 'البحث العلمي والتصنيف العربي والدولي للجامعة'] })}
      </div>
      <div class="kpis">${kpis(d)}</div>
      ${enrCard(d)}
      ${coverage(d)}
    </div></section>`;
  };

  /* ---------- التلميح (Tooltip) والتظليل المتبادل ---------- */
  let tip;
  const showTip = (el, x, y) => {
    if (!tip) { tip = document.createElement('div'); tip.className = 'dtip'; tip.setAttribute('role', 'tooltip'); document.body.append(tip); }
    tip.textContent = el.dataset.tip;
    tip.classList.add('on');
    const r = tip.getBoundingClientRect();
    tip.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, x - r.width / 2)) + 'px';
    tip.style.top = Math.max(8, y - r.height - 14) + 'px';
  };
  const hideTip = () => tip && tip.classList.remove('on');
  const focusSeg = (el, on) => {
    const dn = el.closest('.dn'); if (!dn) return;
    const i = el.dataset.i;
    dn.classList.toggle('hl', on);
    dn.querySelectorAll('[data-i]').forEach(x => x.classList.toggle('on', on && x.dataset.i === i));
  };
  document.addEventListener('pointermove', e => {
    const el = e.target.closest && e.target.closest(':is(.dash,.chv,.hr-tb) [data-tip]');
    if (!el) return hideTip();
    showTip(el, e.clientX, e.clientY);
  }, { passive: true });
  document.addEventListener('pointerover', e => { const el = e.target.closest && e.target.closest('.dash [data-i]'); if (el) focusSeg(el, true); });
  document.addEventListener('pointerout', e => { const el = e.target.closest && e.target.closest('.dash [data-i]'); if (el) focusSeg(el, false); });
  document.addEventListener('focusin', e => {
    const el = e.target.closest && e.target.closest(':is(.dash,.chv,.hr-tb) [data-tip]');
    if (!el) return;
    const r = el.getBoundingClientRect(); showTip(el, r.left + r.width / 2, r.top); focusSeg(el, true);
  });
  document.addEventListener('focusout', e => { const el = e.target.closest && e.target.closest('.dash [data-i]'); hideTip(); if (el) focusSeg(el, false); });
  addEventListener('scroll', hideTip, { passive: true });
})();
