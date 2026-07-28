create table if not exists public.horoscope_readings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  period text not null check (period in ('daily')),
  reading_date date not null,
  reading_data jsonb not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, period, reading_date)
);

create index if not exists horoscope_readings_user_period_date_idx
  on public.horoscope_readings (user_id, period, reading_date desc);

drop trigger if exists horoscope_readings_set_updated_at on public.horoscope_readings;
create trigger horoscope_readings_set_updated_at
before update on public.horoscope_readings
for each row execute function public.set_updated_at();

alter table public.horoscope_readings enable row level security;
grant select on public.horoscope_readings to authenticated;
create policy "Users can read their own horoscope readings"
on public.horoscope_readings for select to authenticated
using ((select auth.uid()) = user_id);

create table if not exists public.notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  daily_horoscope_enabled boolean not null default false,
  daily_ai_insight_enabled boolean not null default false,
  reading_reminders_enabled boolean not null default false,
  reminder_time time not null default '09:00:00',
  timezone text,
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists notification_preferences_set_updated_at on public.notification_preferences;
create trigger notification_preferences_set_updated_at
before update on public.notification_preferences
for each row execute function public.set_updated_at();

alter table public.notification_preferences enable row level security;
grant select, insert, update on public.notification_preferences to authenticated;
create policy "Users can read their own notification preferences"
on public.notification_preferences for select to authenticated
using ((select auth.uid()) = user_id);
create policy "Users can create their own notification preferences"
on public.notification_preferences for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy "Users can update their own notification preferences"
on public.notification_preferences for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
