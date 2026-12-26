"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState, type CSSProperties } from "react";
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

function SubmitButtons({ message }: { message?: string }) {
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
      <motion.button name="intent" value="login" disabled={pending}
        whileHover={hover} whileTap={tap} transition={transition}
        className="btn gap-2 disabled:cursor-not-allowed disabled:opacity-60">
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
        className="field font-semibold disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? "Please wait..." : "Create account"}
      </motion.button>
    </>
  );
}

export default function LoginForm({ redirectTo, message }: { redirectTo: string | null; message?: string }) {
  const [showPassword, setShowPassword] = useState(false);
  const reducedMotion = useReducedMotion();
  const focusStyle = {
    "--motion-focus-duration": `${motionTiming.focus.duration * 1000}ms`,
  } as CSSProperties;

  return (
    <main style={focusStyle}
      className="relative mx-auto flex min-h-[calc(100dvh-1px)] max-w-5xl items-center justify-center px-4 py-12 sm:px-6">
      <LoginSignature />
      <motion.section
        initial={reducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : motionTiming.card.duration, ease: motionTiming.card.ease }}
        className="relative z-10 w-full max-w-md rounded-lg border border-line bg-panel p-6 shadow-md sm:p-8">
        <motion.div key={message ?? "idle"}
          animate={message && !reducedMotion ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
          transition={{ duration: reducedMotion ? 0 : motionTiming.shake.duration }}>
          <div className="text-center">
            <h1 className="font-head text-5xl font-extrabold text-ink">Mendloop</h1>
            <p className="mt-3 text-mute">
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
              <p role="alert" className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
                {message}
              </p>
            )}
            <SubmitButtons message={message} />
          </form>
        </motion.div>
      </motion.section>
    </main>
  );
}
