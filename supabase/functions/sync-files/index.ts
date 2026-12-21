// رفع ملفات الموقع المحمية إلى جدول site_files — بمفتاح النشر فقط (x-deploy-token)
import { createClient } from 'npm:@supabase/supabase-js@2';

const svc = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
const out = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
const sha256 = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))).map(b => b.toString(16).padStart(2, '0')).join('');
const PATH_RE = /^(data|assets\/js)\/[a-z0-9_-]+\.js$/;

Deno.serve(async (req) => {
  if (req.method !== 'POST') return out(405, { ok: false, error: 'POST only' });
  const tok = req.headers.get('x-deploy-token') || '';
  if (!tok) return out(401, { ok: false, error: 'missing token' });
  const { data: t } = await svc.from('deploy_tokens').select('hash').eq('hash', await sha256(tok)).maybeSingle();
  if (!t) return out(401, { ok: false, error: 'bad token' });
  let b: any;
  try { b = await req.json(); } catch { return out(400, { ok: false, error: 'bad json' }); }
  const files = Array.isArray(b?.files) ? b.files : [];
  if (!files.length || files.length > 50) return out(400, { ok: false, error: 'files: 1..50' });
  const rows = [];
  for (const f of files) {
    if (!PATH_RE.test(f?.path || '') || typeof f.content !== 'string' || !Number.isInteger(f.ord)) return out(400, { ok: false, error: 'bad file: ' + f?.path });
    rows.push({ path: f.path, ord: f.ord, content: f.content, sha: await sha256(f.content), updated_at: new Date().toISOString() });
  }
  const { error } = await svc.from('site_files').upsert(rows);
  if (error) return out(500, { ok: false, error: error.message });
  let removed = 0;
  if (b.prune) {
    const keep = rows.map(r => r.path);
    const { data: all } = await svc.from('site_files').select('path');
    const gone = (all || []).map(r => r.path).filter(p => !keep.includes(p));
    if (gone.length) { await svc.from('site_files').delete().in('path', gone); removed = gone.length; }
  }
  return out(200, { ok: true, files: rows.map(r => ({ path: r.path, sha: r.sha.slice(0, 12), bytes: r.content.length })), removed });
});
