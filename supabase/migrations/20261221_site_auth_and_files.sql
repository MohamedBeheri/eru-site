-- حسابات مستخدمي الموقع (مرتبطة بـ auth.users) — بتتعمل بس من دالة admin-users
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9._-]{3,32}$'),
  full_name text not null default '',
  role text not null default 'viewer' check (role in ('admin','viewer')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  last_login timestamptz
);
alter table public.profiles enable row level security;

create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.active)
$$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.active and p.role = 'admin')
$$;
revoke execute on function public.is_member(), public.is_admin() from public, anon;
grant execute on function public.is_member(), public.is_admin() to authenticated;

create policy "own or admin read" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());

-- ملفات الموقع المحمية (البيانات وسكربتات الواجهة)
create table public.site_files (
  path text primary key,
  ord int not null,
  content text not null,
  sha text not null,
  updated_at timestamptz not null default now()
);
alter table public.site_files enable row level security;
create policy "members read files" on public.site_files for select to authenticated
  using (public.is_member());

-- مفاتيح النشر (بنخزن الـ hash بس)
create table public.deploy_tokens (
  hash text primary key,
  label text not null,
  created_at timestamptz not null default now()
);
alter table public.deploy_tokens enable row level security;

-- تسجيل آخر دخول
create or replace function public.touch_login() returns void
language sql security definer set search_path = '' as $$
  update public.profiles set last_login = now() where id = auth.uid()
$$;
revoke execute on function public.touch_login() from public, anon;
grant execute on function public.touch_login() to authenticated;

revoke all on public.site_files, public.profiles, public.deploy_tokens from anon;
revoke insert, update, delete on public.site_files, public.profiles, public.deploy_tokens from authenticated;
revoke all on public.deploy_tokens from authenticated;
