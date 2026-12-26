"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from "react";
import { useFormStatus } from "react-dom";
import { motionTiming } from "@/lib/motion";
import { authenticate } from "./actions";
import LoginSignature from "./LoginSignature";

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

function SubmitButtons({ message, loginButtonRef }: { message?: string; loginButtonRef: RefObject<HTMLButtonElement | null> }) {
  const { pending } = useFormStatus();
  const reducedMotion = useReducedMotion();
  const [wasPending, setWasPending] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (pending) {
      setWasPending(true);
      setSuccess(false);
    } else if (wasPending && !message) {
      setSuccess(true);
    }
  }, [pending, wasPending, message]);

  const hover = reducedMotion ? undefined : { y: -2 };
  const tap = reducedMotion ? undefined : { scale: 0.98 };
  const transition = {
    duration: reducedMotion ? 0 : motionTiming.button.duration,
    ease: motionTiming.button.ease,
  };

  return (
    <>
      <motion.button ref={loginButtonRef} name="intent" value="login" disabled={pending}
        whileHover={hover} whileTap={tap} transition={transition}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#17213a] px-5 py-3 font-semibold text-white shadow-sm hover:-translate-y-px hover:bg-[#0f1729] disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? <><Spinner /> Logging in...</> : success ? (
          <motion.span initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reducedMotion ? 0 : motionTiming.success.duration }}
            className="flex items-center gap-2 text-emerald-50">
            <span aria-hidden="true">✓</span> Success
          </motion.span>
        ) : "Log in"}
      </motion.button>
      <motion.button name="intent" value="signup" disabled={pending}
        whileHover={hover} whileTap={tap} transition={transition}
        className="min-h-12 rounded-xl border border-[#c8d9e8] bg-[#eaf4fb] px-5 py-3 font-semibold text-[#17213a] shadow-sm hover:-translate-y-px hover:bg-[#dcecf7] disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? "Please wait..." : "Create account"}
      </motion.button>
    </>
  );
}

export default function LoginForm({ redirectTo, message }: { redirectTo: string | null; message?: string }) {
  const [showPassword, setShowPassword] = useState(false);
  const reducedMotion = useReducedMotion();
  const loginButtonRef = useRef<HTMLButtonElement>(null);
  const focusStyle = {
    "--motion-focus-duration": `${motionTiming.focus.duration * 1000}ms`,
  } as CSSProperties;

  function submitWithLogin(event: KeyboardEvent<HTMLFormElement>) {
    if (
      event.key !== "Enter" ||
      event.nativeEvent.isComposing ||
      !(event.target instanceof HTMLInputElement)
    ) return;

    event.preventDefault();
    event.currentTarget.requestSubmit(loginButtonRef.current);
  }

  return (
    <main style={focusStyle} className="relative min-h-dvh overflow-x-hidden bg-[#dff3ff]">
      <LoginSignature />
      <div className="relative z-10 flex min-h-dvh flex-col px-4 py-5 sm:px-6 sm:py-7">
        <a href="/"
          className="inline-flex w-fit items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#17213a] hover:bg-white/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2849c7]">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="2">
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back to home
        </a>

        <div className="flex flex-1 items-center justify-center py-8 sm:py-12">
          <motion.section
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0 : motionTiming.card.duration, ease: motionTiming.card.ease }}
            className="w-full max-w-[470px] rounded-[2rem] border border-white/80 bg-gradient-to-b from-[#e7f6ff] to-white p-6 shadow-[0_22px_70px_rgba(41,93,124,.18)] sm:p-9">
            <motion.div key={message ?? "idle"}
              animate={message && !reducedMotion ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
              transition={{ duration: reducedMotion ? 0 : motionTiming.shake.duration }}>
              <div className="text-center">
                <span aria-hidden="true"
                  className="mx-auto grid size-16 place-items-center rounded-2xl border border-white bg-white/80 text-[#17213a] shadow-[0_8px_24px_rgba(41,93,124,.14)]">
                  <svg viewBox="0 0 24 24" className="size-8 fill-none stroke-current" strokeWidth="1.8">
                    <path d="M8 5H5a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h3" />
                    <path d="M16 5h3a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-3" />
                    <path d="m9 9-3 3 3 3M15 9l3 3-3 3" />
                  </svg>
                </span>
                <h1 className="mt-5 font-head text-3xl font-extrabold text-[#17213a] sm:text-4xl">Welcome to Mendloop</h1>
                <p className="mt-3 text-base leading-7 text-[#56617a]">
                  {["Read the code.", "Find the bug.", "Prove the fix."].map((sentence, index) => (
                    <motion.span key={sentence}
                      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reducedMotion ? 0 : motionTiming.tagline.duration,
                        delay: reducedMotion ? 0 : index * motionTiming.tagline.stagger,
                        ease: motionTiming.tagline.ease,
                      }}
                      className="inline-block">
                      {sentence}{index < 2 ? " " : ""}
                    </motion.span>
                  ))}
                </p>
              </div>

              <form action={authenticate} onKeyDown={submitWithLogin} className="mt-8 grid gap-4">
                {redirectTo && <input type="hidden" name="next" value={redirectTo} />}
                <label className="grid gap-2 text-sm font-semibold text-[#17213a]">
                  Email
                  <span className="relative">
                    <svg aria-hidden="true" viewBox="0 0 24 24"
                      className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 fill-none stroke-[#56617a]" strokeWidth="1.8">
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m4 7 8 6 8-6" />
                    </svg>
                    <input name="email" type="email" required autoComplete="email"
                      className="field w-full rounded-xl py-3 pl-12 pr-4 font-normal" />
                  </span>
                </label>
                <label className="grid gap-2 text-sm font-semibold text-[#17213a]">
                  Password
                  <span className="relative">
                    <svg aria-hidden="true" viewBox="0 0 24 24"
                      className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 fill-none stroke-[#56617a]" strokeWidth="1.8">
                      <rect x="5" y="10" width="14" height="11" rx="2" />
                      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                    </svg>
                    <input name="password" type={showPassword ? "text" : "password"} required minLength={6}
                      autoComplete="current-password" className="field w-full rounded-xl py-3 pl-12 pr-20 font-normal" />
                    <button type="button" onClick={() => setShowPassword((shown) => !shown)}
                      aria-pressed={showPassword}
                      className="absolute inset-y-0 right-2 my-auto rounded-lg px-2 py-1 text-sm font-semibold text-[#2849c7] hover:bg-[#dcecf7]">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span key={showPassword ? "hide" : "show"}
                          initial={reducedMotion ? false : { opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={reducedMotion ? undefined : { opacity: 0 }}
                          transition={{ duration: reducedMotion ? 0 : motionTiming.success.duration }}>
                          {showPassword ? "Hide" : "Show"}
                        </motion.span>
                      </AnimatePresence>
                    </button>
                  </span>
                </label>
                {message && (
                  <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
                    {message}
                  </p>
                )}
                <SubmitButtons message={message} loginButtonRef={loginButtonRef} />
              </form>
            </motion.div>
          </motion.section>
        </div>
      </div>
    </main>
  );
}
