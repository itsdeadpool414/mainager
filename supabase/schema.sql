-- mainager Hotel PMS — Complete Supabase Schema, RLS & Storage

-- 1. Properties
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade not null,
  name text not null default 'Hotel Nexa',
  city text not null default 'Metro City',
  gstin text default '',
  upi_id text default 'hotelnexa@upi',
  upi_name text default 'Hotel Nexa',
  phone text default '',
  logo_url text default '',
  check_in_time text default '12:00 PM',
  check_out_time text default '11:00 AM',
  smart_pricing_enabled boolean not null default true,
  created_at timestamptz default now()
);

-- 2. Staff Members (Role-based access)
create table if not exists public.staff_members (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete set null,
  email text default '',
  name text not null,
  role text not null check (role in ('owner', 'reception', 'housekeeping', 'room_service', 'manager')),
  shift text not null default 'Morning',
  monthly_salary int not null default 15000,
  days_present int not null default 0,
  total_days int not null default 30,
  advance_taken int not null default 0,
  today_status text not null default 'P' check (today_status in ('P', 'A')),
  created_at timestamptz default now()
);

-- 3. Rooms
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade not null,
  room_number text not null,
  floor int not null default 1,
  category text not null check (category in ('Standard', 'Deluxe', 'Suite')),
  base_rate int not null,
  status text not null default 'available' check (status in ('available', 'occupied', 'cleaning', 'maintenance')),
  wifi_password text default '',
  notes text default '',
  unique (property_id, room_number)
);

-- 4. Guests
create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade not null,
  phone text not null,
  name text not null,
  id_type text not null default 'Aadhaar',
  id_number text default '',
  city text default '',
  visits int not null default 1,
  unique (property_id, phone)
);

-- 5. Bookings
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade not null,
  room_id uuid references public.rooms(id) on delete set null,
  room_number text not null,
  room_category text not null,
  guest_id uuid references public.guests(id) on delete set null,
  guest_name text not null,
  guest_phone text not null,
  id_type text not null default 'Aadhaar',
  id_number text default '',
  id_photo_path text default '',
  check_in_date date not null,
  check_out_date date not null,
  nights int not null default 1,
  source text not null default 'walk_in',
  status text not null default 'confirmed' check (status in ('confirmed', 'checked_in', 'checked_out', 'cancelled')),
  advance_paid int not null default 0,
  discount_requested int not null default 0,
  discount_approved boolean not null default false,
  discount_status text not null default 'none' check (discount_status in ('none', 'pending', 'approved', 'rejected')),
  folio jsonb not null default '[]'::jsonb,
  payment_mode text,
  paid_amount int not null default 0,
  created_at timestamptz default now()
);

-- 6. Room Service Requests
create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade not null,
  room_id uuid references public.rooms(id) on delete cascade,
  room_number text not null,
  guest_name text not null,
  item text not null,
  price int not null default 0,
  quantity int not null default 1,
  status text not null default 'new' check (status in ('new', 'on_the_way', 'done')),
  billed boolean not null default false,
  created_at timestamptz default now()
);

-- 7. Rate Calendar Overrides
create table if not exists public.rate_overrides (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade not null,
  label text not null,
  date_range text not null,
  category text not null check (category in ('Standard', 'Deluxe', 'Suite')),
  rate int not null,
  active boolean not null default true
);

-- 8. Upkeep: Maintenance, Stock, Lost & Found
create table if not exists public.maintenance_tickets (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade not null,
  room_number text not null,
  issue text not null,
  priority text not null default 'Medium' check (priority in ('High', 'Medium', 'Low')),
  cost int not null default 0,
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz default now()
);

create table if not exists public.stock_items (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade not null,
  name text not null,
  unit text not null default 'pcs',
  quantity int not null default 0,
  min_threshold int not null default 10
);

create table if not exists public.lost_found (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade not null,
  room_number text not null,
  item text not null,
  found_by text not null,
  found_date text not null,
  claimed boolean not null default false
);

-- 9. Cash Shifts, Group Bookings & Menu
create table if not exists public.cash_shifts (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade not null,
  staff_name text not null,
  opening_cash int not null default 0,
  closing_cash int,
  active boolean not null default true,
  created_at timestamptz default now()
);

create table if not exists public.group_bookings (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade not null,
  title text not null,
  gstin text default '',
  rooms_label text not null,
  dates_label text not null,
  total int not null default 0
);

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade not null,
  category text not null,
  name text not null,
  price int not null default 0,
  available boolean not null default true
);

-- Helper function for property access
create or replace function public.user_has_property_access(p_id uuid, allowed_roles text[] default null)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.properties p
    where p.id = p_id and p.owner_id = auth.uid()
  )
  or exists (
    select 1 from public.staff_members s
    where s.property_id = p_id
      and s.user_id = auth.uid()
      and (allowed_roles is null or s.role = any(allowed_roles))
  );
$$;

-- Enable RLS on all tables
alter table public.properties enable row level security;
alter table public.staff_members enable row level security;
alter table public.rooms enable row level security;
alter table public.guests enable row level security;
alter table public.bookings enable row level security;
alter table public.service_requests enable row level security;
alter table public.rate_overrides enable row level security;
alter table public.maintenance_tickets enable row level security;
alter table public.stock_items enable row level security;
alter table public.lost_found enable row level security;
alter table public.cash_shifts enable row level security;
alter table public.group_bookings enable row level security;
alter table public.menu_items enable row level security;

-- Properties policies
create policy "Owners manage properties" on public.properties
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- Shared property member policies
create policy "Property staff manage rooms" on public.rooms
  for all using (public.user_has_property_access(property_id))
  with check (public.user_has_property_access(property_id));

create policy "Property staff manage guests" on public.guests
  for all using (public.user_has_property_access(property_id))
  with check (public.user_has_property_access(property_id));

create policy "Property staff manage bookings" on public.bookings
  for all using (public.user_has_property_access(property_id))
  with check (public.user_has_property_access(property_id));

create policy "Property staff manage service requests" on public.service_requests
  for all using (public.user_has_property_access(property_id))
  with check (public.user_has_property_access(property_id));

create policy "Owners manage rate overrides" on public.rate_overrides
  for all using (public.user_has_property_access(property_id, array['owner', 'manager']))
  with check (public.user_has_property_access(property_id, array['owner', 'manager']));

create policy "Property staff manage maintenance" on public.maintenance_tickets
  for all using (public.user_has_property_access(property_id))
  with check (public.user_has_property_access(property_id));

create policy "Property staff manage stock" on public.stock_items
  for all using (public.user_has_property_access(property_id))
  with check (public.user_has_property_access(property_id));

create policy "Property staff manage lost found" on public.lost_found
  for all using (public.user_has_property_access(property_id))
  with check (public.user_has_property_access(property_id));

create policy "Owners manage staff" on public.staff_members
  for all using (public.user_has_property_access(property_id, array['owner', 'manager']))
  with check (public.user_has_property_access(property_id, array['owner', 'manager']));

create policy "Property staff manage cash shifts" on public.cash_shifts
  for all using (public.user_has_property_access(property_id))
  with check (public.user_has_property_access(property_id));

create policy "Property staff manage group bookings" on public.group_bookings
  for all using (public.user_has_property_access(property_id))
  with check (public.user_has_property_access(property_id));

create policy "Property staff manage menu" on public.menu_items
  for all using (public.user_has_property_access(property_id))
  with check (public.user_has_property_access(property_id));

-- Storage Buckets
insert into storage.buckets (id, name, public)
values ('hotel-logos', 'hotel-logos', true), ('guest-ids', 'guest-ids', false)
on conflict (id) do nothing;

-- Storage Policies
create policy "Public read hotel logos" on storage.objects
  for select using (bucket_id = 'hotel-logos');

create policy "Authenticated upload hotel logos" on storage.objects
  for insert with check (bucket_id = 'hotel-logos' and auth.role() = 'authenticated');

create policy "Authenticated manage guest ids" on storage.objects
  for all using (bucket_id = 'guest-ids' and auth.role() = 'authenticated')
  with check (bucket_id = 'guest-ids' and auth.role() = 'authenticated');

-- Enable Realtime on live operational tables
alter publication supabase_realtime add table public.rooms;
alter publication supabase_realtime add table public.bookings;
alter publication supabase_realtime add table public.service_requests;
