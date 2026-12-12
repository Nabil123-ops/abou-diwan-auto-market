create type public.app_role as enum ('admin','staff');
create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, role app_role not null, unique(user_id, role));
alter table public.user_roles enable row level security;
create or replace function public.has_role(_user_id uuid, _role app_role) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.user_roles where user_id=_user_id and role=_role) $$;
create or replace function public.is_staff(_user_id uuid) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.user_roles where user_id=_user_id) $$;
revoke execute on function public.has_role(uuid,app_role) from public, anon;
revoke execute on function public.is_staff(uuid) from public, anon;
grant execute on function public.has_role(uuid,app_role) to authenticated, service_role;
grant execute on function public.is_staff(uuid) to authenticated, service_role;
create policy "read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()),'admin')));

-- first account to sign up becomes the owner (admin)
create or replace function public.handle_first_admin() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.user_roles where role='admin') then
    insert into public.user_roles(user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created_admin after insert on auth.users for each row execute function public.handle_first_admin();

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.categories enable row level security;
create policy "public read categories" on public.categories for select to anon using (true);
create policy "auth read categories" on public.categories for select to authenticated using (true);
create policy "staff insert categories" on public.categories for insert to authenticated with check ((select public.is_staff((select auth.uid()))));
create policy "staff update categories" on public.categories for update to authenticated using ((select public.is_staff((select auth.uid()))));
create policy "staff delete categories" on public.categories for delete to authenticated using ((select public.is_staff((select auth.uid()))));

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  slug text not null unique,
  brand text,
  model text,
  year int,
  engine_cc text,
  condition text not null default 'New',
  vehicle_type text default 'Motorcycle',
  fuel_type text,
  mileage_km int,
  transmission text,
  price numeric,
  price_on_request boolean not null default false,
  description text,
  images text[] not null default '{}',
  status text not null default 'available',
  featured boolean not null default false,
  stock_number text,
  source_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.products(category_id);
create index on public.products(status, created_at desc);
alter table public.products enable row level security;
create policy "public read products" on public.products for select to anon using (status <> 'draft');
create policy "auth read products" on public.products for select to authenticated using (status <> 'draft' or (select public.is_staff((select auth.uid()))));
create policy "staff insert products" on public.products for insert to authenticated with check ((select public.is_staff((select auth.uid()))));
create policy "staff update products" on public.products for update to authenticated using ((select public.is_staff((select auth.uid()))));
create policy "staff delete products" on public.products for delete to authenticated using ((select public.is_staff((select auth.uid()))));

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'contact',
  name text not null,
  phone text not null,
  email text,
  message text,
  product_id uuid references public.products(id) on delete set null,
  details jsonb not null default '{}',
  status text not null default 'new',
  staff_notes text,
  created_at timestamptz not null default now()
);
create index on public.inquiries(product_id);
create index on public.inquiries(created_at desc);
alter table public.inquiries enable row level security;
create policy "staff read inquiries" on public.inquiries for select to authenticated using ((select public.is_staff((select auth.uid()))));
create policy "staff update inquiries" on public.inquiries for update to authenticated using ((select public.is_staff((select auth.uid()))));
create policy "staff delete inquiries" on public.inquiries for delete to authenticated using ((select public.is_staff((select auth.uid()))));

create table public.site_settings (
  key text primary key,
  value text not null default ''
);
alter table public.site_settings enable row level security;
create policy "public read settings" on public.site_settings for select to anon using (true);
create policy "auth read settings" on public.site_settings for select to authenticated using (true);
create policy "staff insert settings" on public.site_settings for insert to authenticated with check ((select public.is_staff((select auth.uid()))));
create policy "staff update settings" on public.site_settings for update to authenticated using ((select public.is_staff((select auth.uid()))));

insert into public.site_settings(key,value) values
 ('instagram','https://www.instagram.com/ets.josephaboudiwan'),
 ('tiktok','https://www.tiktok.com/@ets.joseph.abou.diwan'),
 ('facebook','https://www.facebook.com/share/1HtJ2wDhJu/'),
 ('maps','https://maps.google.com/?q=33.857693,35.578510'),
 ('whatsapp',''),
 ('phone',''),
 ('hours',''),
 ('address','Mansourieh, Metn, Lebanon'),
 ('about','Since 2006, ETS Joseph Abou Diwan has helped riders find, sell, and service their motorcycles. Visit our showroom to explore new and used motorcycles, find accessories and spare parts, or book a repair.'),
 ('hero_title','Find your next motorcycle.');

insert into public.categories(name,slug,description,sort_order) values
 ('New Motorcycles','new-motorcycles','Fresh from the crate, ready to ride.',1),
 ('Used Motorcycles','used-motorcycles','Inspected, serviced and priced right.',2),
 ('ATVs','atvs','Quads built for any terrain.',3),
 ('Accessories','accessories','Helmets, gear and upgrades.',4),
 ('Spare Parts','spare-parts','Genuine and quality parts.',5);