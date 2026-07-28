create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  display_name text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint profiles_full_name_length check (full_name is null or char_length(btrim(full_name)) >= 2)
);

create table if not exists public.birth_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  date_of_birth date,
  birth_time time,
  birth_time_known boolean not null default true,
  birth_city text,
  birth_region text,
  birth_country text,
  latitude double precision,
  longitude double precision,
  timezone text,
  place_id text,
  interests text[] not null default '{}'::text[],
  preferred_language text not null default 'English',
  explanation_style text not null default 'Simple explanations',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint birth_profiles_date_not_future check (date_of_birth is null or date_of_birth <= current_date),
  constraint birth_profiles_latitude_range check (latitude is null or latitude between -90 and 90),
  constraint birth_profiles_longitude_range check (longitude is null or longitude between -180 and 180),
  constraint birth_profiles_language check (preferred_language in ('English', 'Hindi', 'Hinglish')),
  constraint birth_profiles_style check (explanation_style in ('Simple explanations', 'Traditional', 'Detailed', 'Practical guidance'))
);

create or replace function public.set_updated_at()
returns trigger language plpgsql security invoker set search_path = ''
as $$ begin new.updated_at = timezone('utc', now()); return new; end; $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (user_id, full_name, display_name)
  values (
    new.id,
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), '')
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists birth_profiles_set_updated_at on public.birth_profiles;
create trigger birth_profiles_set_updated_at before update on public.birth_profiles
for each row execute function public.set_updated_at();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.birth_profiles enable row level security;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.birth_profiles to authenticated;

create policy "Users can read their own profile" on public.profiles for select to authenticated
using ((select auth.uid()) = user_id);
create policy "Users can create their own profile" on public.profiles for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy "Users can update their own profile" on public.profiles for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Users can read their own birth profile" on public.birth_profiles for select to authenticated
using ((select auth.uid()) = user_id);
create policy "Users can create their own birth profile" on public.birth_profiles for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy "Users can update their own birth profile" on public.birth_profiles for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke execute on function public.handle_new_user() from public, anon, authenticated;
