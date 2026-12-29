#!/usr/bin/env node
/**
 * رفع ملفات الموقع المحمية (البيانات وسكربتات الواجهة) إلى Supabase.
 * الملفات دي مش بتتنشر على GitHub Pages؛ الموقع بيحمّلها بعد تسجيل الدخول بس.
 *
 * التشغيل:  npm run sync
 * محتاج ملف .env (مش بيترفع على git) فيه:
 *   SUPABASE_URL=https://<ref>.supabase.co
 *   ERU_DEPLOY_TOKEN=<مفتاح النشر>
 * أول مرة بس — إنشاء حساب المدير الأول (كلمة المرور بتتكتب في التيرمنال ومش بتتحفظ):
 *   npm run first-admin
 */
'use strict';
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const ROOT = path.join(__dirname, '..');
const PROTECTED = require('./protected.json');

// على GitHub Actions القيم بتيجي من متغيرات البيئة، وعلى الجهاز من ملف .env
const envFile = path.join(ROOT, '.env');
const env = Object.fromEntries((fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : '').split('\n')
  .map(l => l.trim()).filter(l => l && !l.startsWith('#') && l.includes('='))
  .map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
for (const k of ['SUPABASE_URL', 'ERU_DEPLOY_TOKEN']) if (!env[k] && process.env[k]) env[k] = process.env[k].trim();
if (!env.SUPABASE_URL || !env.ERU_DEPLOY_TOKEN) { console.error('ناقص SUPABASE_URL أو ERU_DEPLOY_TOKEN: في ملف .env على الجهاز، أو في GitHub Secrets'); process.exit(1); }
const call = (fn, body) => fetch(`${env.SUPABASE_URL}/functions/v1/${fn}`, {
  method: 'POST', headers: { 'Content-Type': 'application/json', 'x-deploy-token': env.ERU_DEPLOY_TOKEN }, body: JSON.stringify(body)
}).then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok || !j.ok) throw new Error(j.error || r.status); return j; });

async function sync() {
  const files = PROTECTED.map((p, i) => ({ path: p, ord: i, content: fs.readFileSync(path.join(ROOT, p), 'utf8') }));
  const r = await call('sync-files', { files, prune: true });
  r.files.forEach(f => console.log(`✓ ${f.path}  ${(f.bytes / 1024).toFixed(1)} KB  ${f.sha}`));
  if (r.removed) console.log(`حُذف ${r.removed} ملف قديم`);
}

function ask(q, hidden) {
  return new Promise(res => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) rl._writeToOutput = s => { if (s.includes(q)) rl.output.write(s); };
    rl.question(q, a => { rl.close(); if (hidden) process.stdout.write('\n'); res(a.trim()); });
  });
}
async function firstAdmin() {
  const username = (await ask('اسم المستخدم (إنجليزي صغير): ')).toLowerCase();
  const full_name = await ask('الاسم الكامل: ');
  const password = await ask('كلمة المرور (10 أحرف على الأقل): ', true);
  if (password !== await ask('أعد كتابة كلمة المرور: ', true)) { console.error('كلمتا المرور غير متطابقتين'); process.exit(1); }
  await call('admin-users', { action: 'bootstrap', username, full_name, password });
  console.log(`✓ تم إنشاء المدير "${username}". سجّل الدخول به في الموقع، وأضف باقي المستخدمين من صفحة «المستخدمون».`);
}

(process.argv[2] === 'first-admin' ? firstAdmin() : sync()).catch(e => { console.error('✗', e.message); process.exit(1); });
