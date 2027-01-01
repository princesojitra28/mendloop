-- Indexes for foreign keys and common filters/sorts.
-- Safe to run more than once in Supabase SQL Editor.

create index if not exists idx_attempts_user_id on public.attempts (user_id);
create index if not exists idx_attempts_challenge_id on public.attempts (challenge_id);
create index if not exists idx_submissions_attempt_id on public.submissions (attempt_id);
create index if not exists idx_attempt_files_attempt_id on public.attempt_files (attempt_id);
create index if not exists idx_snapshots_attempt_created on public.snapshots (attempt_id, created_at desc);
create index if not exists idx_chat_messages_attempt_id on public.chat_messages (attempt_id, id desc);
create index if not exists idx_challenge_files_challenge_id on public.challenge_files (challenge_id);
create index if not exists idx_tests_challenge_id on public.tests (challenge_id);
create index if not exists idx_challenges_published_created on public.challenges (published, created_at);
