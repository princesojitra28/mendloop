"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useActionState, useEffect, useRef, useState, type CSSProperties } from "react";
import { useFormStatus } from "react-dom";
import { motionTiming } from "@/lib/motion";
import { isValidUsername, normalizeUsername } from "@/lib/username";
import LoginSignature from "../login/LoginSignature";
import { checkUsernameAvailability, signup, type SignupState } from "./actions";

const initialState: SignupState = {
  values: {
    firstName: "",
    lastName: "",
    email: "",
    username: "",
    learningPurpose: "",
    skillLevel: "",
    organization: "",
  },
  errors: {},
};

function Spinner() {
  const reducedMotion = useReducedMotion();
  return (
    <motion.span aria-hidden="true"
      animate={reducedMotion ? undefined : { rotate: 360 }}
      transition={reducedMotion ? undefined : {
        duration: motionTiming.spinner.duration,
        ease: "linear",
        repeat: Infinity,
      }}
      className="h-4 w-4 rounded-full border-2 border-current border-r-transparent" />
  );
}

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending || disabled}
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#17213a] px-5 py-3 font-semibold text-white shadow-sm hover:-translate-y-px hover:bg-[#0f1729] disabled:cursor-not-allowed disabled:opacity-60">
      {pending ? <><Spinner /> Creating account...</> : "Create account"}
    </button>
  );
}

function Error({ id, message }: { id: string; message?: string }) {
  return message ? <span id={id} className="text-sm font-normal text-rose-600">{message}</span> : null;
}

export default function SignupForm() {
  const [state, action] = useActionState(signup, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [username, setUsername] = useState(state.values.username);
  const [usernameStatus, setUsernameStatus] = useState<"idle" | "checking" | "available" | "taken" | "invalid" | "error">("idle");
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const reducedMotion = useReducedMotion();
  const focusStyle = {
    "--motion-focus-duration": `${motionTiming.focus.duration * 1000}ms`,
  } as CSSProperties;

  useEffect(() => {
    if (state.errors.email !== "This email is already used. Please log in instead.") return;
    if (passwordRef.current) passwordRef.current.value = "";
    if (confirmRef.current) {
      confirmRef.current.value = "";
      confirmRef.current.setCustomValidity("");
    }
  }, [state.errors.email]);

  useEffect(() => {
    setUsername(state.values.username);
  }, [state.values.username]);

  useEffect(() => {
    const normalized = normalizeUsername(username);
    if (!normalized) {
      setUsernameStatus("idle");
      return;
    }
    if (!isValidUsername(normalized)) {
      setUsernameStatus("invalid");
      return;
    }
    setUsernameStatus("checking");
    const timer = setTimeout(async () => {
      const result = await checkUsernameAvailability(normalized);
      setUsernameStatus(result.error ? "error" : result.available ? "available" : "taken");
    }, 350);
    return () => clearTimeout(timer);
  }, [username]);

  function matchPasswords(confirm: HTMLInputElement) {
    confirm.setCustomValidity(confirm.value === passwordRef.current?.value ? "" : "Passwords do not match.");
  }

  return (
    <main style={focusStyle} className="relative min-h-dvh overflow-x-hidden bg-[#dff3ff]">
      <LoginSignature />
      <div className="relative z-10 flex min-h-dvh flex-col px-4 py-5 sm:px-6 sm:py-7">
        <Link href="/login"
          className="inline-flex w-fit items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#17213a] hover:bg-white/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2849c7]">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="2">
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back to login
        </Link>

        <div className="flex flex-1 items-center justify-center py-8 sm:py-12">
          <motion.section
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0 : motionTiming.card.duration, ease: motionTiming.card.ease }}
            className="w-full max-w-[620px] rounded-[2rem] border border-white/80 bg-gradient-to-b from-[#e7f6ff] to-white p-6 shadow-[0_22px_70px_rgba(41,93,124,.18)] sm:p-9">
            <div className="text-center">
              <span aria-hidden="true"
                className="mx-auto grid size-16 place-items-center rounded-2xl border border-white bg-white/80 text-[#17213a] shadow-[0_8px_24px_rgba(41,93,124,.14)]">
                <svg viewBox="0 0 24 24" className="size-8 fill-none stroke-current" strokeWidth="1.8">
                  <path d="M8 5H5a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h3" />
                  <path d="M16 5h3a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-3" />
                  <path d="m9 9-3 3 3 3M15 9l3 3-3 3" />
                </svg>
              </span>
              <h1 className="mt-5 font-head text-3xl font-extrabold text-[#17213a] sm:text-4xl">Create your Mendloop account</h1>
              <p className="mt-3 text-base leading-7 text-[#56617a]">Read the code. Find the bug. Prove the fix.</p>
            </div>

            {state.success && (
              <p role="status" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
                {state.message}
              </p>
            )}
            {state.message && !state.success && (
              <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                {state.message}
              </p>
            )}

            <form action={action} className="mt-8 grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-2 text-sm font-semibold text-[#17213a]">
                  First name
                  <input name="firstName" required maxLength={50} autoComplete="given-name"
                    defaultValue={state.values.firstName} aria-invalid={Boolean(state.errors.firstName)}
                    aria-describedby={state.errors.firstName ? "first-name-error" : undefined}
                    className="field w-full rounded-xl py-3 font-normal" />
                  <Error id="first-name-error" message={state.errors.firstName} />
                </label>
                <label className="grid gap-2 text-sm font-semibold text-[#17213a]">
                  Last name
                  <input name="lastName" required maxLength={50} autoComplete="family-name"
                    defaultValue={state.values.lastName} aria-invalid={Boolean(state.errors.lastName)}
                    aria-describedby={state.errors.lastName ? "last-name-error" : undefined}
                    className="field w-full rounded-xl py-3 font-normal" />
                  <Error id="last-name-error" message={state.errors.lastName} />
                </label>
              </div>

              <label className="grid gap-2 text-sm font-semibold text-[#17213a]">
                Username
                <input name="username" required minLength={3} maxLength={20} autoComplete="username"
                  value={username}
                  onChange={(event) => setUsername(normalizeUsername(event.currentTarget.value))}
                  aria-invalid={Boolean(state.errors.username) || usernameStatus === "taken" || usernameStatus === "invalid"}
                  aria-describedby="username-status"
                  className="field w-full rounded-xl py-3 font-normal" />
                <span id="username-status" role="status" className={`text-sm font-normal ${
                  usernameStatus === "available" ? "text-emerald-700"
                    : usernameStatus === "taken" || usernameStatus === "invalid" || usernameStatus === "error" ? "text-rose-600"
                      : "text-[#56617a]"
                }`}>
                  {state.errors.username
                    ?? (usernameStatus === "checking" ? "Checking..."
                      : usernameStatus === "available" ? "Available"
                        : usernameStatus === "taken" ? "This username is taken."
                          : usernameStatus === "invalid" ? "Use 3-20 lowercase letters, numbers or underscores, starting with a letter."
                            : usernameStatus === "error" ? "Could not check username. Try again."
                              : "3-20 characters: letters, numbers or underscores.")}
                </span>
              </label>

              <label className="grid gap-2 text-sm font-semibold text-[#17213a]">
                Email
                <input name="email" type="email" required autoComplete="email"
                  defaultValue={state.values.email} aria-invalid={Boolean(state.errors.email)}
                  aria-describedby={state.errors.email ? "email-error" : undefined}
                  className="field w-full rounded-xl py-3 font-normal" />
                <Error id="email-error" message={state.errors.email} />
                {state.errors.email === "This email is already used. Please log in instead." && (
                  <Link href="/login" className="w-fit text-sm font-semibold text-[#2849c7] hover:underline">
                    Log in
                  </Link>
                )}
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-2 text-sm font-semibold text-[#17213a]">
                  Password
                  <span className="relative">
                    <input ref={passwordRef} name="password" type={showPassword ? "text" : "password"} required minLength={8}
                      autoComplete="new-password"
                      onInput={() => { if (confirmRef.current) matchPasswords(confirmRef.current); }}
                      className="field w-full rounded-xl py-3 pr-20 font-normal" />
                    <button type="button" onClick={() => setShowPassword((shown) => !shown)}
                      aria-pressed={showPassword}
                      className="absolute inset-y-0 right-2 my-auto rounded-lg px-2 py-1 text-sm font-semibold text-[#2849c7] hover:bg-[#dcecf7]">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span key={showPassword ? "hide" : "show"}
                          initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }}
                          exit={reducedMotion ? undefined : { opacity: 0 }}
                          transition={{ duration: reducedMotion ? 0 : motionTiming.success.duration }}>
                          {showPassword ? "Hide" : "Show"}
                        </motion.span>
                      </AnimatePresence>
                    </button>
                  </span>
                  <Error id="password-error" message={state.errors.password} />
                </label>
                <label className="grid gap-2 text-sm font-semibold text-[#17213a]">
                  Confirm password
                  <span className="relative">
                    <input ref={confirmRef} name="confirmPassword" type={showConfirm ? "text" : "password"} required minLength={8}
                      autoComplete="new-password" onInput={(event) => matchPasswords(event.currentTarget)}
                      className="field w-full rounded-xl py-3 pr-20 font-normal" />
                    <button type="button" onClick={() => setShowConfirm((shown) => !shown)}
                      aria-pressed={showConfirm}
                      className="absolute inset-y-0 right-2 my-auto rounded-lg px-2 py-1 text-sm font-semibold text-[#2849c7] hover:bg-[#dcecf7]">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span key={showConfirm ? "hide" : "show"}
                          initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }}
                          exit={reducedMotion ? undefined : { opacity: 0 }}
                          transition={{ duration: reducedMotion ? 0 : motionTiming.success.duration }}>
                          {showConfirm ? "Hide" : "Show"}
                        </motion.span>
                      </AnimatePresence>
                    </button>
                  </span>
                  <Error id="confirm-password-error" message={state.errors.confirmPassword} />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-2 text-sm font-semibold text-[#17213a]">
                  Learning purpose
                  <select name="learningPurpose" required defaultValue={state.values.learningPurpose}
                    aria-invalid={Boolean(state.errors.learningPurpose)}
                    className="field w-full rounded-xl py-3 font-normal">
                    <option value="">Choose a purpose</option>
                    <option value="college">College</option>
                    <option value="job interviews">Job interviews</option>
                    <option value="self-learning">Self-learning</option>
                    <option value="other">Other</option>
                  </select>
                  <Error id="purpose-error" message={state.errors.learningPurpose} />
                </label>
                <label className="grid gap-2 text-sm font-semibold text-[#17213a]">
                  Skill level
                  <select name="skillLevel" required defaultValue={state.values.skillLevel}
                    aria-invalid={Boolean(state.errors.skillLevel)}
                    className="field w-full rounded-xl py-3 font-normal">
                    <option value="">Choose a level</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                  <Error id="level-error" message={state.errors.skillLevel} />
                </label>
              </div>

              <label className="grid gap-2 text-sm font-semibold text-[#17213a]">
                College or company <span className="font-normal text-[#56617a]">(optional)</span>
                <input name="organization" maxLength={100} autoComplete="organization"
                  defaultValue={state.values.organization} aria-invalid={Boolean(state.errors.organization)}
                  className="field w-full rounded-xl py-3 font-normal" />
                <Error id="organization-error" message={state.errors.organization} />
              </label>

              <SubmitButton disabled={usernameStatus === "checking" || usernameStatus === "taken" || usernameStatus === "invalid"} />
            </form>
          </motion.section>
        </div>
      </div>
    </main>
  );
}
