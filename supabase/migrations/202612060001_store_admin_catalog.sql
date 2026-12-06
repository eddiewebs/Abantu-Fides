-- ABANTU FIDES Premium Bookstore: administrator-only catalogue and digital uploads
-- Admin identity is the verified Supabase Auth email claim.
-- This migration does not create checkout, payment, or physical delivery features yet.

create or replace function public.is_fides_store_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((auth.jwt() ->> 'email') = 'edwinkezanabwo@gmail.com', false);
$$;

revoke all on function public.is_fides_store_admin() from public;
grant execute on function public.is_fides_store_admin() to authenticated;

create table if not exists public.store_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.store_books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  description text,
  category_id uuid references public.store_categories(id) on delete set null,
  language text,
  publisher text,
  isbn text,
  edition text,
  price_tzs numeric(12,2) not null default 0 check (price_tzs >= 0),
  cover_path text,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'unpublished')),
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.store_book_files (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.store_books(id) on delete cascade,
  format text not null,
  storage_path text not null unique,
  original_file_name text not null,
  mime_type text,
  size_bytes bigint check (size_bytes is null or size_bytes >= 0),
  created_at timestamptz not null default now(),
  unique (book_id, format)
);

create index if not exists store_books_status_idx on public.store_books(status);
create index if not exists store_books_category_idx on public.store_books(category_id);
create index if not exists store_book_files_book_idx on public.store_book_files(book_id);

alter table public.store_categories enable row level security;
alter table public.store_books enable row level security;
alter table public.store_book_files enable row level security;

drop policy if exists "Store categories readable by signed-in users" on public.store_categories;
create policy "Store categories readable by signed-in users"
on public.store_categories for select to authenticated
using (true);

drop policy if exists "Store categories manageable by sole admin" on public.store_categories;
create policy "Store categories manageable by sole admin"
on public.store_categories for all to authenticated
using (public.is_fides_store_admin())
with check (public.is_fides_store_admin());

drop policy if exists "Published store books readable by students" on public.store_books;
create policy "Published store books readable by students"
on public.store_books for select to authenticated
using (status = 'published' or public.is_fides_store_admin());

drop policy if exists "Store books manageable by sole admin" on public.store_books;
create policy "Store books manageable by sole admin"
on public.store_books for all to authenticated
using (public.is_fides_store_admin())
with check (public.is_fides_store_admin());

drop policy if exists "Store book files visible only to sole admin" on public.store_book_files;
create policy "Store book files visible only to sole admin"
on public.store_book_files for select to authenticated
using (public.is_fides_store_admin());

drop policy if exists "Store book files manageable by sole admin" on public.store_book_files;
create policy "Store book files manageable by sole admin"
on public.store_book_files for all to authenticated
using (public.is_fides_store_admin())
with check (public.is_fides_store_admin());

-- Private buckets. Covers may be read by signed-in app users; book files remain admin-only
-- until purchase entitlements and verified checkout are implemented.
insert into storage.buckets (id, name, public, file_size_limit)
values
  ('store-covers', 'store-covers', false, 104857600),
  ('store-digital-books', 'store-digital-books', false, 104857600)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit;

drop policy if exists "Store covers readable by signed-in users" on storage.objects;
create policy "Store covers readable by signed-in users"
on storage.objects for select to authenticated
using (bucket_id = 'store-covers');

drop policy if exists "Store covers manageable by sole admin" on storage.objects;
create policy "Store covers manageable by sole admin"
on storage.objects for all to authenticated
using (bucket_id = 'store-covers' and public.is_fides_store_admin())
with check (bucket_id = 'store-covers' and public.is_fides_store_admin());

drop policy if exists "Store digital files visible only to sole admin" on storage.objects;
create policy "Store digital files visible only to sole admin"
on storage.objects for select to authenticated
using (bucket_id = 'store-digital-books' and public.is_fides_store_admin());

drop policy if exists "Store digital files manageable by sole admin" on storage.objects;
create policy "Store digital files manageable by sole admin"
on storage.objects for all to authenticated
using (bucket_id = 'store-digital-books' and public.is_fides_store_admin())
with check (bucket_id = 'store-digital-books' and public.is_fides_store_admin());

insert into public.store_categories (name, slug)
values
  ('Biblical Studies', 'biblical-studies'),
  ('Christian Theology', 'christian-theology'),
  ('Biblical Greek', 'biblical-greek'),
  ('Biblical Hebrew', 'biblical-hebrew'),
  ('Church History', 'church-history'),
  ('Philosophy', 'philosophy'),
  ('Commentaries', 'commentaries'),
  ('Academic Research', 'academic-research')
on conflict (slug) do nothing;
