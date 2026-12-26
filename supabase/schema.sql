create table profiles (
  id uuid primary key references auth.users on delete cascade,
  role text not null default 'student' check (role in ('student','admin'))
);
create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as
$$ begin insert into profiles (id) values (new.id); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function handle_new_user();
insert into profiles (id) select id from auth.users on conflict do nothing;
create function is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role = 'admin') $$;

create table challenges (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, title text not null,
  description text not null default '', context text not null default '',
  issues text not null default '', rules text not null default '',
  language text not null,
  difficulty text not null check (difficulty in ('beginner','intermediate','advanced')),
  time_limit_min int not null check (time_limit_min > 0),
  skills text[] not null default '{}',
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create table challenge_files (
  challenge_id uuid not null references challenges on delete cascade,
  path text not null, content text not null default '', is_locked boolean not null default false,
  primary key (challenge_id, path)
);
create table tests (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references challenges on delete cascade,
  name text not null, code text not null, is_hidden boolean not null default false
);
create table hints (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references challenges on delete cascade,
  position int not null, body text not null
);
create table attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade,
  challenge_id uuid not null references challenges on delete cascade,
  started_at timestamptz not null default now(), expires_at timestamptz not null,
  ai_replies int not null default 0 check (ai_replies between 0 and 20)
);
create table attempt_files (
  attempt_id uuid not null references attempts on delete cascade,
  path text not null, content text not null check (length(content) <= 100000),
  updated_at timestamptz not null default now(),
  primary key (attempt_id, path)
);
-- Second line of defence: only unlocked files or scratch/ can ever be saved.
create function check_writable() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.path like 'scratch/%' or exists (
    select 1 from attempts a join challenge_files f on f.challenge_id = a.challenge_id
    where a.id = new.attempt_id and f.path = new.path and not f.is_locked
  ) then return new; end if;
  raise exception 'File % is read-only', new.path;
end $$;
create trigger writable_only before insert or update on attempt_files for each row execute function check_writable();

create table snapshots (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references attempts on delete cascade,
  reason text not null check (reason in ('pause','run','submit','restore')),
  files jsonb not null, results jsonb, created_at timestamptz not null default now()
);
create table submissions (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references attempts on delete cascade,
  score int not null, solved boolean not null, seconds_taken int not null,
  files jsonb not null, results jsonb not null, created_at timestamptz not null default now()
);
create table chat_messages (
  id bigint generated always as identity primary key,
  attempt_id uuid not null references attempts on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null, created_at timestamptz not null default now()
);

-- Security. Students read their own rows. All student writes go through our server.
do $$ declare t text; begin
  foreach t in array array['profiles','challenges','challenge_files','tests','hints','attempts','attempt_files','snapshots','submissions','chat_messages'] loop
    execute format('alter table %I enable row level security', t);
  end loop;
  foreach t in array array['challenges','challenge_files','tests','hints'] loop
    execute format('create policy admin_all on %I for all to authenticated using (is_admin()) with check (is_admin())', t);
  end loop;
  foreach t in array array['attempt_files','snapshots','submissions','chat_messages'] loop
    execute format('create policy own_read on %I for select to authenticated using (exists (select 1 from attempts a where a.id = attempt_id and a.user_id = auth.uid()))', t);
  end loop;
end $$;
create policy own_profile on profiles for select to authenticated using (id = auth.uid());
create policy own_attempts on attempts for select to authenticated using (user_id = auth.uid());
create policy read_published on challenges for select to authenticated using (published);
create policy read_files on challenge_files for select to authenticated
  using (exists (select 1 from challenges c where c.id = challenge_id and c.published));
-- tests and hints have no student policy, so hidden tests cannot be read from the browser.

grant usage on schema public to authenticated, service_role;

grant select on
  profiles, challenges, challenge_files, tests, hints, attempts,
  attempt_files, snapshots, submissions, chat_messages
to authenticated;

-- For the admin panel. Security rules still allow only admins.
grant insert, update, delete on
  challenges, challenge_files, tests, hints
to authenticated;

-- For our server
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

notify pgrst, 'reload schema';