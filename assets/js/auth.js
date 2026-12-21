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

  function loginView(msg = '', kind = 'er') {
    document.body.classList.add('auth-on');
    document.title = 'تسجيل الدخول · الجامعة المصرية الروسية';
    app.innerHTML = `<main id="main" class="auth"><form class="card auth-box" data-auth novalidate>
  <img src="assets/img/logo.png" alt="شعار الجامعة المصرية الروسية" width="72" height="72">
  <h1>الدليل الرقمي والتقرير السنوي</h1>
  <p class="auth-sub">الجامعة المصرية الروسية · 2025/2026<br>الاطلاع على محتوى الموقع متاح للمستخدمين المسجلين فقط.</p>
  <div class="auth-msg ${kind}" role="alert" ${msg ? '' : 'hidden'}>${esc(msg)}</div>
  <label class="auth-l" for="au">اسم المستخدم</label>
  <span class="field">${ic('user')}<input id="au" name="u" autocomplete="username" autocapitalize="none" spellcheck="false" dir="ltr" required></span>
  <label class="auth-l" for="ap">كلمة المرور</label>
  <span class="field">${ic('lock')}<input id="ap" name="p" type="password" autocomplete="current-password" dir="ltr" required><button type="button" class="auth-eye" data-eye aria-label="إظهار كلمة المرور">${ic('eye')}</button></span>
  <button class="btn btn-primary auth-go" type="submit">تسجيل الدخول</button>
  <p class="auth-help">لإنشاء حساب أو استعادة كلمة المرور تواصل مع مدير الموقع.</p>
</form></main>`;
    const f = app.querySelector('[data-auth]');
    f.u.focus();
    f.querySelector('[data-eye]').onclick = () => { const p = f.p; p.type = p.type === 'password' ? 'text' : 'password'; };
    f.onsubmit = async e => {
      e.preventDefault();
      const u = f.u.value.trim().toLowerCase(), p = f.p.value;
      const box = f.querySelector('.auth-msg'), go = f.querySelector('.auth-go');
      const show = (t, k = 'er') => { box.textContent = t; box.className = 'auth-msg ' + k; box.hidden = false; };
      if (!u || !p) return show('اكتب اسم المستخدم وكلمة المرور.');
      go.disabled = true; go.textContent = 'جارٍ التحقق…';
      const { error } = await sb.auth.signInWithPassword({ email: `${u}@${DOMAIN}`, password: p });
      if (error) {
        go.disabled = false; go.textContent = 'تسجيل الدخول';
        const m = /invalid/i.test(error.message) ? 'اسم المستخدم أو كلمة المرور غير صحيحة.'
          : /banned/i.test(error.message) ? 'هذا الحساب معطّل. تواصل مع مدير الموقع.'
          : /rate|too many/i.test(error.message) ? 'محاولات كثيرة. انتظر قليلًا ثم حاول مرة أخرى.'
          : 'تعذّر تسجيل الدخول. تأكد من الاتصال بالإنترنت.';
        return show(m);
      }
      sb.rpc('touch_login').then(() => {}, () => {});
      start();
    };
  }

  function loadingView() {
    app.innerHTML = '<main id="main" class="auth"><div class="auth-load" role="status"><img src="assets/img/logo.png" alt="" width="64" height="64"><span>جارٍ تحميل الدليل…</span></div></main>';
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
