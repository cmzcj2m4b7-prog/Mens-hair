-- MEN'S HAIR schema
create table public.styles(
  id text primary key, rank int not null, cat text not null, name text not null, en text not null,
  hair text not null, tone text not null, tagline text not null, length text, duration text, care text,
  price_range text, face text, tags text[] not null default '{}', description text[] not null default '{}',
  ask text[] not null default '{}', steps text[] not null default '{}', product_ids text[] not null default '{}',
  image_url text, created_at timestamptz not null default now());
create table public.salons(
  id text primary key, featured boolean not null default false, name text not null, region text not null,
  district text not null, area text, blurb text, intro text, hours text, closed text, parking text,
  style_ids text[] not null default '{}', base_price int not null, designers jsonb not null default '[]',
  prices jsonb not null default '[]', image_url text, created_at timestamptz not null default now());
create table public.products(
  id text primary key, rank int not null, cat text not null check (cat in ('wax','curl','oil','shampoo','scalp')),
  name text not null, brand text, price int not null, volume text, code text, description text,
  specs jsonb not null default '[]', image_url text, created_at timestamptz not null default now());
create table public.articles(
  id text primary key, cat text not null, title text not null, dek text, published_on date not null,
  read_time text, hair text, tone text, style_ids text[] not null default '{}', product_ids text[] not null default '{}',
  body text[] not null default '{}', image_url text, created_at timestamptz not null default now());
create index on public.salons(region, district);
create index on public.products(cat);
create index on public.articles(published_on desc);
alter table public.styles enable row level security;
alter table public.salons enable row level security;
alter table public.products enable row level security;
alter table public.articles enable row level security;
create policy "public read styles" on public.styles for select to anon, authenticated using (true);
create policy "public read salons" on public.salons for select to anon, authenticated using (true);
create policy "public read products" on public.products for select to anon, authenticated using (true);
create policy "public read articles" on public.articles for select to anon, authenticated using (true);
