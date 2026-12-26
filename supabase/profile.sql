create or replace function public.update_profile(
  p_first_name text,
  p_last_name text,
  p_learning_purpose text,
  p_skill_level text,
  p_organization text
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  user_id uuid := auth.uid();
  v_first_name text := btrim(p_first_name);
  v_last_name text := btrim(p_last_name);
  v_learning_purpose text := btrim(p_learning_purpose);
  v_skill_level text := btrim(p_skill_level);
  v_organization text := case when p_organization is null then null else btrim(p_organization) end;
begin
  if user_id is null then
    raise exception 'Authentication required';
  end if;

  if v_first_name is null or v_first_name = '' or char_length(v_first_name) > 50 then
    raise exception 'Invalid first name';
  end if;
  if v_last_name is null or v_last_name = '' or char_length(v_last_name) > 50 then
    raise exception 'Invalid last name';
  end if;
  if v_learning_purpose is null or v_learning_purpose not in ('college','job interviews','self-learning','other') then
    raise exception 'Invalid learning purpose';
  end if;
  if v_skill_level is null or v_skill_level not in ('beginner','intermediate','advanced') then
    raise exception 'Invalid skill level';
  end if;
  if v_organization is not null and (v_organization = '' or char_length(v_organization) > 100) then
    v_organization := null;
  end if;

  update public.profiles
  set first_name = v_first_name,
      last_name = v_last_name,
      learning_purpose = v_learning_purpose,
      skill_level = v_skill_level,
      organization = v_organization
  where id = user_id;

  if not found then
    raise exception 'Profile not found';
  end if;
end;
$$;

revoke execute on function public.update_profile(text,text,text,text,text) from public, anon;
grant execute on function public.update_profile(text,text,text,text,text) to authenticated;

notify pgrst, 'reload schema';
