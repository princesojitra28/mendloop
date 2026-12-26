alter table public.profiles
  add column if not exists first_name text,
  add column if not exists last_name text,
  add column if not exists learning_purpose text,
  add column if not exists skill_level text,
  add column if not exists organization text;

alter table public.profiles drop constraint if exists profiles_first_name_length;
alter table public.profiles add constraint profiles_first_name_length
  check (first_name is null or (char_length(first_name) between 1 and 50));

alter table public.profiles drop constraint if exists profiles_last_name_length;
alter table public.profiles add constraint profiles_last_name_length
  check (last_name is null or (char_length(last_name) between 1 and 50));

alter table public.profiles drop constraint if exists profiles_learning_purpose_allowed;
alter table public.profiles add constraint profiles_learning_purpose_allowed
  check (learning_purpose is null or learning_purpose in ('college','job interviews','self-learning','other'));

alter table public.profiles drop constraint if exists profiles_skill_level_allowed;
alter table public.profiles add constraint profiles_skill_level_allowed
  check (skill_level is null or skill_level in ('beginner','intermediate','advanced'));

alter table public.profiles drop constraint if exists profiles_organization_length;
alter table public.profiles add constraint profiles_organization_length
  check (organization is null or char_length(organization) <= 100);

create or replace function public.handle_new_user() returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  first_name text;
  last_name text;
  learning_purpose text;
  skill_level text;
  organization text;
begin
  if jsonb_typeof(new.raw_user_meta_data->'first_name') = 'string' then
    first_name := btrim(new.raw_user_meta_data->>'first_name');
  end if;
  if jsonb_typeof(new.raw_user_meta_data->'last_name') = 'string' then
    last_name := btrim(new.raw_user_meta_data->>'last_name');
  end if;
  if jsonb_typeof(new.raw_user_meta_data->'learning_purpose') = 'string' then
    learning_purpose := new.raw_user_meta_data->>'learning_purpose';
  end if;
  if jsonb_typeof(new.raw_user_meta_data->'skill_level') = 'string' then
    skill_level := new.raw_user_meta_data->>'skill_level';
  end if;
  if jsonb_typeof(new.raw_user_meta_data->'organization') = 'string' then
    organization := btrim(new.raw_user_meta_data->>'organization');
  end if;

  if first_name is not null and (first_name = '' or char_length(first_name) > 50) then first_name := null; end if;
  if last_name is not null and (last_name = '' or char_length(last_name) > 50) then last_name := null; end if;
  if learning_purpose not in ('college','job interviews','self-learning','other') then learning_purpose := null; end if;
  if skill_level not in ('beginner','intermediate','advanced') then skill_level := null; end if;
  if organization is not null and (organization = '' or char_length(organization) > 100) then organization := null; end if;

  begin
    insert into public.profiles (
      id, role, first_name, last_name, learning_purpose, skill_level, organization
    ) values (
      new.id, 'student', first_name, last_name, learning_purpose, skill_level, organization
    ) on conflict (id) do nothing;
  exception when others then
    insert into public.profiles (id, role)
    values (new.id, 'student')
    on conflict (id) do nothing;
  end;

  return new;
end;
$$;

notify pgrst, 'reload schema';
