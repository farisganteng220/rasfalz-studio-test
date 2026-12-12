-- Rasfalz Studio content DB
-- Jalankan di Supabase SQL Editor. RLS: baca publik, tulis service_key (bot).

create table if not exists articles (
  id text primary key,
  title text not null,
  category text not null default 'Umum',
  date text not null default '',
  read_time text not null default '3 min read',
  excerpt text not null default '',
  content text[] not null default '{}',
  cover_image text not null default '',
  author_name text not null default 'Rasfalz',
  author_role text not null default 'Creative Technologist',
  author_avatar text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists products (
  id text primary key,
  name text not null,
  category text not null default 'Templates',
  price int not null default 0,
  formatted_price text not null default '',
  rating float not null default 5.0,
  sales_count int not null default 0,
  image text not null default '',
  description text not null default '',
  features text[] not null default '{}',
  in_stock boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists projects (
  id text primary key,
  title text not null,
  subtitle text not null default '',
  category text not null default 'UI/UX Design',
  year text not null default '',
  client text not null default '',
  role text not null default '',
  tools text[] not null default '{}',
  timeline text not null default '',
  problem text not null default '',
  process text not null default '',
  solution text not null default '',
  results text not null default '',
  cover_image text not null default '',
  gallery_images text[] not null default '{}',
  live_url text not null default '',
  github_url text not null default '',
  created_at timestamptz not null default now()
);

alter table articles enable row level security;
alter table products enable row level security;
alter table projects enable row level security;

drop policy if exists "public read" on articles;
create policy "public read" on articles for select using (true);
drop policy if exists "public read" on products;
create policy "public read" on products for select using (true);
drop policy if exists "public read" on projects;
create policy "public read" on projects for select using (true);
-- tulis hanya via service_role key (dipakai api/telegram.ts), tanpa policy insert publik.
