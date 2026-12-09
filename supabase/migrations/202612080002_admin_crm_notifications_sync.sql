-- Admin CRM management, in-app notifications and Google Calendar push-sync support.
alter table public.blocked_times add column if not exists google_event_id text;
create unique index if not exists blocked_times_google_event_id_uidx on public.blocked_times(google_event_id);

alter table public.calendar_connections add column if not exists watch_channel_id text;
alter table public.calendar_connections add column if not exists watch_resource_id text;
alter table public.calendar_connections add column if not exists watch_expires_at timestamptz;
alter table public.calendar_connections add column if not exists sync_token text;
alter table public.calendar_connections add column if not exists last_synced_at timestamptz;

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  title text not null,
  message text not null,
  entity_type text,
  entity_id uuid,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_created_at_idx on public.notifications(created_at desc);
create index if not exists notifications_unread_idx on public.notifications(read_at) where read_at is null;
alter table public.notifications enable row level security;
create policy "admins read notifications" on public.notifications for select to authenticated
  using (exists(select 1 from public.admin_users a where a.user_id=auth.uid()));
create policy "admins update notifications" on public.notifications for update to authenticated
  using (exists(select 1 from public.admin_users a where a.user_id=auth.uid()))
  with check (exists(select 1 from public.admin_users a where a.user_id=auth.uid()));

create or replace function public.notify_new_lead() returns trigger
language plpgsql security definer set search_path=public as $$
declare v_name text;
begin
  select full_name into v_name from public.contacts where id=new.contact_id;
  insert into public.notifications(type,title,message,entity_type,entity_id)
  values('lead.created','New website lead',coalesce(v_name,'A visitor')||' submitted '||coalesce(new.form_name,'a website form'),'lead',new.id);
  return new;
end; $$;
drop trigger if exists leads_notify_insert on public.leads;
create trigger leads_notify_insert after insert on public.leads for each row execute function public.notify_new_lead();

create or replace function public.notify_booking_change() returns trigger
language plpgsql security definer set search_path=public as $$
declare v_name text;
begin
  select full_name into v_name from public.contacts where id=new.contact_id;
  if tg_op='INSERT' then
    insert into public.notifications(type,title,message,entity_type,entity_id)
    values('booking.created','New strategy call booking',coalesce(v_name,'A customer')||' booked a strategy call.','booking',new.id);
  elsif old.status is distinct from new.status or old.starts_at is distinct from new.starts_at then
    insert into public.notifications(type,title,message,entity_type,entity_id)
    values('booking.updated','Booking updated',coalesce(v_name,'A customer')||'''s booking was updated.','booking',new.id);
  end if;
  return new;
end; $$;
drop trigger if exists bookings_notify_change on public.bookings;
create trigger bookings_notify_change after insert or update of status,starts_at on public.bookings for each row execute function public.notify_booking_change();
