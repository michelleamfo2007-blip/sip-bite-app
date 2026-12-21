-- Run once in Supabase SQL editor if super admin dashboard shows only 1 account.
-- Cause: is_admin() used to mean role = 'admin' only, so super_admin could not read all profiles.

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'super_admin'
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'super_admin')
  );
$$;

drop policy if exists "read own or admin profiles" on public.profiles;
create policy "read own or admin profiles"
on public.profiles for select
to authenticated
using (id = auth.uid() or public.is_admin() or public.is_super_admin());

-- Reliable list for /super-admin (bypasses RLS safely for super_admin only).
create or replace function public.list_team_profiles()
returns table (id uuid, name text, email text, role text, created_at timestamptz)
language sql
security definer
set search_path = public
as $$
  select p.id, p.name, p.email, p.role, p.created_at
  from public.profiles p
  where public.is_super_admin()
  order by p.created_at desc nulls last;
$$;

grant execute on function public.list_team_profiles() to authenticated;