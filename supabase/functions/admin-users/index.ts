// إدارة مستخدمي الموقع — للمديرين فقط (والإنشاء الأول بمفتاح النشر)
import { createClient } from 'npm:@supabase/supabase-js@2';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const DOMAIN = 'users.eru-site.example';
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-deploy-token',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const out = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' } });
const fail = (status: number, msg: string) => out(status, { ok: false, error: msg });
const USER_RE = /^[a-z0-9._-]{3,32}$/;
const ROLES = ['admin', 'viewer'];
const pwOk = (p: unknown) => typeof p === 'string' && p.length >= 10 && p.length <= 128;
const sha256 = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))).map(b => b.toString(16).padStart(2, '0')).join('');

const svc = createClient(URL_, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } });

async function createUser(b: any) {
  const username = String(b.username || '').trim().toLowerCase();
  if (!USER_RE.test(username)) return fail(400, 'اسم المستخدم من 3 إلى 32 حرفًا: حروف إنجليزية صغيرة وأرقام و . _ -');
  if (!pwOk(b.password)) return fail(400, 'كلمة المرور 10 أحرف على الأقل');
  const role = ROLES.includes(b.role) ? b.role : 'viewer';
  const full_name = String(b.full_name || '').trim().slice(0, 120);
  const { data: ex } = await svc.from('profiles').select('id').eq('username', username).maybeSingle();
  if (ex) return fail(409, 'اسم المستخدم مستخدم بالفعل');
  const { data, error } = await svc.auth.admin.createUser({ email: `${username}@${DOMAIN}`, password: b.password, email_confirm: true, user_metadata: { username } });
  if (error || !data.user) return fail(400, 'تعذّر إنشاء المستخدم: ' + (error?.message || ''));
  const { error: e2 } = await svc.from('profiles').insert({ id: data.user.id, username, full_name, role });
  if (e2) { await svc.auth.admin.deleteUser(data.user.id); return fail(400, 'تعذّر حفظ بيانات المستخدم'); }
  return out(200, { ok: true, user: { id: data.user.id, username, full_name, role, active: true } });
}

async function adminsLeft(exceptId: string) {
  const { count } = await svc.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'admin').eq('active', true).neq('id', exceptId);
  return count || 0;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return fail(405, 'POST فقط');
  let b: any;
  try { b = await req.json(); } catch { return fail(400, 'طلب غير صالح'); }
  const action = String(b?.action || '');

  // الإنشاء الأول: مسموح بس لو مفيش ولا مستخدم، وبمفتاح النشر
  if (action === 'bootstrap') {
    const tok = req.headers.get('x-deploy-token') || '';
    const { data: t } = tok ? await svc.from('deploy_tokens').select('hash').eq('hash', await sha256(tok)).maybeSingle() : { data: null };
    if (!t) return fail(401, 'مفتاح النشر غير صحيح');
    const { count } = await svc.from('profiles').select('id', { count: 'exact', head: true });
    if (count) return fail(409, 'يوجد مستخدمون بالفعل؛ أضف المستخدمين من لوحة الموقع');
    return createUser({ ...b, role: 'admin' });
  }

  // باقي العمليات: لازم مدير مسجّل دخوله
  const auth = req.headers.get('Authorization') || '';
  const asUser = createClient(URL_, ANON, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: u } = await asUser.auth.getUser();
  if (!u?.user) return fail(401, 'سجّل الدخول أولًا');
  const { data: me } = await svc.from('profiles').select('id,role,active').eq('id', u.user.id).maybeSingle();
  if (!me || !me.active || me.role !== 'admin') return fail(403, 'هذه العملية للمديرين فقط');

  if (action === 'list') {
    const { data, error } = await svc.from('profiles').select('id,username,full_name,role,active,created_at,last_login').order('created_at');
    if (error) return fail(500, 'تعذّر قراءة المستخدمين');
    return out(200, { ok: true, users: data, me: me.id });
  }
  if (action === 'create') return createUser(b);

  const id = String(b.id || '');
  const { data: target } = await svc.from('profiles').select('id,username,role,active').eq('id', id).maybeSingle();
  if (!target) return fail(404, 'المستخدم غير موجود');
  const self = target.id === me.id;

  if (action === 'update') {
    const patch: Record<string, unknown> = {};
    if (typeof b.full_name === 'string') patch.full_name = b.full_name.trim().slice(0, 120);
    if (b.role !== undefined) { if (!ROLES.includes(b.role)) return fail(400, 'دور غير صالح'); patch.role = b.role; }
    if (b.active !== undefined) patch.active = !!b.active;
    const losesAdmin = target.role === 'admin' && target.active && (patch.role === 'viewer' || patch.active === false);
    if (self && losesAdmin) return fail(400, 'لا يمكنك إزالة صلاحية المدير أو تعطيل حسابك أنت');
    if (losesAdmin && !(await adminsLeft(target.id))) return fail(400, 'لازم يفضل مدير واحد نشط على الأقل');
    const { error } = await svc.from('profiles').update(patch).eq('id', id);
    if (error) return fail(500, 'تعذّر الحفظ');
    if (patch.active !== undefined) await svc.auth.admin.updateUserById(id, { ban_duration: patch.active ? 'none' : '876000h' });
    return out(200, { ok: true });
  }
  if (action === 'reset') {
    if (!pwOk(b.password)) return fail(400, 'كلمة المرور 10 أحرف على الأقل');
    const { error } = await svc.auth.admin.updateUserById(id, { password: b.password });
    if (error) return fail(500, 'تعذّر تغيير كلمة المرور');
    return out(200, { ok: true });
  }
  if (action === 'delete') {
    if (self) return fail(400, 'لا يمكنك حذف حسابك أنت');
    if (target.role === 'admin' && target.active && !(await adminsLeft(target.id))) return fail(400, 'لازم يفضل مدير واحد نشط على الأقل');
    const { error } = await svc.auth.admin.deleteUser(id);
    if (error) return fail(500, 'تعذّر الحذف');
    return out(200, { ok: true });
  }
  return fail(400, 'عملية غير معروفة');
});
