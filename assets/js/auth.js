/* ==========================================================================
 * auth.js — تسجيل الدخول (الملف العام الوحيد في الموقع مع ملفات CSS)
 *
 * البيانات وسكربتات الواجهة مش منشورة على GitHub Pages؛ متخزنة في Supabase
 * (جدول site_files) ومحمية بـ RLS: محدش يقدر يقرأها غير مستخدم له حساب نشط.
 * بعد تسجيل الدخول الملف ده بيحمّلها بالترتيب ويشغّلها.
 * إدارة المستخدمين: صفحة #users (للمديرين) ← دالة admin-users على Supabase.
 * ========================================================================== */
(() => {
  'use strict';
  const SB_URL = 'https://ihgndsldsdsksbrhddzl.supabase.co';
  const SB_KEY = 'sb_publishable_CyjQuTiNO7suJrU4rqskhQ_se46kZLp'; // مفتاح عام (publishable) — الحماية من RLS
  const DOMAIN = 'users.eru-site.example'; // اسم المستخدم بيتحوّل لإيميل داخلي، ومفيش إيميلات بتتبعت
  const app = document.getElementById('app');
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  if (!window.supabase) { app.innerHTML = '<p class="auth-fatal">تعذّر تحميل مكوّن تسجيل الدخول. تأكد من الاتصال بالإنترنت ثم أعد تحميل الصفحة.</p>'; return; }
  const sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'eru-auth' } });

  const ICO = {
    user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    lock: 'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4',
    eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'
  };
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[n]}"/></svg>`;

  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // شبكة النقاط المتحركة في الخلفية (نسخة خفيفة من شبكة الافتتاح)
  function net(host) {
    const c = document.createElement('canvas'); c.className = 'auth-net'; c.setAttribute('aria-hidden', 'true'); host.prepend(c);
    const ctx = c.getContext('2d'); let w = 0, h = 0, pts = [], mx = -1e4, my = -1e4;
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2); w = host.clientWidth; h = host.clientHeight; if (!w || !h) return;
      c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.max(18, Math.min(80, Math.round(w * h / 12000)));
      pts = Array.from({ length: n }, (_, i) => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28, r: Math.random() * 1.6 + .8, g: i % 7 === 0 }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) { const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 140) { ctx.strokeStyle = `rgba(213,224,238,${(1 - d / 140) * .22})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } }
        const dm = Math.hypot(a.x - mx, a.y - my);
        if (dm < 170) { ctx.strokeStyle = `rgba(228,185,107,${(1 - dm / 170) * .45})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mx, my); ctx.stroke(); }
      }
      for (const p of pts) { ctx.fillStyle = p.g ? 'rgba(228,185,107,.9)' : 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.g ? p.r + .8 : p.r, 0, Math.PI * 2); ctx.fill(); }
    };
    const loop = () => {
      if (!c.isConnected) return ro.disconnect();
      if (!document.hidden) { for (const p of pts) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1; } draw(); }
      requestAnimationFrame(loop);
    };
    const ro = new ResizeObserver(() => { size(); draw(); }); ro.observe(host);
    host.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    host.addEventListener('pointerleave', () => { mx = my = -1e4; });
    size(); reduced() ? draw() : requestAnimationFrame(loop);
  }

  function loginView(msg = '', kind = 'er') {
    document.body.classList.add('auth-on');
    document.title = 'تسجيل الدخول · الجامعة المصرية الروسية';
    let seen = false; try { seen = sessionStorage.getItem('eru-intro') === '1'; } catch (_) {}
    const play = !seen && !msg && !reduced();
    try { sessionStorage.setItem('eru-intro', '1'); } catch (_) {}   // الافتتاح مرة واحدة في الجلسة
    const ring = (r, cls, extra = '') => `<circle class="${cls}" cx="120" cy="120" r="${r}" pathLength="100" ${extra}/>`;
    app.innerHTML = `<main id="main" class="auth ${play ? 'intro' : 'ready'}">
 <div class="auth-stage">
  <section class="auth-hero" aria-label="الجامعة المصرية الروسية">
   <div class="ix-logo"><svg viewBox="0 0 240 240" aria-hidden="true">${ring(114, 'o1')}${ring(100, 'o2', 'stroke-dasharray="1 3"')}${ring(86, 'o3')}<g class="orb"><circle cx="234" cy="120" r="4"/><circle cx="6" cy="120" r="2.5"/></g></svg>
    <span class="ix-core"><img src="assets/img/logo.png" alt="شعار الجامعة المصرية الروسية"></span></div>
   <p class="ix-ey">العام الجامعي 2025/2026</p>
   <h1 class="ix-t">${'الجامعة المصرية الروسية'.split(' ').map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ')}</h1>
   <p class="ix-s">الدليل الرقمي والتقرير السنوي</p>
   <div class="ix-bar" aria-hidden="true"><i></i></div>
  </section>
  <form class="auth-box" data-auth novalidate>
   <h2>تسجيل الدخول</h2>
   <p class="auth-sub">الاطلاع على محتوى الدليل متاح للمستخدمين المسجلين فقط.</p>
   <div class="auth-msg ${kind}" role="alert" ${msg ? '' : 'hidden'}>${esc(msg)}</div>
   <label class="auth-l" for="au">اسم المستخدم</label>
   <span class="field">${ic('user')}<input id="au" name="u" autocomplete="username" autocapitalize="none" spellcheck="false" dir="ltr" required></span>
   <label class="auth-l" for="ap">كلمة المرور</label>
   <span class="field">${ic('lock')}<input id="ap" name="p" type="password" autocomplete="current-password" dir="ltr" required><button type="button" class="auth-eye" data-eye aria-label="إظهار كلمة المرور">${ic('eye')}</button></span>
   <button class="btn auth-go" type="submit">تسجيل الدخول</button>
   <p class="auth-help">لإنشاء حساب أو استعادة كلمة المرور تواصل مع مدير الموقع.</p>
  </form>
 </div>
 <button type="button" class="ix-skip auth-skip" data-skip>تخطّي الافتتاح</button>
</main>`;
    const root = app.querySelector('.auth'), hero = root.querySelector('.auth-hero'), f = app.querySelector('[data-auth]');
    net(root);

    // الانتقال من الافتتاح لصفحة الدخول: الشعار والعنوان بيتحركوا لمكانهم (FLIP) والنموذج يظهر
    let readyDone = !play, timer;
    const ready = () => {
      if (readyDone) return; readyDone = true; clearTimeout(timer);
      document.removeEventListener('keydown', onKey);
      const a = hero.getBoundingClientRect();
      root.classList.replace('intro', 'ready');
      const b = hero.getBoundingClientRect();
      const sc = a.width / b.width;
      hero.animate([{ transform: `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px,${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${sc})` }, { transform: 'none' }],
        { duration: 900, easing: 'cubic-bezier(.65,0,.35,1)' });
      setTimeout(() => f.u.focus({ preventScroll: true }), 700);
    };
    const onKey = e => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); ready(); } };
    if (play) { timer = setTimeout(ready, 3600); document.addEventListener('keydown', onKey); root.querySelector('[data-skip]').onclick = ready; root.querySelector('[data-skip]').focus({ preventScroll: true }); }
    else f.u.focus({ preventScroll: true });

    f.querySelector('[data-eye]').onclick = () => { const p = f.p; p.type = p.type === 'password' ? 'text' : 'password'; };
    f.onsubmit = async e => {
      e.preventDefault();
      const u = f.u.value.trim().toLowerCase(), p = f.p.value;
      const box = f.querySelector('.auth-msg'), go = f.querySelector('.auth-go');
      const show = (t, k = 'er') => { box.textContent = t; box.className = 'auth-msg ' + k; box.hidden = false; f.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 300 }); };
      if (!u || !p) return show('اكتب اسم المستخدم وكلمة المرور.');
      go.disabled = true; go.textContent = 'جارٍ التحقق…';
      const { error } = await sb.auth.signInWithPassword({ email: `${u}@${DOMAIN}`, password: p });
      if (error) {
        go.disabled = false; go.textContent = 'تسجيل الدخول';
        const m = /invalid login|invalid credentials/i.test(error.message) ? 'اسم المستخدم أو كلمة المرور غير صحيحة.'
          : /banned/i.test(error.message) ? 'هذا الحساب معطّل. تواصل مع مدير الموقع.'
          : /rate|too many/i.test(error.message) ? 'محاولات كثيرة. انتظر قليلًا ثم حاول مرة أخرى.'
          : 'تعذّر الاتصال بخادم تسجيل الدخول. تأكد من الاتصال بالإنترنت ثم حاول مرة أخرى.';
        return show(m);
      }
      sb.rpc('touch_login').then(() => {}, () => {});
      root.classList.add('leaving');
      setTimeout(start, 450);
    };
  }

  function loadingView() {
    document.body.classList.add('auth-on');
    app.innerHTML = '<main id="main" class="auth ready"><div class="auth-load" role="status"><span class="ix-core"><img src="assets/img/logo.png" alt=""></span><span>جارٍ تحميل الدليل…</span></div></main>';
    net(app.querySelector('.auth'));
  }

  function runScripts(files) {
    return files.reduce((p, f) => p.then(() => new Promise((res, rej) => {
      const s = document.createElement('script');
      const url = URL.createObjectURL(new Blob([f.content + `\n//# sourceURL=${f.path}`], { type: 'text/javascript' }));
      s.src = url; s.async = false;
      s.onload = () => { URL.revokeObjectURL(url); res(); };
      s.onerror = () => rej(new Error(f.path));
      document.body.appendChild(s);
    })), Promise.resolve());
  }

  let started = false;
  async function start() {
    if (started) return;
    loadingView();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return loginView();
    const [{ data: prof }, { data: files, error }] = await Promise.all([
      sb.from('profiles').select('id,username,full_name,role,active').eq('id', user.id).maybeSingle(),
      sb.from('site_files').select('path,content').order('ord')
    ]);
    if (error) return loginView('تعذّر تحميل المحتوى. تأكد من الاتصال بالإنترنت ثم حاول مرة أخرى.');
    if (!prof || !prof.active || !files?.length) { await sb.auth.signOut(); return loginView('هذا الحساب غير مفعّل للاطلاع على الموقع. تواصل مع مدير الموقع.'); }
    started = true;
    window.ERU_AUTH = {
      user: prof,
      isAdmin: prof.role === 'admin',
      signOut: async () => { await sb.auth.signOut(); location.hash = ''; location.reload(); },
      admin: async (action, body = {}) => {
        const { data, error } = await sb.functions.invoke('admin-users', { body: { action, ...body } });
        if (error) { let msg = 'تعذّر تنفيذ العملية'; try { msg = (await error.context.json()).error || msg; } catch (_) {} throw new Error(msg); }
        return data;
      }
    };
    document.body.classList.remove('auth-on');
    try { await runScripts(files); }
    catch (e) { console.error(e); app.innerHTML = '<p class="auth-fatal">تعذّر تشغيل الموقع. أعد تحميل الصفحة.</p>'; }
  }

  sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT' && started) location.reload(); });
  sb.auth.getSession().then(({ data }) => data.session ? start() : loginView());
})();
