"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTiming } from "@/lib/motion";

const recipientEmail = "princesojitra75@gmail.com";

function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 22 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{
        duration: reducedMotion ? 0 : motionTiming.card.duration,
        delay: reducedMotion ? 0 : delay,
        ease: motionTiming.card.ease,
      }}
      className={className}>
      {children}
    </motion.div>
  );
}

function Logo() {
  return (
    <span className="inline-flex items-center gap-2 font-head text-xl font-extrabold text-ink">
      <span aria-hidden="true" className="grid size-8 place-items-center rounded-lg bg-accent text-white">
        <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current" strokeWidth="2">
          <path d="M8 6H5a3 3 0 0 0-3 3v6a3 3 0 0 0 3 3h3" />
          <path d="M16 6h3a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-3" />
          <path d="m9 9-3 3 3 3M15 9l3 3-3 3" />
        </svg>
      </span>
      Mendloop
    </span>
  );
}

function LandingNav() {
  const links = [
    ["What is it", "#what-is-it"],
    ["How it works", "#how-it-works"],
    ["Features", "#features"],
    ["Contact", "#contact"],
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" aria-label="Mendloop home" className="mr-auto">
          <Logo />
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {links.map(([label, href]) => (
            <Link key={href} href={href} className="rounded-md px-3 py-2 text-sm font-semibold text-ink hover:bg-panel hover:text-accent">
              {label}
            </Link>
          ))}
        </nav>
        <Link href="/login" className="hidden rounded-md px-3 py-2 text-sm font-semibold text-ink hover:bg-panel sm:inline-flex">
          Log in
        </Link>
        <Link href="/challenges" className="btn hidden sm:inline-flex">
          Start practicing
        </Link>
        <details className="relative md:hidden">
          <summary className="cursor-pointer list-none rounded-md border border-line bg-panel px-3 py-2 text-sm font-semibold text-ink">
            Menu
          </summary>
          <div className="absolute right-0 top-[calc(100%+0.5rem)] w-52 rounded-lg border border-line bg-panel p-2 shadow-md">
            {links.map(([label, href]) => (
              <Link key={href} href={href} className="block rounded-md px-3 py-2 text-sm font-semibold text-ink hover:bg-bg">
                {label}
              </Link>
            ))}
            <Link href="/login" className="block rounded-md px-3 py-2 text-sm font-semibold text-ink hover:bg-bg">
              Log in
            </Link>
            <Link href="/challenges" className="mt-1 block rounded-md bg-accent px-3 py-2 text-center text-sm font-semibold text-white">
              Start practicing
            </Link>
          </div>
        </details>
      </div>
    </header>
  );
}

function HeroVisual() {
  const reducedMotion = useReducedMotion();
  const fixedLine = "items.reduce((sum, i) => sum + i.price, 0)";
  const buggyLine = "items.map(i => i.price)";
  const [phase, setPhase] = useState<"buggy" | "typing" | "fixed">("buggy");
  const [typedLine, setTypedLine] = useState(buggyLine);

  useEffect(() => {
    if (phase !== "typing") return;
    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setTypedLine(fixedLine.slice(0, index));
      if (index >= fixedLine.length) {
        window.clearInterval(timer);
        setPhase("fixed");
      }
    }, reducedMotion ? 0 : 28);
    return () => window.clearInterval(timer);
  }, [fixedLine, phase, reducedMotion]);

  function fixBug() {
    if (phase === "typing") return;
    if (reducedMotion) {
      setTypedLine(fixedLine);
      setPhase("fixed");
      return;
    }
    setTypedLine("");
    setPhase("typing");
  }

  function resetDemo() {
    setPhase("buggy");
    setTypedLine(buggyLine);
  }

  const fixed = phase === "fixed";

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 26, rotate: 1 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ duration: reducedMotion ? 0 : motionTiming.card.duration, delay: reducedMotion ? 0 : 0.12, ease: motionTiming.card.ease }}
      className="min-w-0">
      <div className="overflow-hidden rounded-2xl border border-[#34405e] bg-[#10182c] shadow-[0_24px_70px_rgba(23,33,58,.24)]">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-[#ff6b6b]" />
            <span className="size-2.5 rounded-full bg-[#ffd166]" />
            <span className="size-2.5 rounded-full bg-[#64d8a3]" />
          </div>
          <span className="font-mono text-xs text-slate-400">total.js</span>
          <span className="rounded-full border border-white/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Demo</span>
        </div>

        <div className="grid min-w-0 gap-0 sm:grid-cols-[1fr_170px]">
          <div className="min-w-0 border-b border-white/10 p-4 sm:border-b-0 sm:border-r sm:p-5">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Code</p>
            <pre className="min-h-[190px] whitespace-pre-wrap break-words font-mono text-[clamp(.72rem,1.6vw,.9rem)] leading-7 text-slate-200">
              <span>{"function total(items) {\n"}</span>
              <span>{"  return "}</span>
              <motion.span
                animate={fixed ? { color: "#64d8a3", backgroundColor: "rgba(100,216,163,.10)" } : { color: "#ff8a8a", backgroundColor: "rgba(255,107,107,.10)" }}
                transition={{ duration: reducedMotion ? 0 : motionTiming.success.duration }}
                className="rounded px-1">
                {phase === "buggy" ? buggyLine : typedLine}
              </motion.span>
              {phase === "typing" && <span aria-hidden="true" className="inline-block h-4 w-px animate-pulse bg-accent align-middle" />}
              <span>{";\n}"}</span>
            </pre>
          </div>

          <div className="min-w-0 p-4 sm:p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Test result</p>
            <motion.div
              animate={fixed ? { borderColor: "#64d8a3", backgroundColor: "rgba(100,216,163,.10)" } : { borderColor: "#ff6b6b", backgroundColor: "rgba(255,107,107,.10)" }}
              transition={{ duration: reducedMotion ? 0 : motionTiming.success.duration }}
              className="mt-4 rounded-lg border p-3">
              <p className={`font-head text-sm font-extrabold ${fixed ? "text-[#64d8a3]" : "text-[#ff8a8a]"}`}>
                {fixed ? "Test passed" : "Test failed"}
              </p>
              <p className="mt-2 text-xs leading-5 text-slate-400">
                {fixed ? "Expected 30, got 30." : "Expected 30, got [10, 20]."}
              </p>
            </motion.div>
            <p aria-live="polite" className="mt-4 text-xs leading-5 text-slate-400">
              {fixed ? "The fix produces a number." : "The code returns an array."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-white/10 px-4 py-4 sm:px-5">
          <motion.button
            type="button"
            onClick={fixBug}
            disabled={phase === "typing"}
            whileHover={reducedMotion || phase === "typing" ? undefined : { y: -2 }}
            whileTap={reducedMotion ? undefined : { scale: 0.98 }}
            className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white shadow-sm disabled:cursor-wait disabled:opacity-60">
            {phase === "typing" ? "Fixing..." : "Fix the bug"}
          </motion.button>
          <button type="button" onClick={resetDemo} className="rounded-md border border-white/15 px-4 py-2 text-sm font-semibold text-slate-300 hover:border-white/30 hover:text-white">
            Reset
          </button>
          <span className="ml-auto text-xs text-slate-500">Scripted demo · no test runner call</span>
        </div>
      </div>
    </motion.div>
  );
}

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent">{eyebrow}</p>
      <h2 className="mt-3 font-head text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">{title}</h2>
      {description && <p className="mt-5 text-lg leading-8 text-mute">{description}</p>}
    </div>
  );
}

function ContactForm() {
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [notice, setNotice] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const nextErrors: { name?: string; email?: string; message?: string } = {};

    if (!name) nextErrors.name = "Enter your name.";
    if (!email) nextErrors.email = "Enter your email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = "Enter a valid email address.";
    if (!message) nextErrors.message = "Enter a message.";

    setErrors(nextErrors);
    setNotice("");
    if (Object.keys(nextErrors).length) return;

    const subject = `Mendloop contact from ${name}`;
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    setNotice("Your email app should open. Review and send the message there.");
    window.location.href = `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form noValidate onSubmit={submit} className="rounded-2xl border border-line bg-panel p-6 shadow-md sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Name
          <input name="name" type="text" autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined}
            className="field" />
          {errors.name && <span id="name-error" className="text-sm font-normal text-rose-600">{errors.name}</span>}
        </label>
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Email
          <input name="email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined}
            className="field" />
          {errors.email && <span id="email-error" className="text-sm font-normal text-rose-600">{errors.email}</span>}
        </label>
      </div>
      <label className="mt-5 grid gap-2 text-sm font-semibold text-ink">
        Message
        <textarea name="message" rows={6} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "message-error" : undefined}
          className="field resize-y" />
        {errors.message && <span id="message-error" className="text-sm font-normal text-rose-600">{errors.message}</span>}
      </label>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" className="btn">Open email app</button>
        <p className="text-sm text-mute">
          Or email <a href={`mailto:${recipientEmail}`} className="font-semibold text-accent hover:underline">{recipientEmail}</a>.
        </p>
      </div>
      <p aria-live="polite" className="mt-4 text-sm font-semibold text-ink">{notice}</p>
    </form>
  );
}

export default function LandingPage() {
  const reducedMotion = useReducedMotion();
  const helps = [
    ["Build debugging skill", "Practice noticing suspicious assumptions, broken paths, and the evidence tests reveal."],
    ["Read unfamiliar code", "Work through code written by someone else instead of relying on a familiar codebase."],
    ["Prepare for interviews", "Rehearse the reading and reasoning that debugging questions often require."],
    ["Think in real projects", "Use tests and the surrounding context to make a careful, verifiable change."],
  ];
  const steps = [
    ["Pick a challenge", "Choose a challenge and open the code workspace."],
    ["Read", "Understand the context, files, and failing behavior."],
    ["Fix", "Edit the code and keep the challenge rules in mind."],
    ["Run tests", "Use the test runner to prove whether your fix works."],
  ];
  const features = [
    ["Challenge filters", "Search challenge titles and filter the practice list to find the right task."],
    ["Test runner", "Run checks against your current code and inspect detailed results."],
    ["Submissions", "Review submitted attempts and the status of your work."],
    ["AI tutor", "Ask focused questions and receive guided hints without a direct corrected solution."],
  ];
  const faqs = [
    ["Do I need an account?", "Yes. Log in to open challenges, run checks, and keep your submissions."],
    ["Is Mendloop only for beginners?", "No. Challenges can help anyone practice code reading, debugging, and test-driven verification."],
    ["What languages are available?", "The challenge list shows each challenge's language so you can choose what you want to practice."],
    ["Does the AI tutor give the answer?", "The tutor is designed to give small hints and guiding questions without writing the corrected code."],
    ["How do I know my fix works?", "Run the challenge's tests and review the results in the test runner."],
  ];

  return (
    <div className="min-h-screen bg-bg text-ink">
      <LandingNav />
      <main>
        <section
          style={{
            backgroundImage: "radial-gradient(circle at center, rgba(23,33,58,.10) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
          className="relative overflow-hidden border-b border-line">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[0.82fr_1.18fr] lg:px-8 lg:py-20">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : motionTiming.card.duration, ease: motionTiming.card.ease }}>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent">Code comprehension practice</p>
              <h1 className="mt-4 font-head text-[clamp(2.55rem,5vw,4.6rem)] font-extrabold leading-[0.98] tracking-[-0.04em] text-ink">
                <span className="block">Read the code.</span>
                <span className="block">Find the bug.</span>
                <span className="block text-mute">Prove the fix.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-mute sm:text-lg">
                Practice reading unfamiliar code, finding bugs, and proving your fixes with tests.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <motion.span whileHover={reducedMotion ? undefined : { y: -2 }} whileTap={reducedMotion ? undefined : { scale: 0.98 }}>
                  <Link href="/challenges" className="btn px-5 py-3 text-base">Start practicing</Link>
                </motion.span>
                <Link href="#how-it-works" className="inline-flex items-center justify-center rounded-md border border-line bg-panel px-5 py-3 font-semibold text-ink hover:border-accent hover:text-accent">
                  See how it works
                </Link>
              </div>
            </motion.div>
            <HeroVisual />
          </div>
        </section>

        <section id="what-is-it" className="scroll-mt-24 border-b border-line bg-panel">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 py-24 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-32">
            <Reveal>
              <SectionHeading eyebrow="What is it" title="A practice space for reading code."
                description="Mendloop helps people practice reading unfamiliar code, finding bugs, and proving their fixes with tests." />
            </Reveal>
            <Reveal delay={0.12} className="grid gap-4 sm:grid-cols-3">
              {[
                ["01", "Read", "Follow the code and its context."],
                ["02", "Find", "Spot the bug and explain it."],
                ["03", "Prove", "Run tests and verify your fix."],
              ].map(([number, title, text]) => (
                <div key={number} className="rounded-xl border border-line bg-bg p-5">
                  <span className="font-head text-sm font-extrabold text-accent">{number}</span>
                  <h3 className="mt-6 font-head text-xl font-extrabold text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-mute">{text}</p>
                </div>
              ))}
            </Reveal>
          </div>
        </section>

        <section className="border-b border-line">
          <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
            <Reveal>
              <SectionHeading eyebrow="How it helps" title="Practice the parts of debugging that matter." />
            </Reveal>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {helps.map(([title, text], index) => (
                <Reveal key={title} delay={index * 0.08}>
                  <article className="h-full rounded-xl border border-line bg-panel p-6 shadow-sm">
                    <span className="grid size-10 place-items-center rounded-lg bg-accent/10 font-head font-extrabold text-accent">{index + 1}</span>
                    <h3 className="mt-6 font-head text-xl font-extrabold text-ink">{title}</h3>
                    <p className="mt-3 leading-7 text-mute">{text}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-24 border-b border-line bg-panel">
          <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
            <Reveal>
              <SectionHeading eyebrow="How it works" title="From challenge to verified fix." />
            </Reveal>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map(([title, text], index) => (
                <Reveal key={title} delay={index * 0.08}>
                  <article className="relative h-full rounded-xl border border-line bg-bg p-6">
                    <span className="font-head text-5xl font-extrabold text-accent/15">{index + 1}</span>
                    <h3 className="mt-5 font-head text-xl font-extrabold text-ink">{title}</h3>
                    <p className="mt-3 leading-7 text-mute">{text}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-24 border-b border-line">
          <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
            <Reveal>
              <SectionHeading eyebrow="Features" title="Tools already built into Mendloop."
                description="The landing page reflects the product that exists today—no extra promises." />
            </Reveal>
            <div className="mt-12 grid gap-5 sm:grid-cols-2">
              {features.map(([title, text], index) => (
                <Reveal key={title} delay={index * 0.08}>
                  <article className="h-full rounded-xl border border-line bg-panel p-6 shadow-sm">
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-lg bg-accent text-sm font-extrabold text-white">{index + 1}</span>
                      <h3 className="font-head text-xl font-extrabold text-ink">{title}</h3>
                    </div>
                    <p className="mt-4 leading-7 text-mute">{text}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-line bg-panel">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 py-24 sm:px-6 lg:grid-cols-[0.7fr_1.3fr] lg:px-8 lg:py-32">
            <Reveal>
              <SectionHeading eyebrow="FAQ" title="A few quick answers." />
            </Reveal>
            <Reveal delay={0.12} className="grid gap-3">
              {faqs.map(([question, answer]) => (
                <details key={question} className="group rounded-xl border border-line bg-bg p-5">
                  <summary className="cursor-pointer list-none font-head font-extrabold text-ink">
                    <span className="flex items-center justify-between gap-4">
                      {question}
                      <span aria-hidden="true" className="text-accent group-open:rotate-45">+</span>
                    </span>
                  </summary>
                  <p className="mt-3 leading-7 text-mute">{answer}</p>
                </details>
              ))}
            </Reveal>
          </div>
        </section>

        <section id="contact" className="scroll-mt-24 border-b border-line">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 py-24 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8 lg:py-32">
            <Reveal>
              <SectionHeading eyebrow="Contact us" title="Have a question or idea?"
                description="Send a message from your email app. The form prepares the draft; you review and send it." />
            </Reveal>
            <Reveal delay={0.12}>
              <ContactForm />
            </Reveal>
          </div>
        </section>

        <section className="border-b border-line bg-accent text-white">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-20 sm:px-6 lg:flex-row lg:items-center lg:px-8">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-white/70">Ready to practice?</p>
              <h2 className="mt-3 max-w-2xl font-head text-4xl font-extrabold tracking-tight sm:text-5xl">Read the code. Find the bug. Prove the fix.</h2>
            </div>
            <Link href="/challenges" className="inline-flex items-center justify-center rounded-md bg-white px-5 py-3 font-semibold text-accent shadow-md hover:-translate-y-px">
              Start practicing
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-panel">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <Logo />
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            <Link href="#what-is-it" className="text-mute hover:text-accent">What is it</Link>
            <Link href="#how-it-works" className="text-mute hover:text-accent">How it works</Link>
            <Link href="#features" className="text-mute hover:text-accent">Features</Link>
            <Link href="#contact" className="text-mute hover:text-accent">Contact</Link>
          </div>
          <p className="text-sm text-mute">Practice reading, debugging, and proving.</p>
        </div>
      </footer>
    </div>
  );
}
