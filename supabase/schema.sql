-- Rasfalz Studio content DB
-- Jalankan di Supabase SQL Editor.
-- RLS: baca publik, tulis hanya lewat service_role (bot Telegram di Railway).
-- Aman dijalankan ulang: tabel & kolom lama tidak dihapus.

create table if not exists articles (
  id text primary key,
  title text not null,
  category text not null default 'STUDIO',
  date text not null default '',
  read_time text not null default '3 MIN READ',
  excerpt text not null default '',
  content text[] not null default '{}',
  cover_image text not null default '',
  video_url text not null default '',
  bento_type text not null default 'square-1x1',
  is_fresh boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists products (
  id text primary key,
  name text not null,
  category text not null default 'Templates',
  price int not null default 0,
  formatted_price text not null default '',
  image text not null default '',
  cover_image text not null default '',
  video_url text not null default '',
  media_type text not null default 'image',
  description text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists projects (
  id text primary key,
  title text not null,
  description text not null default '',
  category text not null default 'Web',
  year text not null default '',
  cover_image text not null default '',
  video_url text not null default '',
  media_type text not null default 'image',
  live_url text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists music (
  id text primary key,
  title text not null,
  artist text not null default '',
  album text not null default '',
  youtube_id text not null default '',
  youtube_url text not null default '',
  cover_url text not null default '',
  duration int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists notifications (
  id text primary key,
  category text not null default 'announcement',
  title text not null,
  message text not null default '',
  app_id text,
  created_at timestamptz not null default now()
);

-- Kolom tambahan untuk database yang tabelnya sudah dibuat versi lama.
alter table articles add column if not exists video_url text not null default '';
alter table articles add column if not exists bento_type text not null default 'square-1x1';
alter table articles add column if not exists is_fresh boolean not null default true;

alter table products add column if not exists cover_image text not null default '';
alter table products add column if not exists video_url text not null default '';
alter table products add column if not exists media_type text not null default 'image';

alter table projects add column if not exists description text not null default '';
alter table projects add column if not exists video_url text not null default '';
alter table projects add column if not exists media_type text not null default 'image';

-- Izin tabel. Tanpa ini muncul "permission denied for table ..."
-- meskipun kunci service_role sudah benar.
grant usage on schema public to anon, authenticated, service_role;
grant select on articles, products, projects, music, notifications to anon, authenticated;
grant all privileges on articles, products, projects, music, notifications to service_role;

alter table articles enable row level security;
alter table products enable row level security;
alter table projects enable row level security;
alter table music enable row level security;
alter table notifications enable row level security;

drop policy if exists "public read" on articles;
create policy "public read" on articles for select using (true);
drop policy if exists "public read" on products;
create policy "public read" on products for select using (true);
drop policy if exists "public read" on projects;
create policy "public read" on projects for select using (true);
drop policy if exists "public read" on music;
create policy "public read" on music for select using (true);
drop policy if exists "public read" on notifications;
create policy "public read" on notifications for select using (true);

-- Tidak ada policy insert/update/delete: menulis hanya dengan service_role key milik bot.
