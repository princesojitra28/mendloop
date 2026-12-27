alter table public.profiles
  add column if not exists username text,
  add column if not exists username_changed_at timestamptz,
  add column if not exists discoverable boolean not null default false;

alter table public.profiles drop constraint if exists profiles_username_format;
alter table public.profiles add constraint profiles_username_format
  check (
    username is null
    or (
      username ~ '^[a-z][a-z0-9_]{2,19}$'
      and username not in ('admin', 'support', 'mendloop', 'root')
    )
  );

create unique index if not exists profiles_username_unique
  on public.profiles(username)
  where username is not null;

create or replace function public.handle_new_user() returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_username text;
  v_first_name text;
  v_last_name text;
  v_learning_purpose text;
  v_skill_level text;
  v_organization text;
begin
  if jsonb_typeof(new.raw_user_meta_data->'username') = 'string' then
    v_username := lower(btrim(new.raw_user_meta_data->>'username'));
  end if;
  if v_username is null
    or v_username !~ '^[a-z][a-z0-9_]{2,19}$'
    or v_username in ('admin', 'support', 'mendloop', 'root')
  then
    v_username := null;
  end if;

  if jsonb_typeof(new.raw_user_meta_data->'first_name') = 'string' then
    v_first_name := btrim(new.raw_user_meta_data->>'first_name');
  end if;
  if jsonb_typeof(new.raw_user_meta_data->'last_name') = 'string' then
    v_last_name := btrim(new.raw_user_meta_data->>'last_name');
  end if;
  if jsonb_typeof(new.raw_user_meta_data->'learning_purpose') = 'string' then
    v_learning_purpose := new.raw_user_meta_data->>'learning_purpose';
  end if;
  if jsonb_typeof(new.raw_user_meta_data->'skill_level') = 'string' then
    v_skill_level := new.raw_user_meta_data->>'skill_level';
  end if;
  if jsonb_typeof(new.raw_user_meta_data->'organization') = 'string' then
    v_organization := btrim(new.raw_user_meta_data->>'organization');
  end if;

  if v_first_name is not null and (v_first_name = '' or char_length(v_first_name) > 50) then v_first_name := null; end if;
  if v_last_name is not null and (v_last_name = '' or char_length(v_last_name) > 50) then v_last_name := null; end if;
  if v_learning_purpose not in ('college', 'job interviews', 'self-learning', 'other') then v_learning_purpose := null; end if;
  if v_skill_level not in ('beginner', 'intermediate', 'advanced') then v_skill_level := null; end if;
  if v_organization is not null and (v_organization = '' or char_length(v_organization) > 100) then v_organization := null; end if;

  begin
    insert into public.profiles (
      id, role, username, username_changed_at,
      first_name, last_name, learning_purpose, skill_level, organization, discoverable
    ) values (
      new.id, 'student', v_username,
      case when v_username is not null then now() end,
      v_first_name, v_last_name, v_learning_purpose, v_skill_level, v_organization, false
    ) on conflict (id) do nothing;
  exception when unique_violation then
    insert into public.profiles (
      id, role, username, username_changed_at,
      first_name, last_name, learning_purpose, skill_level, organization, discoverable
    ) values (
      new.id, 'student', null, null,
      v_first_name, v_last_name, v_learning_purpose, v_skill_level, v_organization, false
    ) on conflict (id) do nothing;
  end;

  return new;
end;
$$;

drop trigger if exists on_signup on auth.users;
create trigger on_signup
after insert on auth.users
for each row execute function public.handle_new_user();

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  status text not null,
  blocked_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.friendships drop constraint if exists friendships_self;
alter table public.friendships add constraint friendships_self
  check (requester_id <> recipient_id);

alter table public.friendships drop constraint if exists friendships_status;
alter table public.friendships add constraint friendships_status
  check (status in ('pending', 'accepted', 'blocked'));

alter table public.friendships drop constraint if exists friendships_blocked_by;
alter table public.friendships add constraint friendships_blocked_by
  check (
    (status = 'blocked' and blocked_by in (requester_id, recipient_id))
    or (status <> 'blocked' and blocked_by is null)
  );

create unique index if not exists friendships_pair_unique
  on public.friendships (
    least(requester_id, recipient_id),
    greatest(requester_id, recipient_id)
  );

create table if not exists public.friend_activity_limits (
  user_id uuid not null references public.profiles(id) on delete cascade,
  action text not null,
  window_started_at timestamptz not null,
  count int not null default 0,
  primary key (user_id, action, window_started_at)
);

create table if not exists public.username_check_limits (
  client_key bigint not null,
  window_started_at timestamptz not null,
  count int not null default 0,
  primary key (client_key, window_started_at)
);

alter table public.friendships enable row level security;
alter table public.friend_activity_limits enable row level security;
alter table public.username_check_limits enable row level security;

revoke all on table public.friendships, public.friend_activity_limits, public.username_check_limits
  from public, anon, authenticated;
grant all on table public.friendships, public.friend_activity_limits, public.username_check_limits
  to service_role;
grant usage on schema public to authenticated, service_role;

create or replace function public.consume_friend_limit(
  p_action text,
  p_limit int,
  p_window interval
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_window timestamptz;
  v_count int;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  v_window := case
    when p_window >= interval '1 hour' then date_trunc('hour', now())
    else date_trunc('minute', now())
  end;

  insert into public.friend_activity_limits (user_id, action, window_started_at, count)
  values (v_user_id, p_action, v_window, 1)
  on conflict (user_id, action, window_started_at)
  do update set count = public.friend_activity_limits.count + 1
  returning count into v_count;

  if v_count > p_limit then
    raise exception 'Too many requests. Try again later.';
  end if;
end;
$$;

create or replace function public.consume_username_check_limit(p_client_key text) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_key bigint := hashtextextended(coalesce(p_client_key, 'unknown'), 0);
  v_window timestamptz := date_trunc('minute', now());
  v_count int;
begin
  insert into public.username_check_limits (client_key, window_started_at, count)
  values (v_key, v_window, 1)
  on conflict (client_key, window_started_at)
  do update set count = public.username_check_limits.count + 1
  returning count into v_count;

  if v_count > 20 then
    raise exception 'Too many username checks. Try again later.';
  end if;
end;
$$;

create or replace function public.check_username_available(p_username text, p_client_key text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_username text := lower(btrim(p_username));
begin
  perform public.consume_username_check_limit(p_client_key);

  if v_username is null
    or v_username !~ '^[a-z][a-z0-9_]{2,19}$'
    or v_username in ('admin', 'support', 'mendloop', 'root')
  then
    return false;
  end if;

  return not exists (
    select 1 from public.profiles where username = v_username
  );
end;
$$;

create or replace function public.set_username(p_username text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_username text := lower(btrim(p_username));
  v_current text;
  v_changed_at timestamptz;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;
  if v_username is null
    or v_username !~ '^[a-z][a-z0-9_]{2,19}$'
    or v_username in ('admin', 'support', 'mendloop', 'root')
  then
    raise exception 'Invalid username';
  end if;

  select username, username_changed_at
  into v_current, v_changed_at
  from public.profiles
  where id = v_user_id;

  if not found then
    raise exception 'Profile not found';
  end if;
  if v_current = v_username then
    return;
  end if;
  if v_changed_at is not null and now() < v_changed_at + interval '30 days' then
    raise exception 'Username can only be changed once every 30 days';
  end if;

  begin
    update public.profiles
    set username = v_username,
        username_changed_at = now()
    where id = v_user_id;
  exception when unique_violation then
    raise exception 'Username is already taken';
  end;
end;
$$;

create or replace function public.set_discoverable(p_discoverable boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  update public.profiles
  set discoverable = p_discoverable
  where id = v_user_id;

  if not found then
    raise exception 'Profile not found';
  end if;
end;
$$;

create or replace function public.search_friends(p_prefix text)
returns table (
  username text,
  first_name text,
  last_name text,
  skill_level text,
  relationship_status text,
  request_direction text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_prefix text := lower(btrim(p_prefix));
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;
  if char_length(v_prefix) < 2 then
    raise exception 'Enter at least 2 characters';
  end if;

  perform public.consume_friend_limit('search', 30, interval '1 minute');

  return query
  select
    p.username,
    p.first_name,
    p.last_name,
    p.skill_level,
    rel.status,
    case
      when rel.status is null then null
      when rel.requester_id = v_user_id then 'outgoing'
      else 'incoming'
    end
  from public.profiles p
  left join lateral (
    select f.status, f.requester_id
    from public.friendships f
    where f.status <> 'blocked'
      and (
        (f.requester_id = p.id and f.recipient_id = v_user_id)
        or (f.requester_id = v_user_id and f.recipient_id = p.id)
      )
    order by f.updated_at desc
    limit 1
  ) rel on true
  where p.id <> v_user_id
    and p.username is not null
    and p.discoverable
    and (
      left(lower(p.username), char_length(v_prefix)) = v_prefix
      or left(lower(coalesce(p.first_name, '')), char_length(v_prefix)) = v_prefix
      or left(lower(coalesce(p.last_name, '')), char_length(v_prefix)) = v_prefix
      or left(lower(concat_ws(' ', p.first_name, p.last_name)), char_length(v_prefix)) = v_prefix
    )
    and not exists (
      select 1
      from public.friendships f
      where f.status = 'blocked'
        and (
          (f.requester_id = p.id and f.recipient_id = v_user_id)
          or (f.requester_id = v_user_id and f.recipient_id = p.id)
        )
    )
  order by p.username
  limit 20;
end;
$$;

create or replace function public.get_public_profile(p_username text)
returns table (
  username text,
  first_name text,
  last_name text,
  skill_level text,
  solved_count bigint
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_username text := lower(btrim(p_username));
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  return query
  select
    p.username,
    p.first_name,
    p.last_name,
    p.skill_level,
    (
      select count(distinct a.challenge_id)
      from public.attempts a
      join public.submissions s on s.attempt_id = a.id
      where a.user_id = p.id and s.solved
    )::bigint
  from public.profiles p
  where p.username = v_username
    and (
      p.discoverable
      or exists (
        select 1
        from public.friendships f
        where f.status = 'accepted'
          and (
            (f.requester_id = p.id and f.recipient_id = v_user_id)
            or (f.requester_id = v_user_id and f.recipient_id = p.id)
          )
      )
    )
    and not exists (
      select 1
      from public.friendships f
      where f.status = 'blocked'
        and (
          (f.requester_id = p.id and f.recipient_id = v_user_id)
          or (f.requester_id = v_user_id and f.recipient_id = p.id)
        )
    );
end;
$$;

create or replace function public.get_friends_snapshot()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  return jsonb_build_object(
    'friends', coalesce((
      select jsonb_agg(x)
      from (
        select jsonb_build_object(
          'username', p.username,
          'first_name', p.first_name,
          'last_name', p.last_name,
          'skill_level', p.skill_level
        ) x
        from public.friendships f
        join public.profiles p on p.id = case
          when f.requester_id = v_user_id then f.recipient_id
          else f.requester_id
        end
        where f.status = 'accepted'
          and (f.requester_id = v_user_id or f.recipient_id = v_user_id)
        order by p.username
      ) rows
    ), '[]'::jsonb),
    'incoming', coalesce((
      select jsonb_agg(x)
      from (
        select jsonb_build_object(
          'username', p.username,
          'first_name', p.first_name,
          'last_name', p.last_name,
          'skill_level', p.skill_level
        ) x
        from public.friendships f
        join public.profiles p on p.id = f.requester_id
        where f.recipient_id = v_user_id and f.status = 'pending'
        order by p.username
      ) rows
    ), '[]'::jsonb),
    'outgoing', coalesce((
      select jsonb_agg(x)
      from (
        select jsonb_build_object(
          'username', p.username,
          'first_name', p.first_name,
          'last_name', p.last_name,
          'skill_level', p.skill_level
        ) x
        from public.friendships f
        join public.profiles p on p.id = f.recipient_id
        where f.requester_id = v_user_id and f.status = 'pending'
        order by p.username
      ) rows
    ), '[]'::jsonb),
    'blocked', coalesce((
      select jsonb_agg(x)
      from (
        select jsonb_build_object(
          'username', p.username,
          'first_name', p.first_name,
          'last_name', p.last_name,
          'skill_level', p.skill_level
        ) x
        from public.friendships f
        join public.profiles p on p.id = case
          when f.requester_id = v_user_id then f.recipient_id
          else f.requester_id
        end
        where f.status = 'blocked' and f.blocked_by = v_user_id
          and (f.requester_id = v_user_id or f.recipient_id = v_user_id)
        order by p.username
      ) rows
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.send_friend_request(p_username text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_target_id uuid;
  v_discoverable boolean;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  perform public.consume_friend_limit('friend_request', 20, interval '1 hour');

  select id, discoverable
  into v_target_id, v_discoverable
  from public.profiles
  where username = lower(btrim(p_username));

  if not found or v_target_id = v_user_id or not v_discoverable then
    raise exception 'User not found';
  end if;

  if exists (
    select 1
    from public.friendships
    where status = 'blocked'
      and (
        (requester_id = v_user_id and recipient_id = v_target_id)
        or (requester_id = v_target_id and recipient_id = v_user_id)
      )
  ) then
    raise exception 'User is blocked';
  end if;

  if exists (
    select 1
    from public.friendships
    where (
      (requester_id = v_user_id and recipient_id = v_target_id)
      or (requester_id = v_target_id and recipient_id = v_user_id)
    )
  ) then
    raise exception 'A friendship or request already exists';
  end if;

  insert into public.friendships (requester_id, recipient_id, status)
  values (v_user_id, v_target_id, 'pending');
end;
$$;

create or replace function public.cancel_friend_request(p_username text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_target_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;
  select id into v_target_id from public.profiles where username = lower(btrim(p_username));
  if not found then
    raise exception 'User not found';
  end if;

  delete from public.friendships
  where requester_id = v_user_id
    and recipient_id = v_target_id
    and status = 'pending';
  if not found then
    raise exception 'Request not found';
  end if;
end;
$$;

create or replace function public.accept_friend_request(p_username text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_target_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;
  select id into v_target_id from public.profiles where username = lower(btrim(p_username));
  if not found then
    raise exception 'User not found';
  end if;

  update public.friendships
  set status = 'accepted', updated_at = now()
  where requester_id = v_target_id
    and recipient_id = v_user_id
    and status = 'pending';
  if not found then
    raise exception 'Request not found';
  end if;
end;
$$;

create or replace function public.decline_friend_request(p_username text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_target_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;
  select id into v_target_id from public.profiles where username = lower(btrim(p_username));
  if not found then
    raise exception 'User not found';
  end if;

  delete from public.friendships
  where requester_id = v_target_id
    and recipient_id = v_user_id
    and status = 'pending';
  if not found then
    raise exception 'Request not found';
  end if;
end;
$$;

create or replace function public.remove_friend(p_username text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_target_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;
  select id into v_target_id from public.profiles where username = lower(btrim(p_username));
  if not found then
    raise exception 'User not found';
  end if;

  delete from public.friendships
  where status = 'accepted'
    and (
      (requester_id = v_user_id and recipient_id = v_target_id)
      or (requester_id = v_target_id and recipient_id = v_user_id)
    );
  if not found then
    raise exception 'Friend not found';
  end if;
end;
$$;

create or replace function public.block_user(p_username text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_target_id uuid;
  v_status text;
  v_blocked_by uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;
  select id into v_target_id from public.profiles where username = lower(btrim(p_username));
  if not found or v_target_id = v_user_id then
    raise exception 'User not found';
  end if;

  select status, blocked_by
  into v_status, v_blocked_by
  from public.friendships
  where (
    (requester_id = v_user_id and recipient_id = v_target_id)
    or (requester_id = v_target_id and recipient_id = v_user_id)
  );

  if found and v_status = 'blocked' then
    if v_blocked_by = v_user_id then
      return;
    end if;
    raise exception 'This user is already blocked';
  end if;

  if found then
    update public.friendships
    set status = 'blocked', blocked_by = v_user_id, updated_at = now()
    where (
      (requester_id = v_user_id and recipient_id = v_target_id)
      or (requester_id = v_target_id and recipient_id = v_user_id)
    );
  else
    insert into public.friendships (
      requester_id, recipient_id, status, blocked_by
    ) values (
      v_user_id, v_target_id, 'blocked', v_user_id
    );
  end if;
end;
$$;

create or replace function public.unblock_user(p_username text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_target_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;
  select id into v_target_id from public.profiles where username = lower(btrim(p_username));
  if not found then
    raise exception 'User not found';
  end if;

  delete from public.friendships
  where status = 'blocked'
    and blocked_by = v_user_id
    and (
      (requester_id = v_user_id and recipient_id = v_target_id)
      or (requester_id = v_target_id and recipient_id = v_user_id)
    );
  if not found then
    raise exception 'Only the person who blocked can unblock';
  end if;
end;
$$;

revoke execute on function public.check_username_available(text, text)
  from public, anon, authenticated;
grant execute on function public.check_username_available(text, text)
  to service_role;

revoke execute on function public.set_username(text), public.set_discoverable(boolean),
  public.search_friends(text), public.get_public_profile(text),
  public.get_friends_snapshot(), public.send_friend_request(text),
  public.cancel_friend_request(text), public.accept_friend_request(text),
  public.decline_friend_request(text), public.remove_friend(text),
  public.block_user(text), public.unblock_user(text)
  from public, anon;
grant execute on function public.set_username(text), public.set_discoverable(boolean),
  public.search_friends(text), public.get_public_profile(text),
  public.get_friends_snapshot(), public.send_friend_request(text),
  public.cancel_friend_request(text), public.accept_friend_request(text),
  public.decline_friend_request(text), public.remove_friend(text),
  public.block_user(text), public.unblock_user(text)
  to authenticated;

revoke execute on function public.consume_friend_limit(text, int, interval),
  public.consume_username_check_limit(text)
  from public, anon, authenticated;

notify pgrst, 'reload schema';
