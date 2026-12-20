-- Run once in Supabase SQL editor (after orders.sql).
-- Make yourself the only super admin, then promote kitchen staff to admin from /super-admin.

-- Kitchen + owner helpers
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

-- Only super admins may change someone else's role (including promoting to admin).
drop policy if exists "update own profile" on public.profiles;

create policy "users update own profile keep role"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (
  id = auth.uid()
  and role = (select p.role from public.profiles p where p.id = auth.uid())
);

create policy "super admin updates any profile"
on public.profiles for update
to authenticated
using (public.is_super_admin())
with check (public.is_super_admin());

-- Example: replace with your sign-in email
-- update public.profiles set role = 'super_admin' where email = 'you@example.com';