-- FAIR MUSIC cloud media setup
-- Run this entire script once in Supabase Dashboard > SQL Editor.
-- Creates dedicated tables and public media buckets; uploads/deletes remain owner-only.

create table if not exists public.fair_music_tracks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  artist text not null,
  genre text not null default 'Other',
  audio_path text not null,
  cover_path text,
  created_at timestamptz not null default now()
);

create table if not exists public.fair_music_shorts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  creator text not null,
  caption text not null default '',
  video_path text not null,
  likes_count integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists fair_music_tracks_user_created_idx
  on public.fair_music_tracks(user_id, created_at desc);
create index if not exists fair_music_shorts_created_idx
  on public.fair_music_shorts(created_at desc);

alter table public.fair_music_tracks enable row level security;
alter table public.fair_music_shorts enable row level security;

drop policy if exists "Tracks are visible to everyone" on public.fair_music_tracks;
create policy "Tracks are visible to everyone"
  on public.fair_music_tracks for select using (true);
drop policy if exists "Users insert their own tracks" on public.fair_music_tracks;
create policy "Users insert their own tracks"
  on public.fair_music_tracks for insert to authenticated
  with check (auth.uid() = user_id);
drop policy if exists "Users update their own tracks" on public.fair_music_tracks;
create policy "Users update their own tracks"
  on public.fair_music_tracks for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users delete their own tracks" on public.fair_music_tracks;
create policy "Users delete their own tracks"
  on public.fair_music_tracks for delete to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Shorts are visible to everyone" on public.fair_music_shorts;
create policy "Shorts are visible to everyone"
  on public.fair_music_shorts for select using (true);
drop policy if exists "Users insert their own shorts" on public.fair_music_shorts;
create policy "Users insert their own shorts"
  on public.fair_music_shorts for insert to authenticated
  with check (auth.uid() = user_id);
drop policy if exists "Users update their own shorts" on public.fair_music_shorts;
create policy "Users update their own shorts"
  on public.fair_music_shorts for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users delete their own shorts" on public.fair_music_shorts;
create policy "Users delete their own shorts"
  on public.fair_music_shorts for delete to authenticated
  using (auth.uid() = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('fair-music-audio', 'fair-music-audio', true, 104857600, array['audio/mpeg','audio/mp4','audio/aac','audio/wav','audio/ogg','audio/x-wav','audio/flac']),
  ('fair-music-covers', 'fair-music-covers', true, 10485760, array['image/jpeg','image/png','image/webp']),
  ('fair-music-shorts', 'fair-music-shorts', true, 209715200, array['video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view FAIR MUSIC media" on storage.objects;
create policy "Public can view FAIR MUSIC media"
  on storage.objects for select
  using (bucket_id in ('fair-music-audio','fair-music-covers','fair-music-shorts'));

drop policy if exists "Members upload FAIR MUSIC media to own folder" on storage.objects;
create policy "Members upload FAIR MUSIC media to own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id in ('fair-music-audio','fair-music-covers','fair-music-shorts')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Members update own FAIR MUSIC media" on storage.objects;
create policy "Members update own FAIR MUSIC media"
  on storage.objects for update to authenticated
  using (
    bucket_id in ('fair-music-audio','fair-music-covers','fair-music-shorts')
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id in ('fair-music-audio','fair-music-covers','fair-music-shorts')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Members delete own FAIR MUSIC media" on storage.objects;
create policy "Members delete own FAIR MUSIC media"
  on storage.objects for delete to authenticated
  using (
    bucket_id in ('fair-music-audio','fair-music-covers','fair-music-shorts')
    and (storage.foldername(name))[1] = auth.uid()::text
  );
