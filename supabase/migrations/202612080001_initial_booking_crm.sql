create extension if not exists pgcrypto;
create extension if not exists btree_gist;

create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null unique,
  phone text,
  source text not null default 'website',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.contacts(id) on delete cascade,
  source text not null default 'website',
  form_name text,
  page_path text,
  message text,
  form_data jsonb not null default '{}'::jsonb,
  status text not null default 'new' check (status in ('new','contacted','qualified','unqualified','converted','closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  duration_minutes integer not null default 30 check (duration_minutes between 5 and 240),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.availability_rules (
  id uuid primary key default gen_random_uuid(),
  weekday smallint not null unique check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  is_active boolean not null default true,
  check (end_time > start_time)
);

create table if not exists public.blocked_times (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Unavailable',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.contacts(id),
  service_id uuid references public.services(id),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  timezone text not null default 'Asia/Karachi',
  status text not null default 'confirmed' check (status in ('pending','confirmed','cancelled','completed','no_show')),
  notes text,
  google_event_id text,
  calendar_sync_status text not null default 'not_connected' check (calendar_sync_status in ('not_connected','pending','synced','failed')),
  confirmation_email_sent_at timestamptz,
  reminder_email_sent_at timestamptz,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

-- Prevent overlapping active appointments even if two visitors submit simultaneously.
alter table public.bookings drop constraint if exists bookings_no_overlap;
alter table public.bookings add constraint bookings_no_overlap
  exclude using gist (tstzrange(starts_at, ends_at, '[)') with &&)
  where (status in ('pending','confirmed'));

create table if not exists public.calendar_connections (
  id uuid primary key default gen_random_uuid(),
  provider text not null unique check (provider = 'google'),
  calendar_id text not null default 'primary',
  access_token text,
  refresh_token text,
  token_expiry timestamptz,
  connected_email text,
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'admin' check (role in ('admin','manager')),
  created_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_email text,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists leads_created_at_idx on public.leads(created_at desc);
create index if not exists bookings_starts_at_idx on public.bookings(starts_at);
create index if not exists bookings_contact_id_idx on public.bookings(contact_id);

-- Default strategy-call availability: Monday-Friday, 09:00-17:00 PKT.
insert into public.availability_rules (weekday,start_time,end_time,is_active) values
  (1,'09:00','17:00',true),(2,'09:00','17:00',true),(3,'09:00','17:00',true),
  (4,'09:00','17:00',true),(5,'09:00','17:00',true),(6,'09:00','13:00',false),(0,'09:00','13:00',false)
on conflict (weekday) do nothing;
insert into public.services (name,description,duration_minutes) values
  ('Free AI Strategy Call','A 30-minute introductory strategy call with Resolvix AI.',30)
on conflict do nothing;

-- Atomic booking creation: overlapping submissions are rejected by the exclusion constraint.
create or replace function public.create_booking(
  p_name text, p_email text, p_phone text, p_starts_at timestamptz, p_ends_at timestamptz,
  p_timezone text default 'Asia/Karachi', p_notes text default null
) returns table(booking_id uuid, contact_id uuid)
language plpgsql security definer set search_path = public as $$
declare v_contact uuid; v_booking uuid; v_service uuid;
begin
  insert into contacts(full_name,email,phone,source,updated_at)
  values (p_name,lower(p_email),p_phone,'website',now())
  on conflict(email) do update set full_name=excluded.full_name, phone=coalesce(excluded.phone,contacts.phone), updated_at=now()
  returning id into v_contact;
  select id into v_service from services where is_active=true and duration_minutes=extract(epoch from (p_ends_at-p_starts_at))/60 order by created_at limit 1;
  insert into bookings(contact_id,service_id,starts_at,ends_at,timezone,status,notes)
  values(v_contact,v_service,p_starts_at,p_ends_at,p_timezone,'confirmed',p_notes) returning id into v_booking;
  insert into activity_logs(action,entity_type,entity_id,details)
  values('booking.created','booking',v_booking,jsonb_build_object('email',lower(p_email),'starts_at',p_starts_at));
  return query select v_booking,v_contact;
exception when exclusion_violation or unique_violation then
  return;
end; $$;

-- RLS: browser clients cannot access CRM records. Server APIs use service-role credentials.
alter table public.contacts enable row level security;
alter table public.leads enable row level security;
alter table public.services enable row level security;
alter table public.availability_rules enable row level security;
alter table public.blocked_times enable row level security;
alter table public.bookings enable row level security;
alter table public.calendar_connections enable row level security;
alter table public.admin_users enable row level security;
alter table public.activity_logs enable row level security;

create policy "admins read contacts" on public.contacts for select to authenticated using (exists(select 1 from public.admin_users a where a.user_id=auth.uid()));
create policy "admins read leads" on public.leads for select to authenticated using (exists(select 1 from public.admin_users a where a.user_id=auth.uid()));
create policy "admins read bookings" on public.bookings for select to authenticated using (exists(select 1 from public.admin_users a where a.user_id=auth.uid()));
create policy "admins read availability" on public.availability_rules for select to authenticated using (exists(select 1 from public.admin_users a where a.user_id=auth.uid()));
create policy "admins manage availability" on public.availability_rules for all to authenticated using (exists(select 1 from public.admin_users a where a.user_id=auth.uid())) with check (exists(select 1 from public.admin_users a where a.user_id=auth.uid()));
create policy "admins read blocked times" on public.blocked_times for select to authenticated using (exists(select 1 from public.admin_users a where a.user_id=auth.uid()));
create policy "admins manage blocked times" on public.blocked_times for all to authenticated using (exists(select 1 from public.admin_users a where a.user_id=auth.uid())) with check (exists(select 1 from public.admin_users a where a.user_id=auth.uid()));
create policy "admins read services" on public.services for select to authenticated using (exists(select 1 from public.admin_users a where a.user_id=auth.uid()));
create policy "admins read own admin profile" on public.admin_users for select to authenticated using (user_id=auth.uid());
create policy "admins read activity" on public.activity_logs for select to authenticated using (exists(select 1 from public.admin_users a where a.user_id=auth.uid()));

revoke all on function public.create_booking(text,text,text,timestamptz,timestamptz,text,text) from public, anon, authenticated;
grant execute on function public.create_booking(text,text,text,timestamptz,timestamptz,text,text) to service_role;
