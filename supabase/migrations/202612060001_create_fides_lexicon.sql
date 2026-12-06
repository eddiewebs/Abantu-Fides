-- ABANTU FIDES — Verified Biblical Lexicon
-- Migration: 202612060001_create_fides_lexicon.sql
-- Purpose: Create a source-traceable lexicon structure for Greek, Hebrew and Aramaic.
-- This migration creates EMPTY tables only. It does not import copyrighted lexicon data.

create table if not exists public.fides_lexicon_sources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text,
  editor text,
  edition text,
  publisher text,
  publication_year integer check (publication_year is null or publication_year between 1 and 3000),
  isbn_or_identifier text,
  citation_text text,
  source_type text not null default 'academic_reference'
    check (source_type in ('lexicon', 'grammar', 'dictionary', 'corpus', 'academic_reference', 'other')),
  rights_status text not null default 'unknown'
    check (rights_status in ('public_domain', 'licensed', 'permission_granted', 'open_access', 'restricted', 'unknown')),
  rights_notes text,
  source_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.fides_lexicon_entries (
  id uuid primary key default gen_random_uuid(),
  language_code text not null
    check (language_code in ('grc', 'hbo', 'arc')),
  lemma text not null,
  normalized_lemma text not null,
  transliteration text,
  pronunciation text,
  part_of_speech text,
  grammatical_notes text,
  entry_status text not null default 'draft'
    check (entry_status in ('draft', 'reviewed', 'verified', 'deprecated')),
  primary_source_id uuid references public.fides_lexicon_sources(id) on delete set null,
  editorial_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint fides_lexicon_entries_language_lemma_unique
    unique (language_code, normalized_lemma, part_of_speech)
);

create table if not exists public.fides_lexicon_senses (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.fides_lexicon_entries(id) on delete cascade,
  sense_number integer not null default 1 check (sense_number > 0),
  gloss text not null,
  definition text,
  contextual_note text,
  source_id uuid references public.fides_lexicon_sources(id) on delete set null,
  verification_status text not null default 'unreviewed'
    check (verification_status in ('unreviewed', 'reviewed', 'verified', 'disputed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint fides_lexicon_senses_entry_number_unique unique (entry_id, sense_number)
);

create table if not exists public.fides_lexicon_forms (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.fides_lexicon_entries(id) on delete cascade,
  form text not null,
  normalized_form text not null,
  transliteration text,
  morphology text,
  grammatical_notes text,
  source_id uuid references public.fides_lexicon_sources(id) on delete set null,
  verification_status text not null default 'unreviewed'
    check (verification_status in ('unreviewed', 'reviewed', 'verified', 'disputed')),
  created_at timestamptz not null default now(),
  constraint fides_lexicon_forms_entry_form_unique unique (entry_id, normalized_form, morphology)
);

create table if not exists public.fides_lexicon_references (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.fides_lexicon_entries(id) on delete cascade,
  sense_id uuid references public.fides_lexicon_senses(id) on delete set null,
  book_code text not null,
  chapter integer not null check (chapter > 0),
  verse_start integer not null check (verse_start > 0),
  verse_end integer check (verse_end is null or verse_end >= verse_start),
  reference_label text not null,
  reference_kind text not null default 'attestation'
    check (reference_kind in ('attestation', 'illustration', 'discussion')),
  source_id uuid references public.fides_lexicon_sources(id) on delete set null,
  verification_status text not null default 'unreviewed'
    check (verification_status in ('unreviewed', 'reviewed', 'verified', 'disputed')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists fides_lexicon_entries_language_idx
  on public.fides_lexicon_entries(language_code);
create index if not exists fides_lexicon_entries_normalized_lemma_idx
  on public.fides_lexicon_entries(normalized_lemma);
create index if not exists fides_lexicon_forms_normalized_form_idx
  on public.fides_lexicon_forms(normalized_form);
create index if not exists fides_lexicon_forms_entry_idx
  on public.fides_lexicon_forms(entry_id);
create index if not exists fides_lexicon_senses_entry_idx
  on public.fides_lexicon_senses(entry_id);
create index if not exists fides_lexicon_references_entry_idx
  on public.fides_lexicon_references(entry_id);
create index if not exists fides_lexicon_references_book_chapter_idx
  on public.fides_lexicon_references(book_code, chapter);

-- The app may read lexicon content after sign-in.
-- Client-side inserts, updates and deletes are deliberately not permitted.
alter table public.fides_lexicon_sources enable row level security;
alter table public.fides_lexicon_entries enable row level security;
alter table public.fides_lexicon_senses enable row level security;
alter table public.fides_lexicon_forms enable row level security;
alter table public.fides_lexicon_references enable row level security;

drop policy if exists "Authenticated users can read FIDES lexicon sources"
  on public.fides_lexicon_sources;
create policy "Authenticated users can read FIDES lexicon sources"
  on public.fides_lexicon_sources for select to authenticated using (true);

drop policy if exists "Authenticated users can read FIDES lexicon entries"
  on public.fides_lexicon_entries;
create policy "Authenticated users can read FIDES lexicon entries"
  on public.fides_lexicon_entries for select to authenticated using (true);

drop policy if exists "Authenticated users can read FIDES lexicon senses"
  on public.fides_lexicon_senses;
create policy "Authenticated users can read FIDES lexicon senses"
  on public.fides_lexicon_senses for select to authenticated using (true);

drop policy if exists "Authenticated users can read FIDES lexicon forms"
  on public.fides_lexicon_forms;
create policy "Authenticated users can read FIDES lexicon forms"
  on public.fides_lexicon_forms for select to authenticated using (true);

drop policy if exists "Authenticated users can read FIDES lexicon references"
  on public.fides_lexicon_references;
create policy "Authenticated users can read FIDES lexicon references"
  on public.fides_lexicon_references for select to authenticated using (true);

comment on table public.fides_lexicon_sources is
  'Bibliographic metadata and rights information for FIDES academic sources.';
comment on table public.fides_lexicon_entries is
  'Dictionary lemmas for Koine Greek (grc), Biblical Hebrew (hbo), and Biblical Aramaic (arc).';
comment on table public.fides_lexicon_senses is
  'Distinct lexical senses attached to a lemma, with source and verification status.';
comment on table public.fides_lexicon_forms is
  'Attested or reviewed inflected word forms linked to dictionary lemmas.';
comment on table public.fides_lexicon_references is
  'Scripture references associated with lexical entries or individual senses.';
