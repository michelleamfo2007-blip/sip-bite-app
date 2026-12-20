-- Run in Supabase SQL editor if orders already exist without delete policy.
grant delete on public.orders to authenticated;

drop policy if exists "admins can delete orders" on public.orders;
create policy "admins can delete orders"
on public.orders for delete
to authenticated
using (public.is_admin());