-- Run after friends.sql. Safe to run more than once.

-- Block only people you can already see, so blocking cannot reveal hidden names.
create or replace function public.block_user(p_username text)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_user_id uuid := auth.uid();
  v_target_id uuid;
  v_discoverable boolean;
  v_row public.friendships%rowtype;
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  perform public.consume_friend_limit('block', 20, interval '1 hour');

  select id, discoverable into v_target_id, v_discoverable
  from public.profiles where username = lower(btrim(p_username));
  if v_target_id is null or v_target_id = v_user_id then raise exception 'User not found'; end if;

  select * into v_row from public.friendships
  where (requester_id = v_user_id and recipient_id = v_target_id)
     or (requester_id = v_target_id and recipient_id = v_user_id)
  for update;

  if v_row.id is null then
    if not v_discoverable then raise exception 'User not found'; end if;
    insert into public.friendships (requester_id, recipient_id, status, blocked_by)
    values (v_user_id, v_target_id, 'blocked', v_user_id);
  elsif v_row.status = 'blocked' then
    if v_row.blocked_by <> v_user_id then raise exception 'User not found'; end if;
  else
    update public.friendships
    set status = 'blocked', blocked_by = v_user_id, updated_at = now()
    where id = v_row.id;
  end if;
end;
$$;

-- Do not tell people that they have been blocked.
create or replace function public.send_friend_request(p_username text)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_user_id uuid := auth.uid();
  v_target_id uuid;
  v_discoverable boolean;
  v_status text;
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  perform public.consume_friend_limit('friend_request', 20, interval '1 hour');

  select id, discoverable into v_target_id, v_discoverable
  from public.profiles where username = lower(btrim(p_username));
  if v_target_id is null or v_target_id = v_user_id or not v_discoverable then
    raise exception 'User not found';
  end if;

  select status into v_status from public.friendships
  where (requester_id = v_user_id and recipient_id = v_target_id)
     or (requester_id = v_target_id and recipient_id = v_user_id);
  if v_status = 'blocked' then raise exception 'User not found'; end if;
  if v_status is not null then raise exception 'A friendship or request already exists'; end if;

  insert into public.friendships (requester_id, recipient_id, status)
  values (v_user_id, v_target_id, 'pending');
end;
$$;

-- Let people open their own public profile even when hidden.
create or replace function public.get_public_profile(p_username text)
returns table (username text, first_name text, last_name text, skill_level text, solved_count bigint)
language plpgsql security definer set search_path = public as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  return query
  select p.username, p.first_name, p.last_name, p.skill_level,
    (select count(distinct a.challenge_id) from public.attempts a
       join public.submissions s on s.attempt_id = a.id
      where a.user_id = p.id and s.solved)::bigint
  from public.profiles p
  where p.username = lower(btrim(p_username))
    and (p.id = v_user_id or p.discoverable or exists (
      select 1 from public.friendships f where f.status = 'accepted'
        and ((f.requester_id = p.id and f.recipient_id = v_user_id)
          or (f.requester_id = v_user_id and f.recipient_id = p.id))))
    and not exists (
      select 1 from public.friendships f where f.status = 'blocked'
        and ((f.requester_id = p.id and f.recipient_id = v_user_id)
          or (f.requester_id = v_user_id and f.recipient_id = p.id)));
end;
$$;