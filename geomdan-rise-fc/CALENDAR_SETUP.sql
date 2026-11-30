-- GEOMDAN RISE FC Calendar setup
-- Run this once in Supabase SQL Editor.

create table if not exists public.rise_fc_calendar_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_type text not null check (event_type in ('TRAINING', 'COMPETITION', 'EVENT')),
  event_date date not null,
  start_time time,
  end_time time,
  location text,
  description text,
  is_published boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rise_fc_calendar_valid_time check (end_time is null or start_time is null or end_time >= start_time)
);

create index if not exists rise_fc_calendar_events_date_idx
  on public.rise_fc_calendar_events (event_date, start_time);

alter table public.rise_fc_calendar_events enable row level security;

-- Public visitors can only read published training / competition / event entries.
drop policy if exists "Public can read published calendar events" on public.rise_fc_calendar_events;
create policy "Public can read published calendar events"
  on public.rise_fc_calendar_events
  for select
  to anon, authenticated
  using (is_published = true);

-- Users listed in rise_fc_admins can manage calendar entries.
drop policy if exists "Rise FC admins manage calendar events" on public.rise_fc_calendar_events;
create policy "Rise FC admins manage calendar events"
  on public.rise_fc_calendar_events
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.rise_fc_admins a
      where a.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.rise_fc_admins a
      where a.user_id = auth.uid()
    )
  );

-- Optional: enable realtime updates for the calendar event table.
do $$
begin
  alter publication supabase_realtime add table public.rise_fc_calendar_events;
exception
  when duplicate_object then null;
  when undefined_object then null;
end $$;
