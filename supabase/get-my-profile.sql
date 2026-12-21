-- Run once in Supabase SQL editor (after orders.sql).
-- Lets the signed-in user read their own role reliably (bypasses RLS edge cases).

create or replace function public.get_my_profile()
returns table (id uuid, name text, email text, role text)
language sql
stable
security definer
set search_path = public
as $$
  select p.id, p.name, p.email, coalesce(nullif(btrim(p.role), ''), 'customer')
  from public.profiles p
  where p.id = auth.uid();
$$;

grant execute on function public.get_my_profile() to authenticated;