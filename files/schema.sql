-- ════════════════════════════════════════════════════
--  PrintForge — Complete Database Schema + Seed Data
--  Run this ONCE in: Supabase Dashboard → SQL Editor
-- ════════════════════════════════════════════════════

create extension if not exists "uuid-ossp";

-- ── DROP (safe re-run) ───────────────────────────────
drop table if exists public.order_items cascade;
drop table if exists public.orders      cascade;
drop table if exists public.contacts    cascade;
drop table if exists public.products    cascade;
drop table if exists public.users       cascade;

-- ── USERS ────────────────────────────────────────────
create table public.users (
  id         uuid          primary key references auth.users(id) on delete cascade,
  name       text          not null,
  email      text          not null unique,
  is_admin   boolean       not null default false,
  created_at timestamptz   not null default now()
);

-- ── PRODUCTS ─────────────────────────────────────────
create table public.products (
  id          serial        primary key,
  name        text          not null,
  category    text          not null,
  price       numeric(10,2) not null check (price > 0),
  old_price   numeric(10,2),
  emoji       text          not null default '🖨️',
  badge       text,
  description text,
  in_stock    boolean       not null default true,
  created_at  timestamptz   not null default now()
);

-- ── ORDERS ───────────────────────────────────────────
create table public.orders (
  id         uuid        primary key default uuid_generate_v4(),
  user_id    uuid        not null references public.users(id) on delete cascade,
  address    text        not null,
  status     text        not null default 'pending'
             check (status in ('pending','confirmed','printing','shipped','delivered','cancelled')),
  created_at timestamptz not null default now()
);

-- ── ORDER ITEMS ──────────────────────────────────────
create table public.order_items (
  id         serial  primary key,
  order_id   uuid    not null references public.orders(id) on delete cascade,
  product_id integer not null references public.products(id),
  quantity   integer not null check (quantity > 0)
);

-- ── CONTACTS ─────────────────────────────────────────
create table public.contacts (
  id         serial  primary key,
  name       text    not null,
  email      text    not null,
  message    text    not null,
  created_at timestamptz not null default now()
);

-- ── INDEXES ──────────────────────────────────────────
create index idx_orders_user    on public.orders(user_id);
create index idx_orders_status  on public.orders(status);
create index idx_items_order    on public.order_items(order_id);
create index idx_products_cat   on public.products(category);

-- ── ROW LEVEL SECURITY ───────────────────────────────
alter table public.users       enable row level security;
alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;
alter table public.contacts    enable row level security;

-- Products: anyone can read
create policy "products_public_read" on public.products
  for select using (true);

-- Users: can only read own profile
create policy "users_self_read" on public.users
  for select using (auth.uid() = id);

-- Orders: users see only their own
create policy "orders_self_read" on public.orders
  for select using (auth.uid() = user_id);

-- Order items: users see only their own
create policy "order_items_self_read" on public.order_items
  for select using (
    order_id in (select id from public.orders where user_id = auth.uid())
  );

-- ── SEED: 14 Products ────────────────────────────────
insert into public.products (name, category, price, old_price, emoji, badge, description, in_stock) values
('Dragon Figurine — Articulated',   'Figurines',   49.99, null,   '🐉', 'NEW',  'Fully articulated dragon with 27 moveable joints. Printed at 0.1 mm layers for incredible detail. No supports needed.', true),
('Miniature Chess Set',              'Gaming',      64.99, null,   '♟️', 'NEW',  'Travel-sized chess set with magnetic base pieces. Board folds flat; all pieces store inside. Two-tone PETG.', true),
('D&D Dungeon Tile Set (48 pcs)',    'Gaming',      74.99, 94.99,  '🏰', 'SALE', 'Modular interlocking dungeon tiles: corridors, rooms, doors, stairs. Grey resin finish for tabletop play.', true),
('Ergonomic Desk Organizer',         'Home Decor',  24.99, 34.99,  '🗂️', 'SALE', 'Modular desk organizer with compartments for pens, cables, and sticky notes. Printed in matte PLA.', true),
('Geometric Plant Pot',              'Home Decor',  18.99, null,   '🪴', null,   'Low-poly geometric planter with drainage hole and matching saucer. UV-resistant ASA filament for outdoor use.', true),
('Honeycomb Wall Panel',             'Home Decor',  29.99, null,   '🍯', null,   'Snap-together hexagonal panels. Create any size mosaic. Lightweight paintable PLA, easy wall mounting.', true),
('Lithophane Night Lamp',            'Home Decor',  34.99, null,   '🔆', 'NEW',  'Custom portrait lamp. Upload your photo and we print a warm-glow translucent PLA shade with USB base included.', true),
('Parametric Phone Stand',           'Mechanical',  14.99, 19.99,  '📱', 'SALE', 'Adjustable stand fitting devices from 4" to 7". Angle-locked at 45°, 60°, and 75°. Available in 8 colors.', true),
('RC Car Body Shell — Sport',        'Mechanical',  39.99, null,   '🏎️', null,   'Lightweight 1/10-scale sport body shell compatible with most Traxxas and Arrma chassis. Pre-drilled mounting points.', true),
('Cable Management Clips (20-pack)', 'Mechanical',   9.99, 14.99,  '🔌', 'SALE', 'Adhesive-backed cable clips in three slot sizes. Durable PETG with self-adhesive backing. Keeps desks tidy.', true),
('Cosplay Armor Pauldron Kit',       'Figurines',   89.99, 109.99, '🛡️', 'SALE', 'Full shoulder armor kit for cosplay or LARP. Flexible TPU with PLA accent pieces. Velcro straps included.', true),
('Prosthetic Finger Splint',         'Education',   19.99, null,   '🖐️', 'NEW',  'Customisable mallet-finger or trigger-finger splint. Skin-safe, hypoallergenic PLA. Multiple sizes available.', true),
('Architectural Scale Model Kit',    'Education',   54.99, 69.99,  '🏛️', 'SALE', 'Modular 1:100 scale architectural model set. Ideal for students and professionals. 60-piece laser-precise PLA kit.', true),
('Geometric Jewelry Ring Set',       'Jewelry',     29.99, null,   '💍', 'NEW',  'Set of 3 geometric statement rings in high-detail resin. Hypoallergenic finish. Sizes 5–10 available.', true);

-- ════════════════════════════════════════════════════
--  AFTER RUNNING: Go to Table Editor → users
--  Set is_admin = true on your account row
--  to access the admin dashboard.
-- ════════════════════════════════════════════════════
