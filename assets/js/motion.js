/* ==========================================================================
 * motion.js — طبقة الحركة للموقع (JavaScript خالص، من غير مكتبات)
 *
 * بتشتغل بعد كل مرة app.js يرسم صفحة (الحدث eru:render) وبتضيف:
 *  1. رابط إعادة مشاهدة الافتتاحية (الافتتاحية في auth.js)
 *  2. صور الهيرو المتبدلة بـ fade
 *  4. ظهور الكروت بالتتابع عند النزول (IntersectionObserver)
 *  5. عدّادات للأرقام، ورسوم بيانية بتنمو لما تظهر
 *  6. شريط تقدّم القراءة، وزر الرجوع لأعلى، وتأثير الموجة في الأزرار
 *  7. كل الصفحات بتظهر بـ fade (View Transitions API، أو حركة CSS لو المتصفح مش بيدعمه)
 * لو المستخدم مفعّل "تقليل الحركة"، كل ده بيتلغي والمحتوى يظهر على طول.
 * ========================================================================== */
(() => {
  'use strict';

  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => mq.matches;
  const hasIO = 'IntersectionObserver' in window;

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

  const reveal = (el, d = 0) => {
    if (el.classList.contains('mx-rv') || el.closest('.mx-rv')) return;  // ما نحركش نفس العنصر مرتين
    if (reduced() || !revealIO) { el.classList.add('mx-in'); return; }
    el.classList.add('mx-rv');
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
    // [المجموعة, العنصر]
    ['.stats', ':scope > .card'],
    ['.areas', ':scope > .card'],
    ['.card.rows', ':scope > .row'],
  ];

  /* ---------------------------------------------------------------------
   * 2) صور الهيرو: تبديل تلقائي بـ fade كل 5 ثواني، مع نقط وزرار إيقاف
   * ------------------------------------------------------------------- */
  const heroSlider = hero => {
    const box = hero && hero.querySelector('.hero-sl');
    if (!box || box.dataset.on) return;
    box.dataset.on = '1';
    const imgs = [...box.querySelectorAll('img')], ct = hero.querySelector('.hero-ct');
    const dots = [...ct.querySelectorAll('.dots button')], cap = ct.querySelector('.cap'), pp = ct.querySelector('.pp');
    let cur = 0, want = 0, timer = 0, paused = reduced();
    const load = i => { const im = imgs[i]; if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } return im.decode ? im.decode().catch(() => {}) : Promise.resolve(); };
    const show = async i => {
      want = i; await load(i);
      if (want !== i || !box.isConnected) return;       // المستخدم اختار صورة تانية أو الصفحة اتغيرت
      cur = i;
      imgs.forEach((im, k) => { im.classList.toggle('on', k === i); k === i ? im.removeAttribute('aria-hidden') : im.setAttribute('aria-hidden', 'true'); });
      dots.forEach((d, k) => { d.classList.toggle('on', k === i); k === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'); });
      cap.textContent = imgs[i].alt;
      load((i + 1) % imgs.length);
    };
    const run = () => {
      clearInterval(timer);
      pp.classList.toggle('off', paused);
      pp.setAttribute('aria-label', paused ? 'تشغيل تبديل الصور' : 'إيقاف تبديل الصور');
      if (!paused) timer = setInterval(() => { if (!box.isConnected) return clearInterval(timer); if (!document.hidden) show((cur + 1) % imgs.length); }, 5000);
    };
    dots.forEach((d, i) => d.addEventListener('click', () => { show(i); run(); }));
    pp.addEventListener('click', () => { paused = !paused; run(); });
    load(1); run();
  };

  const enhance = () => {
    const main = document.getElementById('main');
    if (!main) return;

    heroSlider(main.querySelector('.hero'));

    // المجموعات اللي ليها ترتيب واضح
    REVEAL.forEach(([g, item]) => main.querySelectorAll(g).forEach(grp =>
      grp.querySelectorAll(item).forEach((el, i) => reveal(el, Math.min(i, 6)))));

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
  // ظهور الصفحة بـ fade
  const fadePage = () => { const m = document.getElementById('main'); if (!m || reduced()) return; m.classList.add('mx-page'); m.addEventListener('animationend', e => { if (e.target === m) m.classList.remove('mx-page'); }); };
  document.addEventListener('eru:render', fadePage, { once: true });
  window.ERU_MOTION = {
    transition(fn) {
      if (!document.startViewTransition || reduced()) { fn(); return fadePage(); }
      const vt = document.startViewTransition(fn);
      // لو المستخدم غيّر الصفحة بسرعة، الانتقال القديم بيتلغي — ده طبيعي ومش خطأ
      [vt.ready, vt.finished, vt.updateCallbackDone].forEach(p => p && p.catch(() => {}));
    }
  };

  // رابط "مشاهدة الافتتاح" في آخر الصفحة
  const replayLink = () => {
    const bot = document.querySelector('.footer .bot .container');
    if (!bot || !window.ERU_OPENING || bot.querySelector('.ix-replay')) return;   // الافتتاحية نفسها في auth.js
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'ix-replay'; b.textContent = '▶ مشاهدة الافتتاح';
    b.addEventListener('click', () => { window.ERU_OPENING(); });
    bot.append(b);
  };

  document.addEventListener('eru:render', () => {
    replayLink();
    enhance();
    const app = document.getElementById('main');
    if (app) { mo.disconnect(); mo.observe(app, { childList: true, subtree: true }); }
    onScroll();
  });
})();
