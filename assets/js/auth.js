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

  // صور خلفية الدخول (مباني ولقطة عامة من فوق، من غير وشوش): [الملف، التعليق]
  const PHOTOS = [['campus', 'حرم الجامعة بمدينة بدر'], ['pharmacy', 'كلية الصيدلة'], ['dentistry', 'كلية طب الفم والأسنان'], ['graduation', 'حفل التخرج 2026']];
  const photos = () => `<div class="hero-sl">${PHOTOS.map((p, i) => `<img ${i ? 'data-src' : 'src'}="assets/img/hero/${p[0]}.jpg" alt="" class="${i ? '' : 'on'}">`).join('')}</div>
 <div class="hero-ct"><span class="cap">${PHOTOS[0][1]}</span><button type="button" class="pp" aria-label="إيقاف تبديل الصور"></button></div>`;
  // تبديل الصور بـ fade كل 5 ثواني (نفس شكل الهيرو في الرئيسية)
  function slides(root) {
    const imgs = [...root.querySelectorAll('.hero-sl img')], cap = root.querySelector('.hero-ct .cap'), pp = root.querySelector('.pp');
    let cur = 0, paused = reduced();
    const next = async () => {
      const i = (cur + 1) % imgs.length, im = imgs[i];
      if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; }
      try { await im.decode(); } catch (_) { cur = i; return; }          // صورة ما اتحملتش: نعدّيها
      if (paused || !root.isConnected) return;
      cur = i; imgs.forEach((x, k) => x.classList.toggle('on', k === i)); cap.textContent = PHOTOS[i][1];
    };
    const paint = () => { pp.classList.toggle('off', paused); pp.setAttribute('aria-label', paused ? 'تشغيل تبديل الصور' : 'إيقاف تبديل الصور'); };
    pp.onclick = () => { paused = !paused; paint(); };
    const t = setInterval(() => { if (!root.isConnected) return clearInterval(t); if (!paused && !document.hidden) next(); }, 5000);
    paint();
  }

  function loginView(msg = '', kind = 'er') {
    document.body.classList.add('auth-on');
    document.title = 'تسجيل الدخول · الجامعة المصرية الروسية';
    let seen = false; try { seen = sessionStorage.getItem('eru-intro') === '1'; } catch (_) {}
    const play = !seen && !msg && !reduced();
    try { sessionStorage.setItem('eru-intro', '1'); } catch (_) {}   // الافتتاح مرة واحدة في الجلسة
    app.innerHTML = `<main id="main" class="auth ${play ? 'intro' : 'ready'}">
 ${photos()}
 <div class="auth-stage"><div class="auth-col">
  <section class="auth-hero" aria-label="الجامعة المصرية الروسية">
   <span class="auth-logo"><img src="assets/img/logo.png" alt="شعار الجامعة المصرية الروسية"></span>
   <div><p class="auth-ey">العام الجامعي 2025/2026</p>
   <h1>الجامعة المصرية الروسية</h1>
   <p class="auth-s">الدليل الرقمي والتقرير السنوي</p></div>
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
 </div></div>
</main>`;
    const root = app.querySelector('.auth'), stage = root.querySelector('.auth-stage'), f = app.querySelector('[data-auth]');

    // الافتتاح: الشعار والاسم في النص، وبعدين fade لصفحة الدخول (أي ضغطة بتعدّيه)
    let readyDone = !play, timer;
    const ready = () => {
      if (readyDone) return; readyDone = true; clearTimeout(timer);
      document.removeEventListener('keydown', ready); root.removeEventListener('pointerdown', ready);
      stage.classList.add('out');
      setTimeout(() => { root.classList.replace('intro', 'ready'); stage.classList.remove('out'); slides(root); f.u.focus({ preventScroll: true }); }, 450);
    };
    if (play) { timer = setTimeout(ready, 2200); document.addEventListener('keydown', ready); root.addEventListener('pointerdown', ready); }
    else { slides(root); f.u.focus({ preventScroll: true }); }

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
    app.innerHTML = '<main id="main" class="auth ready"><div class="auth-load" role="status"><span class="auth-logo"><img src="assets/img/logo.png" alt=""></span><span>جارٍ تحميل الدليل…</span></div></main>';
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
