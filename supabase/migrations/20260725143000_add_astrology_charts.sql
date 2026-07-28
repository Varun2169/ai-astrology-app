create table if not exists public.astrology_charts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  birth_profile_updated_at timestamptz not null,
  provider text not null default 'FreeAstroAPI',
  chart_data jsonb not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, birth_profile_updated_at)
);

create index if not exists astrology_charts_user_id_created_at_idx
  on public.astrology_charts (user_id, created_at desc);

drop trigger if exists astrology_charts_set_updated_at on public.astrology_charts;
create trigger astrology_charts_set_updated_at before update on public.astrology_charts
for each row execute function public.set_updated_at();

alter table public.astrology_charts enable row level security;

grant select, insert, update on public.astrology_charts to authenticated;

create policy "Users can read their own astrology charts"
on public.astrology_charts for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create their own astrology charts"
on public.astrology_charts for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their own astrology charts"
on public.astrology_charts for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
