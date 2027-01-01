# Mendloop

Read unfamiliar code, find bugs, and prove fixes with automated tests.

## Tech Stack
- **Frontend & Backend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS
- **Code Editor:** Monaco Editor (`@monaco-editor/react`)
- **Animations:** GSAP & Motion
- **Database & Auth:** Supabase (PostgreSQL + Auth + RLS)
- **AI Tutor:** Groq API (defaults to `openai/gpt-oss-120b`)
- **Local Code Runner:** Docker (`node:22-alpine`)

## Prerequisites
- Node.js 20 or newer
- A free [Supabase](https://supabase.com) project
- A [Groq](https://console.groq.com) API key (for the AI debugging tutor)
- Docker Desktop (required locally for **Run Checks**, **Submit**, and **Scratch Playground**)

## Local Setup
1. **Set up Supabase:**
   - Open **SQL Editor** in your Supabase dashboard and run `supabase/schema.sql`, then `supabase/seed.sql`.
   - Run the additional SQL files for the features you use (`phase2.sql`, `phase3.sql`, `phase6.sql`, `signup.sql`, `profile.sql`, `open_challenge.sql`, `friends.sql`, `friends_fix.sql`).
   - *(Optional for local testing)* In **Authentication → Sign In / Providers → Email**, turn off **Confirm email**.
2. **Configure environment variables:**
   - Copy `.env.local.example` to `.env.local` and fill in your values:
     ```env
     NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-or-publishable-key
     SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
     GROQ_API_KEY=your-groq-api-key
     # Optional (defaults to openai/gpt-oss-120b)
     # GROQ_MODEL=openai/gpt-oss-120b
     ```
3. **Pull the runner image (for code execution):**
   ```bash
   docker pull node:22-alpine
   ```
4. **Install and run:**
   ```bash
   npm install
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Tests
Run the sandbox runner test (requires Docker Desktop running):
```bash
npm run test:runner
```

## Admin Management (Supabase SQL Editor)
Make a user an admin:
```sql
update profiles
set role = 'admin'
where id = (
  select id from auth.users where email = 'you@example.com'
);
```

List all admins:
```sql
select u.email, p.username, p.role
from profiles p
join auth.users u on u.id = p.id
where p.role = 'admin';
```

## Deploy to Render
This repo includes [render.yaml](render.yaml) for one-click Blueprint deployment.

1. Go to [dashboard.render.com](https://dashboard.render.com) → **New +** → **Blueprint** and connect this repository.
2. Set the required environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `GROQ_API_KEY`
   - `GROQ_MODEL` (optional, defaults to `openai/gpt-oss-120b`)
3. In **Supabase → Authentication → URL Configuration**, set your Render URL as **Site URL** and add `https://<your-app>.onrender.com/**` to **Redirect URLs**.

> **Note:** `lib/runner.ts` uses Docker (`docker run node:22-alpine`) to safely isolate untrusted student code. Render's native Node.js runtime does not include Docker, so **Run Checks**, **Submit**, and **Scratch Playground** will not work on Render until `lib/runner.ts` is connected to an external sandbox API (e.g., Piston, Judge0, or E2B).
