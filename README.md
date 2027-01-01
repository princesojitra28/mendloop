# Mendloop

**Read code. Find bugs. Prove fixes.**

Mendloop is a hands-on way to get better at debugging. Instead of writing code from scratch, you step into real mini-projects with real bugs, figure out what went wrong, fix it, and prove your solution works.

---

## Why Use Mendloop?

In real life, developers spend more time **reading and fixing existing code** than starting from a blank file. Mendloop gives you a safe, focused place to practice that skill—with instant feedback and a tutor that guides you without spoiling the answer.

---

## What You Can Do

- **Debug Real Code** — Explore multi-file challenges in a built-in code editor (the same editor used in VS Code).
- **Test Your Fix** — Run checks as you go, use the scratch playground to try ideas, and submit when you're ready to test against hidden checks.
- **Ask the AI Tutor** — Stuck on a bug? Ask for a hint. The tutor explains the problem and asks helpful questions—without giving away the final code.
- **Save Your Progress & Rewind** — Every run and pause is saved automatically, so you can compare earlier versions and roll back anytime.
- **Track Your Growth** — See how many challenges you've attempted and solved, check your best scores, and review past submissions.
- **Connect With Friends** — Pick a username, find other learners, add friends, and check out public profiles.

---

## How It Works

1. **Create an account** and choose your username.
2. **Pick a challenge** by difficulty, language, or skill.
3. **Read the files**, find the reported bugs, and edit the unlocked files.
4. **Run checks** to verify your fix and ask the AI tutor if you get stuck.
5. **Submit** to see your score and save it to your progress.

---

## Built With

- **Next.js & React** for a fast, modern web app
- **Monaco Editor** for the coding workspace
- **Supabase** for accounts, profiles, progress, and challenges
- **Groq AI** for the hint-based debugging tutor
- **Docker** to safely run challenge code locally

---

## Quick Start (Run Locally)

### What You Need
- Node.js 20 or newer
- A free [Supabase](https://supabase.com) project
- A [Groq](https://console.groq.com) API key (for the AI tutor)
- Docker Desktop (to run checks and the playground locally)

### Steps
1. **Set up your database** in Supabase → **SQL Editor** by running `supabase/schema.sql`, `supabase/seed.sql`, and the other SQL files in `supabase/`.
2. **Add your keys** by copying `.env.local.example` to `.env.local` and pasting in your Supabase URL, keys, and Groq API key.
3. **Pull the runner image:**
   ```bash
   docker pull node:22-alpine
   ```
4. **Start the app:**
   ```bash
   npm install
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) and sign up.

---

## Deploy on Render

This project includes [render.yaml](render.yaml) so you can deploy directly from GitHub:

1. Open [dashboard.render.com](https://dashboard.render.com) → **New +** → **Blueprint** and select this repo.
2. Add your environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GROQ_API_KEY`).
3. Add your live Render URL under **Supabase → Authentication → URL Configuration**.

> **Heads up:** Running student code uses Docker locally, which Render's free Node.js server doesn't include. Everything else works live on Render right away; to run checks and submit online, connect [lib/runner.ts](lib/runner.ts) to an external code-runner service (like Piston, Judge0, or E2B).
