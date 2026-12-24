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

  /* ---------------------------------------------------------------------
   * الافتتاحية: الشعار بيترسم 3D في النص، وبعدين بينزلق لمكانه في صفحة الدخول وصور الجامعة بتظهر مع الأرقام والتعليق الصوتي.
   * آخر لقطة بنفس تصميم صفحة الدخول علشان التسليم يبقى من غير قطعة. وبعدها:
   *   مستخدم مسجّل دخوله وحسابه نشط ← التقرير على طول · غير كده ← صفحة الدخول
   * مرة واحدة في الجلسة، وفيها تخطٍّ وكتم للصوت. بتبدأ لوحدها؛ ولو المتصفح مانع الصوت قبل أول ضغطة، بيشتغل من نفس اللحظة مع أول لمسة أو ضغطة.
   * الأرقام دي ظاهرة قبل الدخول ومنطوقة في assets/audio/intro.mp3؛ npm run check بيتأكد إنها مطابقة للبيانات.
   * ------------------------------------------------------------------- */
  const NUMS = [[8, 'كليات', 5.05], [13226, 'طالب مقيّد', 6.6], [326, 'بحثًا منشورًا في 2026', 9.1], [69, 'اتفاقية تعاون', 12.1]], END = 15.2;
  const TITLE = 2.4, MOVE = 4.5, SHOTS = [[MOVE, 1], [6.45, 3], [8.95, 2], [11.9, 0]];   // [الثانية، رقم الصورة في PHOTOS]
  const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (_) { return null; } };
  const SPK = { on: 'M11 5 6 9H3v6h3l5 4z M15.5 8.5a5 5 0 0 1 0 7 M18.5 5.5a9 9 0 0 1 0 13', off: 'M11 5 6 9H3v6h3l5 4z M16 9.5l5 5 M21 9.5l-5 5' };
  let playing = false;
  // رأس مشترك بين الافتتاحية وصفحة الدخول (نفس المكان بالظبط)
  const header = tag => `<section class="auth-hero" aria-label="الجامعة المصرية الروسية">
   <span class="auth-logo"><img src="assets/img/logo.png" alt="شعار الجامعة المصرية الروسية"></span>
   <div><p class="auth-ey">العام الجامعي 2025/2026</p>
   <${tag} class="auth-h">الجامعة المصرية الروسية</${tag}>
   <p class="auth-s">الدليل الرقمي والتقرير السنوي</p></div>
  </section>`;
  async function opening(signedIn, replay) {
    if (playing) return; playing = true;
    const el = document.createElement('div');
    el.className = 'op auth'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'افتتاحية الجامعة المصرية الروسية');
    el.innerHTML = `<div class="hero-sl">${PHOTOS.map(p => `<img src="assets/img/hero/${p[0]}.jpg" alt="">`).join('')}</div>
  <div class="hero-ct" aria-hidden="true"><span class="cap"></span></div>
  <div class="auth-stage"><div class="auth-col">
   ${header('p')}
   <ul class="op-n">${NUMS.map(n => `<li><b>${n[0].toLocaleString('en-US')}</b><span>${n[1]}</span></li>`).join('')}</ul>
  </div></div>
  <div class="op-t" aria-hidden="true"><p class="op-h">الجامعة المصرية الروسية</p><p class="auth-s">الدليل الرقمي والتقرير السنوي</p></div>
  <div class="op-logo" aria-hidden="true"><span class="auth-logo"><img src="assets/img/logo.png" alt=""></span><canvas></canvas></div>
  <div class="op-c"><button type="button" data-snd></button><button type="button" data-skip>${replay ? 'إغلاق' : signedIn ? 'فتح التقرير' : 'تخطي المقدمة'}</button></div>`;
    document.body.append(el); document.documentElement.classList.add('op-on');
    const q = x => el.querySelector(x), lis = [...el.querySelectorAll('li')], snd = q('[data-snd]'), skip = q('[data-skip]');
    let muted = store('eru-sound') === 'off', ctx, buf, src, gain, d3, t = 0, last = 0, run = false, finish;
    const done = new Promise(r => { finish = r; });
    const blocked = () => !muted && ctx && ctx.state !== 'running';
    // الشعار: كبير في النص، وبعد MOVE فوق مكان الشعار الصغير بالظبط (وش القرص = 81% من مساحة الرسم)
    const logo = q('.op-logo'), spot = q('.auth-hero .auth-logo'), imgs = [...el.querySelectorAll('.hero-sl img')], cap = q('.cap');
    let moved = false, shot = -1;
    const place = () => { const W = el.clientWidth, H = el.clientHeight, L = logo.offsetWidth, r = spot.getBoundingClientRect(), y = H * .42;
      const [x, cy, k] = moved ? [r.left + r.width / 2, r.top + r.height / 2, r.width / (.81 * L)] : [W / 2, y, 1];
      logo.style.transform = `translate(${(x - L / 2).toFixed(1)}px,${(cy - L / 2).toFixed(1)}px) scale(${k.toFixed(4)})`; q('.op-t').style.top = (y + L / 2) + 'px'; };
    place(); addEventListener('resize', place);
    const label = () => { const b = blocked(), off = muted || b; snd.innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${SPK[off ? 'off' : 'on']}"/></svg>${b ? '<span>اضغط لتشغيل الصوت</span>' : ''}`; snd.setAttribute('aria-label', off ? 'تشغيل الصوت' : 'كتم الصوت'); };
    const quiet = () => { if (src) { try { src.stop(); } catch (_) {} src = null; } };
    const sound = () => { quiet(); if (muted || !run || !buf || !ctx || t >= buf.duration) return;
      const go = () => { if (muted || !run || src) return; src = ctx.createBufferSource(); src.buffer = buf; src.connect(gain); src.start(0, t); };
      ctx.state === 'running' ? go() : ctx.resume().then(go, () => {}); };
    const frame = now => {
      if (!run) return;
      t += Math.min(.25, Math.max(0, (now - last) / 1000)); last = now;
      if (src && ctx.state !== 'running') quiet();
      if (d3 && t < MOVE + 2) d3.seek(t);
      el.classList.toggle('s1', t > TITLE);
      if (!moved && t > MOVE) { moved = true; el.classList.add('s2'); place(); }
      if (t > MOVE + 1.25) el.classList.add('s3');
      let i = -1; SHOTS.forEach((x, k) => { if (t > x[0]) i = k; });
      if (i !== shot) { shot = i; imgs.forEach((im, k) => im.classList.toggle('on', k === SHOTS[i][1])); cap.textContent = PHOTOS[SHOTS[i][1]][1]; }
      NUMS.forEach((n, i) => { const k = Math.min(1, Math.max(0, (t - n[2]) / 1.1)), b = lis[i].firstChild; lis[i].classList.toggle('on', k > 0); lis[i].classList.toggle('now', k > 0 && !(NUMS[i + 1] && t > NUMS[i + 1][2])); if (k > 0) b.textContent = Math.round(n[0] * (1 - (1 - k) ** 3)).toLocaleString('en-US'); });
      t >= END ? finish() : requestAnimationFrame(frame);
    };
    const play = () => { if (run) return; el.classList.add('run'); el.classList.toggle('flat', !d3); run = true; last = performance.now(); sound(); requestAnimationFrame(frame); el.focus({ preventScroll: true }); };
    const vis = () => { if (!run) return; if (document.hidden) quiet(); else { last = performance.now(); sound(); } };
    const key = e => { if (e.key === 'Escape') finish(); if (e.key === 'Tab') { const f = [...el.querySelectorAll('button')].filter(b => b.offsetParent), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } };
    label(); skip.onclick = finish; document.addEventListener('keydown', key); document.addEventListener('visibilitychange', vis);
    // أول لمسة أو ضغطة في أي مكان بتفك منع الصوت
    let freed = 0;
    const free = () => { if (blocked()) { freed = Date.now(); ctx.resume().catch(() => {}); } };
    ['pointerdown', 'pointerup', 'keydown'].forEach(n => el.addEventListener(n, free, true));
    snd.onclick = () => { if (Date.now() - freed < 800) return; muted = !muted; store('eru-sound', muted ? 'off' : 'on'); label(); sound(); };
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); gain = ctx.createGain(); gain.connect(ctx.destination); ctx.onstatechange = () => { label(); if (run && !src) sound(); }; } catch (_) {}
    el.focus({ preventScroll: true });

    // المجسّم والصوت بيتحمّلوا مع بعض؛ لو واحد فشل أو اتأخر بنكمّل من غيره (الشعار الثابت موجود)
    const lib = window.ERU_INTRO3D ? Promise.resolve() : new Promise((ok, no) => { const x = document.createElement('script'); x.src = 'assets/js/intro3d.js'; x.onload = ok; x.onerror = no; document.head.append(x); });
    let dead = false;
    const p3 = lib.then(() => window.ERU_INTRO3D(q('canvas'), 'assets/img/logo-text.png')).then(k => { if (dead || run) return k.dispose(); d3 = k; k.seek(0); }).catch(() => {});
    const pa = ctx ? fetch('assets/audio/intro.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).then(b => { buf = b; if (run) sound(); }).catch(() => {}) : null;
    const wait = (p, ms) => Promise.race([p, done, new Promise(r => setTimeout(r, ms))]);
    const ready = wait(Promise.all([p3, pa]), 7000);
    let over = false; done.then(() => { over = true; });
    await ready; if (!over) { label(); play(); }
    await done;
    run = false; dead = true; playing = false; removeEventListener('resize', place);
    document.removeEventListener('keydown', key); document.removeEventListener('visibilitychange', vis); document.documentElement.classList.remove('op-on');
    if (src && ctx) { const g = gain.gain, n = ctx.currentTime; g.setValueAtTime(1, n); g.linearRampToValueAtTime(0, n + .5); }
    // بيرجّع دالة الخروج: اللي بعدها (الدخول أو التقرير) بيترسم تحتها الأول، وبعدين تختفي بـ fade
    return () => { el.classList.add('out'); setTimeout(() => { quiet(); if (ctx) ctx.close().catch(() => {}); if (d3) d3.dispose(); el.remove(); }, 950); };
  }
  window.ERU_OPENING = async () => { const leave = await opening(true, true); if (leave) leave(); };        // رابط «مشاهدة الافتتاح» في آخر الصفحة

  function loginView(msg = '', kind = 'er') {
    document.body.classList.add('auth-on');
    document.title = 'تسجيل الدخول · الجامعة المصرية الروسية';
    app.innerHTML = `<main id="main" class="auth ready">
 ${photos()}
 <div class="auth-stage"><div class="auth-col">
  ${header('h1')}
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
    const root = app.querySelector('.auth'), f = app.querySelector('[data-auth]');

    slides(root);
    f.u.focus({ preventScroll: true });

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
      setTimeout(() => start(), 450);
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

  // بيرجّع null لو مفيش جلسة صالحة
  async function fetchAll() {
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return null;
    const [{ data: prof }, { data: files, error }] = await Promise.all([
      sb.from('profiles').select('id,username,full_name,role,active').eq('id', user.id).maybeSingle(),
      sb.from('site_files').select('path,content').order('ord')
    ]);
    return { prof, files, error };
  }
  let started = false;
  async function start(pre) {
    if (started) return;
    loadingView();
    const got = await (pre || fetchAll());
    if (!got) return loginView();
    const { prof, files, error } = got;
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
  (async () => {
    const { data } = await sb.auth.getSession(), has = !!data.session;
    let seen = false; try { seen = sessionStorage.getItem('eru-intro') === '1'; sessionStorage.setItem('eru-intro', '1'); } catch (_) {}
    let pre;
    if (!seen && !reduced()) {
      document.body.classList.add('auth-on');
      if (has) pre = fetchAll().catch(() => ({ error: true }));     // المحتوى بيتحمّل والافتتاحية شغالة
      const leave = await opening(has);
      if (!has) { loginView(); return leave(); }
      // التقرير بيترسم تحت آخر لقطة؛ لو الشبكة بطيئة بنكشف شاشة التحميل بعد ثانية ونص
      await Promise.race([start(pre).catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
      return leave();
    }
    has ? start(pre) : loginView();
  })();
})();
