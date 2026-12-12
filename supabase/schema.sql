-- AADANT28-style Hotel PMS Supabase Schema (Postgres + Auth + RLS)

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  name text not null default 'Hotel Nexa',
  city text not null default 'Jaipur',
  gstin text default '',
  upi_id text default 'hotelnexa@upi',
  upi_name text default 'Hotel Nexa Jaipur',
  phone text default '9057703502',
  logo_url text default '',
  check_in_time text default '12:00 PM',
  check_out_time text default '11:00 AM',
  created_at timestamptz default now()
);

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade,
  room_number text not null,
  floor int not null default 1,
  category text not null check (category in ('Standard', 'Deluxe', 'Suite')),
  base_rate int not null,
  status text not null default 'available' check (status in ('available', 'occupied', 'cleaning', 'maintenance')),
  wifi_password text default '',
  notes text default '',
  unique (property_id, room_number)
);

create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade,
  phone text not null,
  name text not null,
  id_type text not null default 'Aadhaar',
  id_number text default '',
  city text default '',
  visits int not null default 1,
  unique (property_id, phone)
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade,
  room_id uuid references public.rooms(id) on delete set null,
  guest_id uuid references public.guests(id) on delete set null,
  guest_name text not null,
  guest_phone text not null,
  check_in_date date not null,
  check_out_date date not null,
  nights int not null default 1,
  source text not null default 'walk_in',
  status text not null default 'confirmed' check (status in ('confirmed', 'checked_in', 'checked_out', 'cancelled')),
  advance_paid int not null default 0,
  discount_requested int not null default 0,
  discount_status text not null default 'none' check (discount_status in ('none', 'pending', 'approved', 'rejected')),
  folio jsonb not null default '[]'::jsonb,
  payment_mode text,
  paid_amount int not null default 0,
  id_photo_path text,
  created_at timestamptz default now()
);

create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade,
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

create table if not exists public.staff_members (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  role text not null,
  shift text not null default 'Morning',
  monthly_salary int not null default 15000,
  days_present int not null default 0,
  advance_taken int not null default 0,
  today_status text not null default 'P'
);

-- Enable Row Level Security
alter table public.properties enable row level security;
alter table public.rooms enable row level security;
alter table public.guests enable row level security;
alter table public.bookings enable row level security;
alter table public.service_requests enable row level security;
alter table public.staff_members enable row level security;

create policy "Owners manage own properties" on public.properties
  for all using (auth.uid() = owner_id);
