create table if not exists public.ai_chat_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New reading',
  summary text,
  last_message_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint ai_chat_conversations_title_length
    check (char_length(btrim(title)) between 1 and 100)
);

create table if not exists public.ai_chat_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_chat_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(btrim(content)) between 1 and 8000),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.ai_chat_daily_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_date date not null,
  messages_used integer not null default 0 check (messages_used >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, usage_date)
);

create index if not exists ai_chat_conversations_user_last_message_idx
  on public.ai_chat_conversations (user_id, last_message_at desc);
create index if not exists ai_chat_messages_conversation_created_idx
  on public.ai_chat_messages (conversation_id, created_at);

drop trigger if exists ai_chat_conversations_set_updated_at on public.ai_chat_conversations;
create trigger ai_chat_conversations_set_updated_at
before update on public.ai_chat_conversations
for each row execute function public.set_updated_at();

drop trigger if exists ai_chat_daily_usage_set_updated_at on public.ai_chat_daily_usage;
create trigger ai_chat_daily_usage_set_updated_at
before update on public.ai_chat_daily_usage
for each row execute function public.set_updated_at();

alter table public.ai_chat_conversations enable row level security;
alter table public.ai_chat_messages enable row level security;
alter table public.ai_chat_daily_usage enable row level security;

grant select, update, delete on public.ai_chat_conversations to authenticated;
grant select on public.ai_chat_messages to authenticated;
grant select on public.ai_chat_daily_usage to authenticated;

create policy "Users can read their own AI conversations"
on public.ai_chat_conversations for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can rename their own AI conversations"
on public.ai_chat_conversations for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their own AI conversations"
on public.ai_chat_conversations for delete to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can read their own AI messages"
on public.ai_chat_messages for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can read their own AI usage"
on public.ai_chat_daily_usage for select to authenticated
using ((select auth.uid()) = user_id);

-- Only the trusted Edge Function (using service_role) may consume allowance.
-- This keeps a mobile client from resetting or bypassing its own usage counter.
create or replace function public.consume_ai_chat_quota(p_user_id uuid, p_daily_limit integer)
returns table (allowed boolean, used integer, remaining integer, reset_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_usage_date date := (timezone('utc', now()))::date;
  v_used integer;
  v_consumed boolean := true;
begin
  if p_daily_limit < 1 or p_daily_limit > 1000 then
    raise exception 'Invalid daily message limit';
  end if;

  insert into public.ai_chat_daily_usage (user_id, usage_date, messages_used)
  values (p_user_id, v_usage_date, 1)
  on conflict (user_id, usage_date) do update
  set messages_used = public.ai_chat_daily_usage.messages_used + 1
  where public.ai_chat_daily_usage.messages_used < p_daily_limit
  returning messages_used into v_used;

  if v_used is null then
    v_consumed := false;
    select messages_used into v_used
    from public.ai_chat_daily_usage
    where user_id = p_user_id and usage_date = v_usage_date;
  end if;

  return query
  select
    v_consumed,
    v_used,
    greatest(p_daily_limit - v_used, 0),
    ((v_usage_date + 1)::timestamp at time zone 'UTC');
end;
$$;

revoke all on function public.consume_ai_chat_quota(uuid, integer) from public, anon, authenticated;
grant execute on function public.consume_ai_chat_quota(uuid, integer) to service_role;
