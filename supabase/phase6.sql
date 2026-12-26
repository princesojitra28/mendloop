-- No saving after time is up (15 seconds of grace for the automatic submit).
create or replace function check_writable() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from attempts where id = new.attempt_id and now() > expires_at + interval '15 seconds') then
    raise exception 'Time is up';
  end if;
  if new.path like 'scratch/%' or exists (
    select 1 from attempts a join challenge_files f on f.challenge_id = a.challenge_id
    where a.id = new.attempt_id and f.path = new.path and not f.is_locked
  ) then return new; end if;
  raise exception 'File % is read-only', new.path;
end $$;

-- Saves a whole challenge in one step: all of it or nothing. Security rules allow admins only.
create or replace function save_challenge(p jsonb) returns uuid language plpgsql security invoker set search_path = public as $$
declare cid uuid := coalesce((p->>'id')::uuid, gen_random_uuid());
begin
  if not is_admin() then raise exception 'Admins only'; end if;
  insert into challenges (id,slug,title,description,context,issues,rules,language,difficulty,time_limit_min,skills,published)
  values (cid, p->>'slug', p->>'title', p->>'description', p->>'context', p->>'issues', p->>'rules', p->>'language',
    p->>'difficulty', (p->>'time_limit_min')::int, array(select jsonb_array_elements_text(p->'skills')), (p->>'published')::boolean)
  on conflict (id) do update set (slug,title,description,context,issues,rules,language,difficulty,time_limit_min,skills,published) =
    (excluded.slug,excluded.title,excluded.description,excluded.context,excluded.issues,excluded.rules,excluded.language,
     excluded.difficulty,excluded.time_limit_min,excluded.skills,excluded.published);
  delete from challenge_files where challenge_id = cid;
  delete from tests where challenge_id = cid;
  delete from hints where challenge_id = cid;
  insert into challenge_files select cid, f->>'path', f->>'content', (f->>'is_locked')::boolean from jsonb_array_elements(p->'files') f;
  insert into tests (challenge_id,name,code,is_hidden)
    select cid, t->>'name', t->>'code', (t->>'is_hidden')::boolean from jsonb_array_elements(p->'tests') t;
  insert into hints (challenge_id,position,body) select cid, n, h from jsonb_array_elements_text(p->'hints') with ordinality x(h,n);
  return cid;
end $$;
grant execute on function save_challenge(jsonb) to authenticated;
notify pgrst, 'reload schema';
