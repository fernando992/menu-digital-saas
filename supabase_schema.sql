-- ============================================================================
-- MENÚ DIGITAL & PEDIDOS POR WHATSAPP — ESQUEMA SUPABASE
-- Ejecuta este script completo en el SQL Editor de tu proyecto Supabase.
-- Incluye tablas, índices, políticas RLS, bucket Storage 'menu-images' y semilla inicial.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. FUNCIÓN AUTOMÁTICA PARA updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 2. TABLA: store_settings (Configuración visual y datos del local — fila única id = 1)
-- ============================================================================
create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  -- Datos del local
  name text not null default 'Brasa & Grano',
  tagline text not null default 'Smash burgers al carbón, masa madre y café de especialidad recién tostado.',
  cover_url text not null default 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1400&q=85',
  avatar_url text not null default 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=400&q=85',
  whatsapp_number text not null default '584121234567',
  is_open boolean not null default true,
  schedule text not null default 'Mar – Dom · 12:00 pm a 10:30 pm',
  prep_time text not null default '20 – 30 min',
  address text not null default 'Av. Principal de Las Mercedes, Calle París, Local 4B, Caracas',
  map_url text not null default 'https://maps.google.com/?q=Las+Mercedes+Caracas',
  delivery_fee numeric(10, 2) not null default 3.00 check (delivery_fee >= 0),
  instagram text not null default '@brasaygrano',
  delivery_enabled boolean not null default true,
  pickup_enabled boolean not null default true,
  payment_methods jsonb not null default '["Pago Móvil", "Zelle", "Efectivo", "Binance"]'::jsonb check (jsonb_typeof(payment_methods) = 'array'),
  -- Tema visual y distribución
  primary_color text not null default '#EA580C',
  bg_color text not null default '#FAF8F5',
  card_bg_color text not null default '#FFFFFF',
  text_color text not null default '#1C1917',
  card_shape text not null default 'rounded' check (card_shape in ('rounded', 'square', 'pill')),
  card_layout text not null default 'list-compact' check (card_layout in ('list-compact', 'grid-2', 'hero-large')),
  updated_at timestamptz not null default now()
);

-- Migración idempotente para bases de datos existentes
alter table public.store_settings
  add column if not exists delivery_enabled boolean not null default true;
alter table public.store_settings
  add column if not exists pickup_enabled boolean not null default true;
alter table public.store_settings
  add column if not exists payment_methods jsonb not null default '["Pago Móvil", "Zelle", "Efectivo", "Binance"]'::jsonb;

drop trigger if exists trg_store_settings_updated_at on public.store_settings;
create trigger trg_store_settings_updated_at
before update on public.store_settings
for each row execute function public.set_updated_at();

-- ============================================================================
-- 3. TABLA: categories (Categorías ordenables del menú)
-- ============================================================================
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists categories_sort_order_idx
  on public.categories (sort_order asc, created_at asc);

-- ============================================================================
-- 4. TABLA: products (Platos, disponibilidad e ítems extras en JSONB)
-- ============================================================================
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  description text not null default '',
  price numeric(10, 2) not null default 0 check (price >= 0),
  image_url text not null default '',
  recommended boolean not null default false,
  badge text,
  available boolean not null default true,
  extras jsonb not null default '[]'::jsonb check (jsonb_typeof(extras) = 'array'),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_id_idx
  on public.products (category_id);

create index if not exists products_sort_order_idx
  on public.products (sort_order asc, created_at desc);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

-- ============================================================================
-- 5. PERMISOS DATA API (GRANT) Y ROW LEVEL SECURITY (RLS)
-- Lectura pública para todos (anon + authenticated).
-- Escritura/edición exclusiva para usuarios autenticados reales en Supabase Auth.
-- ============================================================================
grant usage on schema public to anon, authenticated;
grant select on public.store_settings, public.categories, public.products to anon, authenticated;
grant insert, update, delete on public.store_settings, public.categories, public.products to authenticated;

alter table public.store_settings enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;

-- Políticas: store_settings
drop policy if exists "store_settings_select_public" on public.store_settings;
create policy "store_settings_select_public"
  on public.store_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "store_settings_insert_auth" on public.store_settings;
create policy "store_settings_insert_auth"
  on public.store_settings
  for insert
  to authenticated
  with check (
    (select auth.uid()) is not null
    and (select coalesce((auth.jwt()->>'is_anonymous')::boolean, false)) = false
  );

drop policy if exists "store_settings_update_auth" on public.store_settings;
create policy "store_settings_update_auth"
  on public.store_settings
  for update
  to authenticated
  using (
    (select auth.uid()) is not null
    and (select coalesce((auth.jwt()->>'is_anonymous')::boolean, false)) = false
  )
  with check (
    (select auth.uid()) is not null
    and (select coalesce((auth.jwt()->>'is_anonymous')::boolean, false)) = false
  );

drop policy if exists "store_settings_delete_auth" on public.store_settings;
create policy "store_settings_delete_auth"
  on public.store_settings
  for delete
  to authenticated
  using (
    (select auth.uid()) is not null
    and (select coalesce((auth.jwt()->>'is_anonymous')::boolean, false)) = false
  );

-- Políticas: categories
drop policy if exists "categories_select_public" on public.categories;
create policy "categories_select_public"
  on public.categories
  for select
  to anon, authenticated
  using (true);

drop policy if exists "categories_insert_auth" on public.categories;
create policy "categories_insert_auth"
  on public.categories
  for insert
  to authenticated
  with check (
    (select auth.uid()) is not null
    and (select coalesce((auth.jwt()->>'is_anonymous')::boolean, false)) = false
  );

drop policy if exists "categories_update_auth" on public.categories;
create policy "categories_update_auth"
  on public.categories
  for update
  to authenticated
  using (
    (select auth.uid()) is not null
    and (select coalesce((auth.jwt()->>'is_anonymous')::boolean, false)) = false
  )
  with check (
    (select auth.uid()) is not null
    and (select coalesce((auth.jwt()->>'is_anonymous')::boolean, false)) = false
  );

drop policy if exists "categories_delete_auth" on public.categories;
create policy "categories_delete_auth"
  on public.categories
  for delete
  to authenticated
  using (
    (select auth.uid()) is not null
    and (select coalesce((auth.jwt()->>'is_anonymous')::boolean, false)) = false
  );

-- Políticas: products
drop policy if exists "products_select_public" on public.products;
create policy "products_select_public"
  on public.products
  for select
  to anon, authenticated
  using (true);

drop policy if exists "products_insert_auth" on public.products;
create policy "products_insert_auth"
  on public.products
  for insert
  to authenticated
  with check (
    (select auth.uid()) is not null
    and (select coalesce((auth.jwt()->>'is_anonymous')::boolean, false)) = false
  );

drop policy if exists "products_update_auth" on public.products;
create policy "products_update_auth"
  on public.products
  for update
  to authenticated
  using (
    (select auth.uid()) is not null
    and (select coalesce((auth.jwt()->>'is_anonymous')::boolean, false)) = false
  )
  with check (
    (select auth.uid()) is not null
    and (select coalesce((auth.jwt()->>'is_anonymous')::boolean, false)) = false
  );

drop policy if exists "products_delete_auth" on public.products;
create policy "products_delete_auth"
  on public.products
  for delete
  to authenticated
  using (
    (select auth.uid()) is not null
    and (select coalesce((auth.jwt()->>'is_anonymous')::boolean, false)) = false
  );

-- ============================================================================
-- 6. SUPABASE STORAGE: Bucket público 'menu-images' + Políticas RLS
-- (Incluye INSERT + SELECT + UPDATE + DELETE para soportar upsert y reemplazo)
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'menu-images',
  'menu-images',
  true,
  5242880, -- 5 MB máx
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set public = true,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "menu_images_public_read" on storage.objects;
create policy "menu_images_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'menu-images');

drop policy if exists "menu_images_auth_insert" on storage.objects;
create policy "menu_images_auth_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'menu-images'
    and (select auth.uid()) is not null
    and (select coalesce((auth.jwt()->>'is_anonymous')::boolean, false)) = false
  );

drop policy if exists "menu_images_auth_update" on storage.objects;
create policy "menu_images_auth_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'menu-images'
    and (select auth.uid()) is not null
    and (select coalesce((auth.jwt()->>'is_anonymous')::boolean, false)) = false
  )
  with check (
    bucket_id = 'menu-images'
    and (select auth.uid()) is not null
    and (select coalesce((auth.jwt()->>'is_anonymous')::boolean, false)) = false
  );

drop policy if exists "menu_images_auth_delete" on storage.objects;
create policy "menu_images_auth_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'menu-images'
    and (select auth.uid()) is not null
    and (select coalesce((auth.jwt()->>'is_anonymous')::boolean, false)) = false
  );

-- ============================================================================
-- 7. DATOS SEMILLA INICIALES (Solo se insertan si las tablas están vacías)
-- ============================================================================
insert into public.store_settings (id)
values (1)
on conflict (id) do nothing;

do $$
declare
  cat_burgers uuid;
  cat_pizzas uuid;
  cat_cafes uuid;
  cat_bebidas uuid;
begin
  if not exists (select 1 from public.categories limit 1) then
    insert into public.categories (name, sort_order) values ('Burgers', 1) returning id into cat_burgers;
    insert into public.categories (name, sort_order) values ('Pizzas', 2) returning id into cat_pizzas;
    insert into public.categories (name, sort_order) values ('Cafés', 3) returning id into cat_cafes;
    insert into public.categories (name, sort_order) values ('Bebidas', 4) returning id into cat_bebidas;

    insert into public.products (category_id, name, description, price, image_url, recommended, badge, available, extras, sort_order)
    values
      (
        cat_burgers,
        'Doble Smash Trufada',
        'Doble carne Angus de 90g con costra crujiente, cheddar madurado, cebolla caramelizada en café y mayo de trufa en pan brioche tostado.',
        11.50,
        'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85',
        true,
        'Más pedida',
        true,
        '[{"id":"extra-carne","name":"Carne smash adicional (90g)","price":3.0,"available":true},{"id":"extra-tocineta","name":"Tocineta ahumada crujiente","price":2.0,"available":true},{"id":"extra-cheddar","name":"Extra queso cheddar","price":1.5,"available":true},{"id":"extra-papas","name":"Papas rústicas con romero","price":3.5,"available":true}]'::jsonb,
        1
      ),
      (
        cat_burgers,
        'Crispy Bacon & Maple',
        'Carne Angus a la plancha, doble tocineta glaseada en miel de maple, pepinillos artesanales, queso americano y salsa de la casa.',
        10.50,
        'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=85',
        false,
        null,
        true,
        '[{"id":"extra-carne","name":"Carne smash adicional (90g)","price":3.0,"available":true},{"id":"extra-huevo","name":"Huevo frito de granja","price":1.5,"available":true}]'::jsonb,
        2
      ),
      (
        cat_pizzas,
        'Pepperoni & Miel Picante',
        'Masa madre de 48h fermentación al horno de piedra, salsa San Marzano, fior di latte, pepperoni curado en copa y miel infusionada con chile.',
        14.00,
        'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=85',
        true,
        'Favorita',
        true,
        '[{"id":"extra-burrata","name":"Burrata fresca entera","price":4.5,"available":true},{"id":"extra-miel","name":"Potecito extra de miel picante","price":1.5,"available":true}]'::jsonb,
        3
      ),
      (
        cat_cafes,
        'Flat White de Especialidad',
        'Doble espresso de origen Mérida (tueste medio, notas a cacao y avellana) con leche texturizada sedosa de 180ml.',
        4.00,
        'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=900&q=85',
        true,
        'Origen Mérida',
        true,
        '[{"id":"extra-avena","name":"Leche de avena barista","price":1.0,"available":true},{"id":"extra-shot","name":"Shot adicional de espresso","price":1.25,"available":true}]'::jsonb,
        4
      ),
      (
        cat_bebidas,
        'Limonada de Hierbabuena & Jengibre',
        'Limón criollo recién exprimido, infusión natural de jengibre fresco, hojas de hierbabuena y hielo picado.',
        3.50,
        'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=85',
        false,
        'Natural',
        true,
        '[{"id":"extra-gas","name":"Con agua con gas","price":0.75,"available":true}]'::jsonb,
        5
      );
  end if;
end $$;
