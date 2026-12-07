-- ABANTU FIDES secure mobile-money checkout foundation
-- IMPORTANT:
-- 1. This migration does not activate a payment provider or make live payments.
-- 2. Only trusted Supabase Edge Functions using the service role may create orders
--    or confirm payments. Never expose the service-role key in Expo or the app.
-- 3. An Edge Function MUST derive p_user_id from the validated user's JWT;
--    it must never accept an arbitrary user_id supplied by the client.
-- 4. confirm_store_payment may be called only after authenticating the provider
--    callback or independently querying the provider for a successful transaction.

create extension if not exists pgcrypto;

create table if not exists public.store_orders (
  id uuid primary key default gen_random_uuid(),
  order_reference text not null unique,
  user_id uuid not null references auth.users(id) on delete restrict,
  status text not null default 'pending_payment'
    check (status in ('pending_payment','paid','payment_failed','expired','cancelled','partially_refunded','refunded')),
  currency text not null default 'TZS' check (currency = 'TZS'),
  subtotal_tzs numeric(12,2) not null check (subtotal_tzs >= 0),
  total_tzs numeric(12,2) not null check (total_tzs >= 0),
  idempotency_key text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '30 minutes'),
  paid_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, idempotency_key)
);

create table if not exists public.store_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.store_orders(id) on delete restrict,
  book_id uuid not null references public.store_books(id) on delete restrict,
  book_file_id uuid not null references public.store_book_files(id) on delete restrict,
  title_snapshot text not null,
  author_snapshot text not null,
  format_snapshot text not null,
  price_tzs numeric(12,2) not null check (price_tzs > 0),
  created_at timestamptz not null default now(),
  unique (order_id, book_id)
);

create table if not exists public.store_payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.store_orders(id) on delete restrict,
  provider text not null,
  provider_reference text,
  provider_transaction_id text,
  status text not null default 'initiated'
    check (status in ('initiated','pending','succeeded','failed','cancelled','refunded')),
  amount_tzs numeric(12,2) not null check (amount_tzs > 0),
  currency text not null default 'TZS' check (currency = 'TZS'),
  created_at timestamptz not null default now(),
  verified_at timestamptz,
  constraint store_payments_success_requires_verification
    check (status <> 'succeeded' or (provider_transaction_id is not null and verified_at is not null)),
  unique (provider, provider_transaction_id)
);

create unique index if not exists store_payments_provider_reference_uidx
  on public.store_payments(provider, provider_reference)
  where provider_reference is not null;

create table if not exists public.store_entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  order_id uuid not null references public.store_orders(id) on delete restrict,
  order_item_id uuid not null unique references public.store_order_items(id) on delete restrict,
  book_id uuid not null references public.store_books(id) on delete restrict,
  book_file_id uuid not null references public.store_book_files(id) on delete restrict,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz
);

create index if not exists store_orders_user_created_idx
  on public.store_orders(user_id, created_at desc);
create index if not exists store_order_items_order_idx
  on public.store_order_items(order_id);
create index if not exists store_payments_order_idx
  on public.store_payments(order_id, created_at desc);
create index if not exists store_entitlements_user_idx
  on public.store_entitlements(user_id, granted_at desc);

alter table public.store_orders enable row level security;
alter table public.store_order_items enable row level security;
alter table public.store_payments enable row level security;
alter table public.store_entitlements enable row level security;

drop policy if exists "Students read their own store orders" on public.store_orders;
create policy "Students read their own store orders"
on public.store_orders for select to authenticated
using (user_id = (select auth.uid()) or public.is_fides_store_admin());

drop policy if exists "Students read their own order items" on public.store_order_items;
create policy "Students read their own order items"
on public.store_order_items for select to authenticated
using (
  exists (
    select 1 from public.store_orders o
    where o.id = store_order_items.order_id
      and (o.user_id = (select auth.uid()) or public.is_fides_store_admin())
  )
);

drop policy if exists "Students read their own payment records" on public.store_payments;
create policy "Students read their own payment records"
on public.store_payments for select to authenticated
using (
  exists (
    select 1 from public.store_orders o
    where o.id = store_payments.order_id
      and (o.user_id = (select auth.uid()) or public.is_fides_store_admin())
  )
);

drop policy if exists "Students read their own book entitlements" on public.store_entitlements;
create policy "Students read their own book entitlements"
on public.store_entitlements for select to authenticated
using (user_id = (select auth.uid()) or public.is_fides_store_admin());

-- Clients may read only their own order/payment/entitlement records.
-- All writes are performed by trusted server-side functions.
grant select on public.store_orders, public.store_order_items,
  public.store_payments, public.store_entitlements to authenticated;
revoke insert, update, delete on public.store_orders,
  public.store_order_items, public.store_payments, public.store_entitlements
  from anon, authenticated;
grant select, insert, update, delete on public.store_orders,
  public.store_order_items, public.store_payments, public.store_entitlements
  to service_role;

-- Edge Function only. It must validate the caller's access token and derive
-- p_user_id from that token before invoking this function.
create or replace function public.create_store_order(
  p_user_id uuid,
  p_items jsonb,
  p_idempotency_key text
)
returns table(order_id uuid, order_reference text, total_tzs numeric)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id uuid;
  v_order_reference text;
  v_total numeric(12,2) := 0;
  v_item jsonb;
  v_book_id uuid;
  v_file_id uuid;
  v_title text;
  v_author text;
  v_format text;
  v_price numeric(12,2);
  v_status text;
  v_count integer := 0;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'not_authorized';
  end if;

  if p_user_id is null or p_items is null
     or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) < 1
     or jsonb_array_length(p_items) > 20 then
    raise exception 'invalid_order_items';
  end if;

  if p_idempotency_key is null
     or length(p_idempotency_key) < 16
     or length(p_idempotency_key) > 128 then
    raise exception 'invalid_idempotency_key';
  end if;

  -- The unique constraint plus ON CONFLICT makes concurrent retries safe.
  v_order_reference := 'AF-' || upper(replace(gen_random_uuid()::text, '-', ''));

  insert into public.store_orders(
    order_reference, user_id, subtotal_tzs, total_tzs, idempotency_key
  )
  values (v_order_reference, p_user_id, 0, 0, p_idempotency_key)
  on conflict (user_id, idempotency_key) do nothing
  returning id, store_orders.order_reference, store_orders.total_tzs
  into v_order_id, v_order_reference, v_total;

  if v_order_id is null then
    select o.id, o.order_reference, o.total_tzs
      into v_order_id, v_order_reference, v_total
    from public.store_orders o
    where o.user_id = p_user_id
      and o.idempotency_key = p_idempotency_key;

    if v_order_id is null then
      raise exception 'order_retry_conflict';
    end if;

    return query select v_order_id, v_order_reference, v_total;
    return;
  end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    if jsonb_typeof(v_item) <> 'object'
       or nullif(v_item ->> 'book_id', '') is null
       or nullif(v_item ->> 'file_id', '') is null then
      raise exception 'invalid_order_item';
    end if;

    v_book_id := (v_item ->> 'book_id')::uuid;
    v_file_id := (v_item ->> 'file_id')::uuid;

    -- Lock the catalogue rows while the price and publication state are snapshotted.
    select b.title, b.author, f.format, b.price_tzs, b.status
      into v_title, v_author, v_format, v_price, v_status
    from public.store_books b
    join public.store_book_files f on f.book_id = b.id
    where b.id = v_book_id
      and f.id = v_file_id
    for share of b, f;

    if not found or v_status <> 'published' or v_price is null
       or v_price <= 0 or v_price <> trunc(v_price) then
      raise exception 'book_or_file_unavailable_or_invalid_price';
    end if;

    insert into public.store_order_items(
      order_id, book_id, book_file_id, title_snapshot,
      author_snapshot, format_snapshot, price_tzs
    )
    values (
      v_order_id, v_book_id, v_file_id, v_title,
      v_author, v_format, v_price
    );

    v_total := v_total + v_price;
    v_count := v_count + 1;
  end loop;

  if v_count = 0 or v_total <= 0 or v_total <> trunc(v_total) then
    raise exception 'empty_or_invalid_order';
  end if;

  update public.store_orders
    set subtotal_tzs = v_total,
        total_tzs = v_total,
        updated_at = now()
    where id = v_order_id;

  return query select v_order_id, v_order_reference, v_total;
end;
$$;

-- Edge Function only. Call after authenticating the provider callback or
-- independently verifying the transaction with the provider's server API.
-- A student-entered transaction ID or screenshot is NOT sufficient proof.
create or replace function public.confirm_store_payment(
  p_order_reference text,
  p_provider text,
  p_provider_transaction_id text,
  p_provider_reference text,
  p_amount_tzs numeric,
  p_currency text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.store_orders%rowtype;
  v_existing public.store_payments%rowtype;
  v_provider text;
  v_transaction_id text;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'not_authorized';
  end if;

  v_provider := lower(nullif(trim(p_provider), ''));
  v_transaction_id := nullif(trim(p_provider_transaction_id), '');

  if v_provider is null or length(v_provider) > 40
     or v_transaction_id is null or length(v_transaction_id) > 160
     or p_order_reference is null or length(p_order_reference) > 80
     or p_amount_tzs is null or p_amount_tzs <= 0
     or p_amount_tzs <> trunc(p_amount_tzs)
     or p_currency is null or p_currency <> 'TZS' then
    raise exception 'invalid_payment_confirmation';
  end if;

  -- Serialize callbacks carrying the same provider transaction ID, even
  -- when malicious or duplicated callbacks target different order references.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(v_provider || ':' || v_transaction_id, 0)
  );

  select * into v_existing
  from public.store_payments p
  where p.provider = v_provider
    and p.provider_transaction_id = v_transaction_id;

  select * into v_order
  from public.store_orders o
  where o.order_reference = p_order_reference
  for update;

  if not found then
    raise exception 'order_not_found';
  end if;

  if v_existing.id is not null then
    if v_existing.order_id = v_order.id
       and v_existing.status = 'succeeded'
       and v_order.status = 'paid' then
      return v_order.id;
    end if;
    raise exception 'provider_transaction_already_used';
  end if;

  if v_order.status <> 'pending_payment' or v_order.expires_at <= now() then
    raise exception 'order_not_payable';
  end if;

  if v_order.currency <> p_currency or v_order.total_tzs <> p_amount_tzs then
    raise exception 'payment_amount_or_currency_mismatch';
  end if;

  insert into public.store_payments(
    order_id, provider, provider_reference, provider_transaction_id,
    status, amount_tzs, currency, verified_at
  )
  values (
    v_order.id, v_provider, nullif(trim(p_provider_reference), ''),
    v_transaction_id, 'succeeded', p_amount_tzs, p_currency, now()
  );

  update public.store_orders
    set status = 'paid', paid_at = now(), updated_at = now()
    where id = v_order.id;

  insert into public.store_entitlements(
    user_id, order_id, order_item_id, book_id, book_file_id
  )
  select v_order.user_id, oi.order_id, oi.id, oi.book_id, oi.book_file_id
  from public.store_order_items oi
  where oi.order_id = v_order.id
  on conflict (order_item_id) do nothing;

  return v_order.id;
end;
$$;

revoke all on function public.create_store_order(uuid, jsonb, text)
  from public, anon, authenticated;
revoke all on function public.confirm_store_payment(text, text, text, text, numeric, text)
  from public, anon, authenticated;
grant execute on function public.create_store_order(uuid, jsonb, text)
  to service_role;
grant execute on function public.confirm_store_payment(text, text, text, text, numeric, text)
  to service_role;

-- Digital files stay private. Access is granted only to the sole admin or
-- a student with a live entitlement for the exact stored file path.
drop policy if exists "Store digital files visible only to sole admin" on storage.objects;
drop policy if exists "Store digital files available to entitled students or admin" on storage.objects;
create policy "Store digital files available to entitled students or admin"
on storage.objects for select to authenticated
using (
  bucket_id = 'store-digital-books'
  and (
    public.is_fides_store_admin()
    or exists (
      select 1
      from public.store_entitlements e
      join public.store_book_files f on f.id = e.book_file_id
      where e.user_id = (select auth.uid())
        and e.revoked_at is null
        and f.storage_path = storage.objects.name
    )
  )
);
