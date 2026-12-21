-- Run once in Supabase SQL editor (after orders.sql + super-admin.sql).
-- First five site orders that include a GH₵50 combo get one combo free (p1, p3, p4).
-- Turn on/off and reset the counter from /super-admin.

create table if not exists public.first_five_promo (
  id text primary key default 'default' check (id = 'default'),
  enabled boolean not null default false,
  claimed_count integer not null default 0 check (claimed_count >= 0),
  max_slots integer not null default 5 check (max_slots > 0),
  updated_at timestamptz not null default now()
);

insert into public.first_five_promo (id) values ('default') on conflict (id) do nothing;

alter table public.first_five_promo enable row level security;

create or replace function public.first_five_promo_status()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  row public.first_five_promo%rowtype;
begin
  select * into row from public.first_five_promo where id = 'default';
  if not found then
    return jsonb_build_object('enabled', false, 'claimed', 0, 'remaining', 0, 'max', 5);
  end if;
  return jsonb_build_object(
    'enabled', row.enabled,
    'claimed', row.claimed_count,
    'remaining', greatest(0, row.max_slots - row.claimed_count),
    'max', row.max_slots
  );
end;
$$;

grant execute on function public.first_five_promo_status() to anon, authenticated;

create or replace function public.set_first_five_promo(p_enabled boolean, p_reset boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_super_admin() then
    raise exception 'super_admin_required';
  end if;

  update public.first_five_promo
  set
    enabled = p_enabled,
    claimed_count = case when p_reset then 0 else claimed_count end,
    updated_at = now()
  where id = 'default';

  return public.first_five_promo_status();
end;
$$;

grant execute on function public.set_first_five_promo(boolean, boolean) to authenticated;

create or replace function public.place_site_order(
  p_id uuid,
  p_customer_name text,
  p_phone text,
  p_order_type text,
  p_address text,
  p_items jsonb,
  p_subtotal integer,
  p_delivery_fee integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  promo public.first_five_promo%rowtype;
  v_discount integer := 0;
  v_applied boolean := false;
  v_items jsonb := p_items;
  v_total integer;
  v_remaining integer;
  i integer;
  elem jsonb;
  mid text;
  eligible text[] := array['p1', 'p3', 'p4'];
  price_cedis integer;
begin
  if p_order_type not in ('delivery', 'pickup') then
    raise exception 'invalid_order_type';
  end if;

  select * into promo from public.first_five_promo where id = 'default' for update;

  if promo.enabled and promo.claimed_count < promo.max_slots then
    for i in 0 .. jsonb_array_length(p_items) - 1 loop
      elem := p_items -> i;
      mid := elem ->> 'menu_id';
      price_cedis := coalesce((elem ->> 'price')::integer, 0);

      if mid = any(eligible) or (mid is null and price_cedis = 50) then
        v_discount := 50;
        v_applied := true;
        v_items := jsonb_set(v_items, array[i::text, 'promo_free_units'], '1'::jsonb, true);
        exit;
      end if;
    end loop;
  end if;

  v_total := p_subtotal - v_discount + coalesce(p_delivery_fee, 0);

  if v_applied then
    update public.first_five_promo
    set claimed_count = claimed_count + 1, updated_at = now()
    where id = 'default';
    select * into promo from public.first_five_promo where id = 'default';
  end if;

  insert into public.orders (
    id,
    customer_name,
    phone,
    order_type,
    address,
    items,
    subtotal,
    delivery_fee,
    total,
    status
  )
  values (
    p_id,
    p_customer_name,
    p_phone,
    p_order_type,
    p_address,
    v_items,
    p_subtotal,
    coalesce(p_delivery_fee, 0),
    v_total,
    'new'
  );

  v_remaining := case
    when promo.enabled then greatest(0, promo.max_slots - promo.claimed_count)
    else 0
  end;

  return jsonb_build_object(
    'id', p_id,
    'promo_applied', v_applied,
    'discount', v_discount,
    'total', v_total,
    'remaining', v_remaining
  );
end;
$$;

grant execute on function public.place_site_order(uuid, text, text, text, text, jsonb, integer, integer) to anon, authenticated;