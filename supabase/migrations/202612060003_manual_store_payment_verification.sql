-- ABANTU FIDES manual mobile-money payment claims and admin verification
-- Students submit the order reference and transaction ID from their payment SMS.
-- A claim is NOT proof of payment. Only the authenticated sole admin may approve.
-- Approval calls confirm_store_payment atomically and grants book entitlements.

create table if not exists public.store_payment_submissions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.store_orders(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete restrict,
  transaction_id text not null,
  sender_network text not null
    check (sender_network in ('mpesa', 'mixx_by_yas', 'airtel_money', 'halopesa')),
  status text not null default 'submitted'
    check (status in ('submitted', 'approved', 'rejected')),
  submitted_at timestamptz not null default now(),
  reviewed_by uuid references auth.users(id) on delete restrict,
  reviewed_at timestamptz,
  admin_note text,
  constraint store_payment_submission_review_fields
    check (
      (status = 'submitted' and reviewed_by is null and reviewed_at is null)
      or
      (status in ('approved', 'rejected') and reviewed_by is not null and reviewed_at is not null)
    ),
  constraint store_payment_submission_transaction_length
    check (length(transaction_id) between 5 and 100)
);

create unique index if not exists store_payment_submissions_transaction_uidx
  on public.store_payment_submissions (upper(transaction_id));

create index if not exists store_payment_submissions_order_idx
  on public.store_payment_submissions(order_id, submitted_at desc);

create index if not exists store_payment_submissions_status_idx
  on public.store_payment_submissions(status, submitted_at desc);

alter table public.store_payment_submissions enable row level security;

drop policy if exists "Students read own payment submissions" on public.store_payment_submissions;
create policy "Students read own payment submissions"
on public.store_payment_submissions for select to authenticated
using (user_id = (select auth.uid()) or public.is_fides_store_admin());

grant select on public.store_payment_submissions to authenticated;
revoke insert, update, delete on public.store_payment_submissions
  from anon, authenticated;
grant select, insert, update, delete on public.store_payment_submissions
  to service_role;

-- Called only by the submit-store-payment Edge Function after validating the
-- student's Supabase access token. p_user_id must come from auth.getUser().
create or replace function public.submit_store_payment_claim(
  p_user_id uuid,
  p_order_reference text,
  p_transaction_id text,
  p_sender_network text
)
returns table(submission_id uuid, order_reference text, status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.store_orders%rowtype;
  v_submission_id uuid;
  v_transaction_id text;
  v_network text;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'not_authorized';
  end if;

  v_transaction_id := upper(regexp_replace(coalesce(trim(p_transaction_id), ''), '[[:space:]]+', '', 'g'));
  v_network := lower(coalesce(trim(p_sender_network), ''));

  if p_user_id is null
     or p_order_reference is null
     or length(trim(p_order_reference)) < 5
     or length(trim(p_order_reference)) > 80
     or length(v_transaction_id) < 5
     or length(v_transaction_id) > 100
     or v_transaction_id !~ '^[A-Z0-9-]+$'
     or v_network not in ('mpesa', 'mixx_by_yas', 'airtel_money', 'halopesa') then
    raise exception 'invalid_payment_submission';
  end if;

  select * into v_order
  from public.store_orders o
  where o.order_reference = trim(p_order_reference)
    and o.user_id = p_user_id
  for update;

  if not found then
    raise exception 'order_not_found';
  end if;

  if v_order.status <> 'pending_payment' or v_order.expires_at <= now() then
    raise exception 'order_not_payable';
  end if;

  insert into public.store_payment_submissions(
    order_id, user_id, transaction_id, sender_network
  )
  values (v_order.id, p_user_id, v_transaction_id, v_network)
  returning id into v_submission_id;

  return query
    select v_submission_id, v_order.order_reference, 'submitted'::text;
exception
  when unique_violation then
    raise exception 'transaction_id_already_submitted';
end;
$$;

-- Called only by the review-store-payment Edge Function. That function must
-- authenticate the caller with Supabase Auth and verify the sole admin email
-- before invoking this service-role-only RPC.
create or replace function public.review_store_payment_submission(
  p_submission_id uuid,
  p_admin_user_id uuid,
  p_decision text,
  p_admin_note text default null
)
returns table(submission_id uuid, order_reference text, status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_submission public.store_payment_submissions%rowtype;
  v_order public.store_orders%rowtype;
  v_decision text;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'not_authorized';
  end if;

  v_decision := lower(coalesce(trim(p_decision), ''));

  if p_submission_id is null
     or p_admin_user_id is null
     or v_decision not in ('approve', 'reject')
     or length(coalesce(p_admin_note, '')) > 500 then
    raise exception 'invalid_review_request';
  end if;

  select * into v_submission
  from public.store_payment_submissions s
  where s.id = p_submission_id
  for update;

  if not found then
    raise exception 'payment_submission_not_found';
  end if;

  if v_submission.status <> 'submitted' then
    raise exception 'payment_submission_already_reviewed';
  end if;

  select * into v_order
  from public.store_orders o
  where o.id = v_submission.order_id
  for update;

  if not found or v_order.status <> 'pending_payment' then
    raise exception 'order_not_payable';
  end if;

  if v_decision = 'approve' then
    perform public.confirm_store_payment(
      v_order.order_reference,
      'halopesa_manual',
      v_submission.transaction_id,
      null,
      v_order.total_tzs,
      'TZS'
    );

    update public.store_payment_submissions
      set status = 'approved',
          reviewed_by = p_admin_user_id,
          reviewed_at = now(),
          admin_note = nullif(trim(coalesce(p_admin_note, '')), '')
      where id = p_submission_id;
  else
    update public.store_payment_submissions
      set status = 'rejected',
          reviewed_by = p_admin_user_id,
          reviewed_at = now(),
          admin_note = nullif(trim(coalesce(p_admin_note, '')), '')
      where id = p_submission_id;
  end if;

  return query
    select p_submission_id, v_order.order_reference,
      case when v_decision = 'approve' then 'approved' else 'rejected' end;
end;
$$;

revoke all on function public.submit_store_payment_claim(uuid, text, text, text)
  from public, anon, authenticated;
revoke all on function public.review_store_payment_submission(uuid, uuid, text, text)
  from public, anon, authenticated;

grant execute on function public.submit_store_payment_claim(uuid, text, text, text)
  to service_role;
grant execute on function public.review_store_payment_submission(uuid, uuid, text, text)
  to service_role;
