create or replace function public.open_challenge(p_user_id uuid, p_slug text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_challenge challenges%rowtype;
  v_attempt attempts%rowtype;
begin
  if p_user_id is null or p_slug is null then
    raise exception 'A user id and challenge slug are required';
  end if;

  select * into v_challenge
  from challenges
  where slug = p_slug and published = true;

  if not found then
    return jsonb_build_object(
      'challenge', null,
      'attempt', null,
      'challenge_files', '[]'::jsonb,
      'attempt_files', '[]'::jsonb,
      'hints', '[]'::jsonb
    );
  end if;

  if not exists (select 1 from profiles where id = p_user_id) then
    raise exception 'User not found';
  end if;

  perform pg_advisory_xact_lock(
    hashtextextended(p_user_id::text || ':' || v_challenge.id::text, 0)
  );

  select * into v_attempt
  from attempts
  where user_id = p_user_id and challenge_id = v_challenge.id
  order by started_at desc
  limit 1;

  if not found then
    insert into attempts (user_id, challenge_id, expires_at)
    values (
      p_user_id,
      v_challenge.id,
      now() + make_interval(mins => v_challenge.time_limit_min)
    )
    returning * into v_attempt;
  end if;

  return jsonb_build_object(
    'challenge', jsonb_build_object(
      'id', v_challenge.id,
      'slug', v_challenge.slug,
      'title', v_challenge.title,
      'description', v_challenge.description,
      'context', v_challenge.context,
      'issues', v_challenge.issues,
      'rules', v_challenge.rules,
      'language', v_challenge.language,
      'difficulty', v_challenge.difficulty,
      'time_limit_min', v_challenge.time_limit_min,
      'skills', v_challenge.skills,
      'published', v_challenge.published
    ),
    'attempt', jsonb_build_object(
      'id', v_attempt.id,
      'expires_at', v_attempt.expires_at
    ),
    'challenge_files', coalesce((
      select jsonb_agg(jsonb_build_object(
        'path', f.path,
        'content', f.content,
        'is_locked', f.is_locked
      ) order by f.path)
      from challenge_files f
      where f.challenge_id = v_challenge.id
    ), '[]'::jsonb),
    'attempt_files', coalesce((
      select jsonb_agg(jsonb_build_object(
        'path', f.path,
        'content', f.content
      ) order by f.path)
      from attempt_files f
      where f.attempt_id = v_attempt.id
    ), '[]'::jsonb),
    'hints', coalesce((
      select jsonb_agg(jsonb_build_object('body', h.body) order by h.position)
      from hints h
      where h.challenge_id = v_challenge.id
    ), '[]'::jsonb)
  );
end;
$$;

revoke execute on function public.open_challenge(uuid, text) from public, anon, authenticated;
grant execute on function public.open_challenge(uuid, text) to service_role;