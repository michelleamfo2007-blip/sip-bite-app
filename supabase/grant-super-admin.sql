-- Run in Supabase SQL editor when /super-admin shows "Super admin only"
-- but you have already signed up on the site.
--
-- 1) Run supabase/get-my-profile.sql first (if not already).
-- 2) Run the VERIFY queries below — expect role = super_admin after step 3.
-- 3) Run the GRANT block (change email if needed).
-- 4) Sign out on the site, sign in again, open /super-admin.

-- ---------- VERIFY ----------
select id, email, created_at
from auth.users
where lower(email) = lower('michelleamfo2007@gmail.com');

select p.id, p.email, p.role, p.created_at
from public.profiles p
join auth.users u on u.id = p.id
where lower(u.email) = lower('michelleamfo2007@gmail.com');

select * from public.first_five_promo where id = 'default';

-- ---------- GRANT super_admin (by auth user id, not profiles.email) ----------
insert into public.profiles (id, name, email, role)
select
  u.id,
  coalesce(u.raw_user_meta_data->>'name', split_part(u.email, '@', 1)),
  u.email,
  'super_admin'
from auth.users u
where lower(u.email) = lower('michelleamfo2007@gmail.com')
on conflict (id) do update
set
  role = 'super_admin',
  email = excluded.email,
  name = coalesce(profiles.name, excluded.name);

-- Re-run the profiles join query above; role should be super_admin.

-- ---------- OPTIONAL: turn on first-five combo promo without the UI ----------
-- update public.first_five_promo
-- set enabled = true, claimed_count = 0, updated_at = now()
-- where id = 'default';