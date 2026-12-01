create table if not exists public.ktf_progress_events (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null check (event_type in ('exam_attempt','settings','custom_upsert','custom_delete','custom_review','pack_upsert','pack_delete')),
  payload jsonb not null,
  client_time timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists ktf_progress_events_user_time_idx
  on public.ktf_progress_events (user_id, client_time desc);

alter table public.ktf_progress_events enable row level security;

revoke all on public.ktf_progress_events from anon, authenticated;
grant select, insert on public.ktf_progress_events to authenticated;

drop policy if exists "ktf_events_read_own" on public.ktf_progress_events;
create policy "ktf_events_read_own"
  on public.ktf_progress_events for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "ktf_events_insert_own" on public.ktf_progress_events;
create policy "ktf_events_insert_own"
  on public.ktf_progress_events for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- Manga Reader cloud library. OCR, explanations, regions and chapter ordering
-- live in Postgres; compressed private page images live in Supabase Storage.
create table if not exists public.ktf_manga_pages (
  user_id uuid not null references auth.users(id) on delete cascade,
  hash text not null check (length(hash) between 32 and 128),
  name text not null,
  status text not null default 'pending',
  items jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array'),
  storage_path text not null,
  ocr_version text not null,
  explain_version text not null,
  client_updated_at bigint not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, hash)
);

create table if not exists public.ktf_manga_chapters (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  manga_title text not null,
  chapter_title text not null,
  pages jsonb not null default '[]'::jsonb check (jsonb_typeof(pages) = 'array'),
  position jsonb,
  client_updated_at bigint not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.ktf_manga_pages enable row level security;
alter table public.ktf_manga_chapters enable row level security;
revoke all on public.ktf_manga_pages, public.ktf_manga_chapters from anon, authenticated;
grant select, insert, update, delete on public.ktf_manga_pages, public.ktf_manga_chapters to authenticated;

drop policy if exists "ktf_manga_pages_own" on public.ktf_manga_pages;
create policy "ktf_manga_pages_own" on public.ktf_manga_pages for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "ktf_manga_chapters_own" on public.ktf_manga_chapters;
create policy "ktf_manga_chapters_own" on public.ktf_manga_chapters for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ktf-manga-pages','ktf-manga-pages',false,6291456,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "ktf_manga_images_read_own" on storage.objects;
create policy "ktf_manga_images_read_own" on storage.objects for select to authenticated
  using (bucket_id='ktf-manga-pages' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "ktf_manga_images_insert_own" on storage.objects;
create policy "ktf_manga_images_insert_own" on storage.objects for insert to authenticated
  with check (bucket_id='ktf-manga-pages' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "ktf_manga_images_update_own" on storage.objects;
create policy "ktf_manga_images_update_own" on storage.objects for update to authenticated
  using (bucket_id='ktf-manga-pages' and (storage.foldername(name))[1]=(select auth.uid())::text)
  with check (bucket_id='ktf-manga-pages' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "ktf_manga_images_delete_own" on storage.objects;
create policy "ktf_manga_images_delete_own" on storage.objects for delete to authenticated
  using (bucket_id='ktf-manga-pages' and (storage.foldername(name))[1]=(select auth.uid())::text);
