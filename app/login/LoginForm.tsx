"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { authenticate } from "./actions";

function SubmitButtons() {
  const { pending } = useFormStatus();
  return (
    <>
      <button name="intent" value="login" disabled={pending} className="btn disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? "Logging in..." : "Log in"}
      </button>
      <button name="intent" value="signup" disabled={pending} className="field font-semibold disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? "Please wait..." : "Create account"}
      </button>
    </>
  );
}

export default function LoginForm({ redirectTo, message }: { redirectTo: string | null; message?: string }) {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-1px)] max-w-md items-center px-4 py-12 sm:px-6">
      <section className="w-full rounded-lg border border-line bg-panel p-6 shadow-md sm:p-8">
        <div className="text-center">
          <h1 className="font-head text-5xl font-extrabold text-ink">Mendloop</h1>
          <p className="mt-3 text-mute">Read the code. Find the bug. Prove the fix.</p>
        </div>
        <form action={authenticate} className="mt-8 grid gap-4">
          {redirectTo && <input type="hidden" name="next" value={redirectTo} />}
          <label className="grid gap-1 text-sm font-semibold text-ink">
            Email
            <input name="email" type="email" required autoComplete="email" className="field font-normal" />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-ink">
            Password
            <span className="relative">
              <input name="password" type={showPassword ? "text" : "password"} required minLength={6}
                autoComplete="current-password" className="field w-full pr-20 font-normal" />
              <button type="button" onClick={() => setShowPassword((shown) => !shown)}
                aria-pressed={showPassword} className="absolute inset-y-0 right-2 my-auto rounded-md px-2 py-1 text-sm font-semibold text-accent hover:bg-bg">
                {showPassword ? "Hide" : "Show"}
              </button>
            </span>
          </label>
          {message && (
            <p role="alert" className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
              {message}
            </p>
          )}
          <SubmitButtons />
        </form>
      </section>
    </main>
  );
}
