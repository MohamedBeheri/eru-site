/* ==========================================================================
 * motion.js — طبقة الحركة للموقع (JavaScript خالص، من غير مكتبات)
 *
 * بتشتغل بعد كل مرة app.js يرسم صفحة (الحدث eru:render) وبتضيف:
 *  1. خلفية "شبكة بحثية" متحركة (Canvas) في الواجهة ورؤوس الصفحات
 *  2. ظهور العناوين كلمة كلمة
 *  3. الختم الأكاديمي المتحرك في الواجهة
 *  4. ظهور الكروت بالتتابع عند النزول (IntersectionObserver)
 *  5. عدّادات للأرقام، ورسوم بيانية بتنمو لما تظهر
 *  6. شريط تقدّم القراءة، وزر الرجوع لأعلى، وتأثير الموجة في الأزرار
 *  7. انتقال ناعم بين الصفحات (View Transitions API) لو المتصفح بيدعمه
 * لو المستخدم مفعّل "تقليل الحركة"، كل ده بيتلغي والمحتوى يظهر على طول.
 * ========================================================================== */
(() => {
  'use strict';

  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => mq.matches;
  const hasIO = 'IntersectionObserver' in window;

  /* ---------------------------------------------------------------------
   * 1) شبكة بحثية متحركة: نقاط بتتحرك ببطء وبتتوصل بخطوط لما تقرب
   * ------------------------------------------------------------------- */
  const nets = new Set();
  class ResearchNet {
    constructor(host, opts = {}) {
      this.host = host;
      this.density = opts.density || 15000;          // بكسل² لكل نقطة
      this.link = opts.link || 130;                  // أقصى مسافة للتوصيل
      this.c = document.createElement('canvas');
      this.c.className = 'mx-net';
      this.c.setAttribute('aria-hidden', 'true');
      host.prepend(this.c);
      this.ctx = this.c.getContext('2d');
      this.mouse = { x: -1e4, y: -1e4 };
      this.visible = true;
      this.resize();
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(host);
      host.addEventListener('pointermove', e => {
        const r = this.c.getBoundingClientRect();
        this.mouse.x = e.clientX - r.left; this.mouse.y = e.clientY - r.top;
      });
      host.addEventListener('pointerleave', () => { this.mouse.x = this.mouse.y = -1e4; });
      if (hasIO) {
        this.io = new IntersectionObserver(([en]) => { this.visible = en.isIntersecting; if (this.visible) this.kick(); });
        this.io.observe(host);
      }
      nets.add(this);
      this.kick();
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = this.host.clientWidth, h = this.host.clientHeight;
      if (!w || !h) return;
      this.w = w; this.h = h;
      this.c.width = w * dpr; this.c.height = h * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.max(18, Math.min(90, Math.round((w * h) / this.density)));
      this.pts = Array.from({ length: n }, (_, i) => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28,
        r: Math.random() * 1.6 + .8,
        gold: i % 7 === 0                              // نقطة ذهبية كل 7 نقاط
      }));
      if (reduced()) this.draw();                      // صورة ثابتة من غير حركة
    }
    kick() { if (!this.raf && !reduced()) this.raf = requestAnimationFrame(t => this.loop(t)); }
    loop() {
      this.raf = 0;
      if (!this.c.isConnected) return this.destroy(); // الصفحة اتغيرت
      if (!this.visible || document.hidden) return;
      this.step(); this.draw();
      this.raf = requestAnimationFrame(t => this.loop(t));
    }
    step() {
      for (const p of this.pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > this.w) p.vx *= -1;
        if (p.y < 0 || p.y > this.h) p.vy *= -1;
        // النقاط بتنجذب بخفة ناحية الماوس
        const dx = this.mouse.x - p.x, dy = this.mouse.y - p.y, d = Math.hypot(dx, dy);
        if (d < 180 && d > 1) { p.x += dx / d * .25; p.y += dy / d * .25; }
      }
    }
    draw() {
      const { ctx, pts, link } = this;
      if (!pts) return;
      ctx.clearRect(0, 0, this.w, this.h);
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < link) {
            ctx.strokeStyle = `rgba(213,224,238,${(1 - d / link) * .22})`;
            ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const dm = Math.hypot(a.x - this.mouse.x, a.y - this.mouse.y);
        if (dm < 180) {
          ctx.strokeStyle = `rgba(229,72,77,${(1 - dm / 180) * .55})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(this.mouse.x, this.mouse.y); ctx.stroke();
        }
      }
      for (const p of pts) {
        ctx.fillStyle = p.gold ? 'rgba(228,185,107,.9)' : 'rgba(255,255,255,.55)';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.gold ? p.r + .8 : p.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    destroy() { cancelAnimationFrame(this.raf); this.ro.disconnect(); this.io && this.io.disconnect(); nets.delete(this); }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) nets.forEach(n => n.kick()); });

  /* ---------------------------------------------------------------------
   * 2) العنوان يظهر كلمة كلمة
   * ------------------------------------------------------------------- */
  const splitWords = el => {
    if (!el || el.dataset.mxSplit) return;
    el.dataset.mxSplit = '1';
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = el.textContent.trim().split(/\s+/)
      .map((w, i) => `<span class="mx-w" aria-hidden="true" style="--i:${i}">${w.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))}</span>`).join(' ');
  };

  /* ---------------------------------------------------------------------
   * 3) الختم الأكاديمي في الواجهة
   * ------------------------------------------------------------------- */
  const seal = chips => {
    const ticks = Array.from({ length: 60 }, (_, i) => {
      const a = i * 6 * Math.PI / 180, r1 = 182, r2 = i % 5 ? 188 : 194;
      return `<line x1="${200 + r1 * Math.cos(a)}" y1="${200 + r1 * Math.sin(a)}" x2="${200 + r2 * Math.cos(a)}" y2="${200 + r2 * Math.sin(a)}"/>`;
    }).join('');
    return `<div class="mx-seal" aria-hidden="true">
      <div class="glow"></div>
      <svg viewBox="0 0 400 400">
        <defs><path id="mx-tp" d="M200,200 m-150,0 a150,150 0 1,1 300,0 a150,150 0 1,1 -300,0"/></defs>
        <circle class="draw" cx="200" cy="200" r="198" fill="none" stroke="#E4B96B" stroke-opacity=".55" stroke-width="1.2" style="--len:1245"/>
        <g class="r1" stroke="#ffffff55" stroke-width="1.2">${ticks}</g>
        <g class="r2"><circle cx="200" cy="200" r="168" fill="none" stroke="#ffffff30" stroke-width="1" stroke-dasharray="2 8"/>
          <text font-family="Inter" font-size="11.5" font-weight="600" letter-spacing="4.2" fill="#ffffffa0">
            <textPath href="#mx-tp">EGYPTIAN RUSSIAN UNIVERSITY · DIGITAL GUIDE · ANNUAL REPORT 2025/2026 ·</textPath></text></g>
        <g class="r3"><circle cx="200" cy="200" r="128" fill="none" stroke="#E4B96B" stroke-opacity=".35" stroke-width="1"/>
          <circle cx="328" cy="200" r="5" fill="#E4B96B"/><circle cx="72" cy="200" r="3.5" fill="#fff" fill-opacity=".8"/>
          <circle cx="200" cy="72" r="2.5" fill="#E4B96B" fill-opacity=".7"/></g>
      </svg>
      <div class="core"><img src="assets/img/logo.png" alt=""></div>
      ${chips.map((c, i) => `<div class="chip c${i + 1}"><b>${c[0]}</b><span>${c[1]}</span></div>`).join('')}
    </div>`;
  };

  /* ---------------------------------------------------------------------
   * 4 + 5) الظهور عند النزول، العدّادات، والرسوم البيانية
   * ------------------------------------------------------------------- */
  const countUp = el => {
    if (el.dataset.mxCount || reduced()) return;
    const txt = el.textContent.trim();
    if (el.children.length && !el.matches('.stat .v')) return;   // نص جواه عناصر: العد كان بيلزق الأرقام في الكلام
    const m = txt.match(/^([\d,]+(?:\.\d+)?)(.*)$/);   // رقم في الأول، وبعده أي نص (زي %)
    if (!m || /^[–-]\d/.test(m[2])) return;            // range (126–150): no counting
    el.dataset.mxCount = '1';
    const target = parseFloat(m[1].replace(/,/g, '')), comma = m[1].includes(','), dec = (m[1].split('.')[1] || '').length;
    const fmt = v => { let s = v.toFixed(dec); if (comma) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: dec }); return s + m[2]; };
    const t0 = performance.now(), dur = 1600;
    el.style.minWidth = el.offsetWidth + 'px';         // علشان النص ما يهتزش وهو بيعد
    el.style.display = el.style.display || '';
    const tick = now => {
      const k = Math.min(1, (now - t0) / dur), e = k === 1 ? 1 : 1 - Math.pow(2, -10 * k);   // expo-out
      el.textContent = fmt(target * e);
      if (k < 1) requestAnimationFrame(tick); else { el.textContent = txt; el.style.minWidth = ''; }
    };
    el.textContent = fmt(0);
    requestAnimationFrame(tick);
  };

  const revealIO = hasIO ? new IntersectionObserver(entries => {
    for (const en of entries) {
      if (!en.isIntersecting || (en.intersectionRatio < .12 && en.boundingClientRect.height < innerHeight * 2)) continue;
      const el = en.target;
      el.classList.add('mx-in');
      el.querySelectorAll('.stat .v, .colbars b, .hbar .v, .kv, .kv b').forEach(countUp);
      if (el.matches('.stat')) el.querySelectorAll('.v').forEach(countUp);
      revealIO.unobserve(el);
    }
  }, { threshold: [0, .12], rootMargin: '0px 0px -6% 0px' }) : null;

  const reveal = (el, d = 0, kind = '') => {
    if (el.classList.contains('mx-rv') || el.closest('.mx-rv')) return;  // ما نحركش نفس العنصر مرتين
    if (reduced() || !revealIO) { el.classList.add('mx-in'); return; }
    el.classList.add('mx-rv'); if (kind) el.classList.add(kind);
    el.style.setProperty('--d', d);
    revealIO.observe(el);
  };

  // الرسوم البيانية (حتى اللي بتيجي بعدين جوه التابات)
  const watchCharts = root => root.querySelectorAll('.colbars, .hbar, .bl, .dviz').forEach(ch => {
    if (ch.dataset.mxChart) return; ch.dataset.mxChart = '1';
    if (reduced() || !revealIO) { ch.classList.add('mx-in'); return; }
    revealIO.observe(ch);
  });

  const REVEAL = [
    // [المجموعة, العنصر, نوع الحركة]
    ['.stats', ':scope > .card', 'mx-zoom'],
    ['.areas', ':scope > .card', ''],
    ['.card.rows', ':scope > .row', 'mx-left'],
  ];

  const enhance = () => {
    const main = document.getElementById('main');
    if (!main) return;

    // الواجهة ورؤوس الصفحات
    const hero = main.querySelector('.hero');
    if (hero) {
      splitWords(hero.querySelector('h1'));
      const st = [...main.querySelectorAll('.stats .stat')].map(s => [s.querySelector('.v')?.textContent.trim(), s.querySelector('.l')?.textContent.trim()]);
      const chips = [st[2] && [st[2][0], 'بحث على Scopus 2026'], st[0] && [st[0][0], 'كليات'], st[1] && [st[1][0], 'طالب']].filter(Boolean);
      hero.querySelector('.container').insertAdjacentHTML('beforeend', seal(chips));
      new ResearchNet(hero, { density: 13000 });
    }
    const ph = main.querySelector('.ph');
    if (ph) new ResearchNet(ph, { density: 22000, link: 110 });

    // المجموعات اللي ليها ترتيب واضح
    REVEAL.forEach(([g, item, kind]) => main.querySelectorAll(g).forEach(grp =>
      grp.querySelectorAll(item).forEach((el, i) => reveal(el, Math.min(i, 6), kind))));

    // باقي الكروت وعناوين الأقسام
    const loose = [...main.querySelectorAll('.sec-h, .card, .pn, .note, .callout')]
      .filter(el => !el.closest('.hero, .ph, .mdl, .drw'));
    const seen = new Map();
    loose.forEach(el => {
      const k = el.parentElement; const i = seen.get(k) || 0; seen.set(k, i + 1);
      reveal(el, Math.min(i, 5));
    });

    watchCharts(main);
  };

  // محتوى بيتضاف بعد الرسم (تابات الكليات، صفحات الأبحاث)
  const mo = new MutationObserver(muts => {
    for (const m of muts) m.addedNodes.forEach(n => { if (n.nodeType === 1) watchCharts(n.parentElement || n); });
  });

  /* ---------------------------------------------------------------------
   * 6) عناصر ثابتة: شريط القراءة، زر الرجوع لأعلى، الهيدر، الموجة
   * ------------------------------------------------------------------- */
  const bar = document.createElement('div'); bar.className = 'mx-progress'; bar.setAttribute('aria-hidden', 'true');
  const top = document.createElement('button'); top.className = 'mx-top'; top.type = 'button'; top.setAttribute('aria-label', 'الرجوع لأعلى الصفحة');
  top.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="bg" cx="24" cy="24" r="22"/><circle class="fg" cx="24" cy="24" r="22"/></svg><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
  top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }));
  document.body.append(bar, top);

  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, scrollY / max) : 0;
      bar.style.setProperty('--p', p.toFixed(4));
      top.style.setProperty('--p', p.toFixed(4));
      top.classList.toggle('on', scrollY > innerHeight * .8);
      document.body.classList.toggle('mx-scrolled', scrollY > 8);
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });

  // موجة عند الضغط على الأزرار
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn, .chip, .fab');
    if (!b || reduced()) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2;
    const w = document.createElement('span'); w.className = 'mx-ripple';
    w.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    b.style.overflow = 'hidden'; b.append(w);
    setTimeout(() => w.remove(), 650);
  });

  // ضوء بيتبع الماوس جوه الكروت
  document.addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest('.card.area, .card.stat');
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', `${e.clientX - r.left}px`);
    c.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });

  /* ---------------------------------------------------------------------
   * 7) انتقال بين الصفحات — app.js بيستدعي ERU_MOTION.transition(render)
   * ------------------------------------------------------------------- */
  window.ERU_MOTION = {
    transition(fn) {
      if (!document.startViewTransition || reduced()) return fn();
      const vt = document.startViewTransition(fn);
      // لو المستخدم غيّر الصفحة بسرعة، الانتقال القديم بيتلغي — ده طبيعي ومش خطأ
      [vt.ready, vt.finished, vt.updateCallbackDone].forEach(p => p && p.catch(() => {}));
    }
  };

  /* ---------------------------------------------------------------------
   * 8) افتتاح الموقع: بيظهر أول مرة في الجلسة، ويعرض محاور الدليل وأرقامها
   * ------------------------------------------------------------------- */
  let introOn = false, pending = false;
  const IX_ICON = {
    building: 'M3 21h18 M5 21V8l7-4 7 4v13 M9 21v-4h6v4 M9 10h.01 M15 10h.01 M9 14h.01 M15 14h.01',
    users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8',
    flask: 'M9 3h6 M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3 M7 15h10',
    chart: 'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',
    file: 'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z M14 3v5h5 M9 13h6 M9 17h6',
    rocket: 'M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2 M14 4c3-1 6-1 6-1s0 3-1 6l-7 7-4-4z M9 11H6l-2 2 3 1 M13 15v3l-2 2-1-3',
    globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M3 12h18 M12 3c2.5 3 2.5 15 0 18 M12 3c-2.5 3-2.5 15 0 18'
  };
  const introAxes = () => {
    // بيانات data/*.js (متاحة كمتغيرات عامة)
    const fac = typeof FAC !== 'undefined' ? FAC : [], pubs = typeof PUBS !== 'undefined' ? PUBS : [], sc = typeof SC !== 'undefined' ? SC : [];
    const stu = fac.reduce((s, f) => s + (f[3] == null ? 0 : Number(String(f[3]).replace(/,/g, ''))), 0);
    const sc26 = sc.reduce((s, r) => s + (r[2] || 0), 0);
    return [
      ['building', fac.length, 'كليات'], ['users', stu.toLocaleString('en-US'), 'طالب'],
      ['flask', pubs.length, 'بحث منشور 2026'], ['chart', sc26, 'بحث على Scopus'],
      ['file', 14, 'تقريرًا'], ['globe', typeof PARTNERS !== 'undefined' ? PARTNERS.length : 0, 'اتفاقية تعاون']
    ];
  };
  const intro = (force = false) => {
    if (introOn) return;
    let seen = false; try { seen = sessionStorage.getItem('eru-intro') === '1'; } catch (_) {}
    if (!force && (seen || reduced())) return;
    try { sessionStorage.setItem('eru-intro', '1'); } catch (_) {}
    introOn = true;
    document.documentElement.classList.add('ix-on');
    const ring = (r, cls, extra = '') => `<circle class="${cls}" cx="120" cy="120" r="${r}" pathLength="100" ${extra}/>`;
    const el = document.createElement('div');
    el.className = 'ix';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'افتتاح الموقع');
    el.innerHTML = `<div class="ix-in">
        <div class="ix-logo"><svg viewBox="0 0 240 240" aria-hidden="true">${ring(114, 'o1')}${ring(100, 'o2', 'stroke-dasharray="1 3"')}${ring(86, 'o3')}
          <g class="orb"><circle cx="234" cy="120" r="4"/><circle cx="6" cy="120" r="2.5"/></g></svg>
          <span class="ix-core"><img src="assets/img/logo.png" alt=""></span></div>
        <p class="ix-ey">العام الجامعي 2025/2026</p>
        <h2 class="ix-t">${'الجامعة المصرية الروسية'.split(' ').map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ')}</h2>
        <p class="ix-s">الدليل الرقمي والتقرير السنوي</p>
        <ul class="ix-ax">${introAxes().map((a, i) => `<li style="--i:${i}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IX_ICON[a[0]]}"/></svg><b class="ix-n">${a[1]}</b><span>${a[2]}</span></li>`).join('')}</ul>
        <div class="ix-bar" aria-hidden="true"><i></i></div>
      </div>
      <button type="button" class="ix-skip">تخطّي الافتتاح</button>`;
    document.body.append(el);
    const net = new ResearchNet(el, { density: 11000, link: 140 });
    const skip = el.querySelector('.ix-skip');
    skip.focus({ preventScroll: true });
    // العدّادات بتبدأ لما المحور يظهر
    el.querySelectorAll('.ix-n').forEach((n, i) => setTimeout(() => countUp(n), 1900 + i * 140));
    let done = false;
    const close = () => {
      if (done) return; done = true;
      clearTimeout(auto);
      el.classList.add('out');
      document.documentElement.classList.remove('ix-on');
      document.removeEventListener('keydown', onKey);
      introOn = false;
      if (pending) { pending = false; enhance(); onScroll(); }
      setTimeout(() => { net.destroy(); el.remove(); }, 1000);
    };
    const onKey = e => { if (e.key === 'Escape' || e.key === 'Enter') close(); };
    skip.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    const auto = setTimeout(close, 4800);
  };
  window.ERU_MOTION.intro = () => intro(true);
  intro();

  // رابط "مشاهدة الافتتاح" في آخر الصفحة
  const replayLink = () => {
    const bot = document.querySelector('.footer .bot .container');
    if (!bot || bot.querySelector('.ix-replay')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'ix-replay'; b.textContent = '▶ مشاهدة الافتتاح';
    b.addEventListener('click', () => { window.scrollTo(0, 0); intro(true); });
    bot.append(b);
  };

  document.addEventListener('eru:render', () => {
    replayLink();
    if (introOn) { pending = true; return; }   // الحركة تبدأ بعد ما الافتتاح يخلص
    enhance();
    const app = document.getElementById('main');
    if (app) { mo.disconnect(); mo.observe(app, { childList: true, subtree: true }); }
    onScroll();
  });
})();
