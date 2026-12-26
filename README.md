# Mendloop, Phase 1: database, login and challenge list

## Set up (once)
1. Install Node.js 20 or newer.
2. Create a free project at supabase.com.
3. In Supabase, open SQL Editor. Run all of `supabase/schema.sql`, then all of `supabase/seed.sql`.
4. For easy testing, open Authentication > Sign In / Providers > Email and turn off "Confirm email".
5. Copy `.env.local.example` to `.env.local`. Paste in your Project URL and anon (or publishable) key.

## Run
    npm install
    npm run dev
Open http://localhost:3000

## Test
- Create an account. You should see three challenges.
- Try the search box and each filter, then Clear.
- Click View Challenge.
- Log out, then open /challenges. You should be sent to the login page.

## Make yourself an admin (used in Phase 6)
    update profiles set role = 'admin'
    where id = (select id from auth.users where email = 'you@example.com');
