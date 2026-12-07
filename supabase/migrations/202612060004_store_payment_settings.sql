-- ABANTU FIDES — administrator-managed HaloPesa checkout settings
-- Students may read the active receiving instructions; only the designated
-- store administrator may create or change them. No secret credentials belong here.

create table if not exists public.store_payment_settings (
  id text primary key default 'active' check (id = 'active'),
  receiving_number text not null,
  instructions text not null default 'Send the exact order amount to the HaloPesa number shown. After payment, enter the transaction ID from your mobile-money confirmation message.',
  is_active boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  constraint store_payment_settings_number_length check (length(trim(receiving_number)) between 5 and 30),
  constraint store_payment_settings_instructions_length check (length(instructions) between 10 and 1000)
);

alter table public.store_payment_settings enable row level security;

drop policy if exists "Students read active store payment settings" on public.store_payment_settings;
create policy "Students read active store payment settings"
on public.store_payment_settings for select to authenticated
using (is_active = true or public.is_fides_store_admin());

drop policy if exists "Store admin inserts payment settings" on public.store_payment_settings;
create policy "Store admin inserts payment settings"
on public.store_payment_settings for insert to authenticated
with check (public.is_fides_store_admin());

drop policy if exists "Store admin updates payment settings" on public.store_payment_settings;
create policy "Store admin updates payment settings"
on public.store_payment_settings for update to authenticated
using (public.is_fides_store_admin())
with check (public.is_fides_store_admin());

revoke all on public.store_payment_settings from anon;
grant select on public.store_payment_settings to authenticated;
grant insert, update on public.store_payment_settings to authenticated;
grant all on public.store_payment_settings to service_role;
