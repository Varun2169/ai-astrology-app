alter table public.ai_chat_daily_usage
  add column if not exists input_tokens integer not null default 0 check (input_tokens >= 0),
  add column if not exists output_tokens integer not null default 0 check (output_tokens >= 0);

drop index if exists public.ai_chat_messages_user_id_idx;
create index if not exists ai_chat_messages_user_created_at_idx
  on public.ai_chat_messages (user_id, created_at desc);

drop function if exists public.consume_ai_chat_quota(uuid, integer);

create function public.consume_ai_chat_quota(
  p_user_id uuid,
  p_daily_limit integer,
  p_input_tokens integer default 0,
  p_output_tokens integer default 0
)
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
  if p_daily_limit < 1 or p_daily_limit > 1000
     or p_input_tokens < 0 or p_output_tokens < 0 then
    raise exception 'Invalid AI usage limits';
  end if;

  insert into public.ai_chat_daily_usage (
    user_id, usage_date, messages_used, input_tokens, output_tokens
  )
  values (p_user_id, v_usage_date, 1, p_input_tokens, p_output_tokens)
  on conflict (user_id, usage_date) do update
  set
    messages_used = public.ai_chat_daily_usage.messages_used + 1,
    input_tokens = public.ai_chat_daily_usage.input_tokens + excluded.input_tokens,
    output_tokens = public.ai_chat_daily_usage.output_tokens + excluded.output_tokens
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

revoke all on function public.consume_ai_chat_quota(uuid, integer, integer, integer)
  from public, anon, authenticated;
grant execute on function public.consume_ai_chat_quota(uuid, integer, integer, integer) to service_role;
