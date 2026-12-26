"use client";
import Editor from "@monaco-editor/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import History from "./History";
import TutorChat from "./TutorChat";
import { takeSnapshot } from "./snapshot-actions";
import { newAttempt, saveFile } from "./actions";
import { runChecks, runScratch, submitAttempt, type Report } from "./run";

export type Files = Record<string, { content: string; locked: boolean }>;
type Challenge = { title: string; description: string; context: string; issues: string; rules: string; time_limit_min: number };

function ReadableList({ text }: { text: string }) {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  return (
    <ul className="grid gap-2">
      {lines.map((line, index) => (
        <li key={index} className="flex gap-2">
          <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
          <span>{line.replace(/^[-•]\s*/, "")}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Workspace({ challenge: c, attemptId, initial, hints, secondsLeft }: { secondsLeft: number; hints: string[]; challenge: Challenge; attemptId: string; initial: Files }) {
  const [files, setFiles] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const first = initial["README.md"] ? "README.md" : Object.keys(initial)[0];
  const [tabs, setTabs] = useState([first]);
  const [active, setActive] = useState(first);
  const [status, setStatus] = useState("");
  // Gives this visit its own editor models, so old unsaved text never comes back.
  const [session] = useState(() => Math.random().toString(36).slice(2));

  const [report, setReport] = useState<Report>({});
  const [running, setRunning] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const [left, setLeft] = useState(secondsLeft);
  const autoSubmit = useRef(() => {});
  const over = left <= 0;
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const deadline = Date.now() + secondsLeft * 1000;
    const tick = setInterval(() => {
      const now = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setLeft(now);
      if (!now) { clearInterval(tick); autoSubmit.current(); }
    }, 1000);
    return () => clearInterval(tick);
  }, []);

  const dirty = Object.keys(files).filter((p) => files[p].content !== saved[p]?.content);
  const open = (p: string) => { setTabs((t) => (t.includes(p) ? t : [...t, p])); setActive(p); };
  const close = (p: string) => {
    const rest = tabs.filter((t) => t !== p);
    if (!rest.length) return;
    setTabs(rest);
    if (active === p) setActive(rest[rest.length - 1]);
  };

  const filesRef = useRef(files);
  filesRef.current = files;
  const savedRef = useRef(initial);
  const queue = useRef(Promise.resolve(true));

  async function saveNow() {
    const changed = Object.entries(filesRef.current).filter(([p, f]) => !f.locked && f.content !== savedRef.current[p]?.content);
    if (!changed.length) return true;
    setStatus("Saving...");
    try {
      for (const [p, f] of changed) {
        const error = await saveFile(attemptId, p, f.content);
        if (error) { setStatus(error); return false; }
        savedRef.current = { ...savedRef.current, [p]: f };
        setSaved(savedRef.current);
      }
      setStatus("Saved");
      return true;
    } catch { setStatus("Could not save. Check your connection."); return false; }
  }
  // One save at a time, so an older save can never overwrite a newer one.
  const save = () => (queue.current = queue.current.then(saveNow));

  // Autosave after 1.5 seconds; add a history snapshot after 15 quiet seconds.
  useEffect(() => {
    if (files === initial) return;
    const autosave = setTimeout(save, 1500);
    const snapshot = setTimeout(async () => {
      if (await save()) await takeSnapshot(attemptId).catch(() => setStatus("Could not save history."));
    }, 15_000);
    return () => { clearTimeout(autosave); clearTimeout(snapshot); };
  }, [files]);

  // Always save first, so the server runs exactly what is on screen.
  async function start(action: () => Promise<Report>) {
    setRunning(true);
    setReport({ title: "Running..." });
    try { setReport((await save()) ? await action() : { error: "Nothing ran because saving failed." }); }
    catch { setReport({ error: "Could not reach the server." }); }
    setRunning(false);
  }

  function newScratch() {
    let n = 1;
    while (files[`scratch/try-${n}.js`]) n++;
    const p = `scratch/try-${n}.js`;
    setFiles((f) => ({ ...f, [p]: { content: "", locked: false } }));
    open(p);
  }

  useEffect(() => {
    if (!dirty.length) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty.length]);

  const item = (p: string) => (
    <li key={p}>
      <button onClick={() => open(p)} className={`w-full truncate px-3 py-1 text-left ${p === active ? "bg-bg font-semibold" : ""}`}>
        {files[p].locked && <span role="img" aria-label="Locked">🔒 </span>}
        {p.replace("scratch/", "")}{dirty.includes(p) && " •"}
      </button>
    </li>
  );
  autoSubmit.current = () => start(() => submitAttempt(attemptId));
  const paths = Object.keys(files);

  return (
    <div className="flex min-h-0 flex-col lg:h-[calc(100dvh-3.5rem)]"
      onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); save(); } }}>
      <header className="flex shrink-0 items-center gap-2 overflow-x-auto border-b border-line bg-panel px-3 py-1.5">
        <Link href="/challenges" className="underline" onClick={(e) => { if (dirty.length && !window.confirm("Leave without saving?")) e.preventDefault(); }}>Challenges</Link>
        <h1 className="min-w-40 grow font-head text-lg">{c.title}</h1>
        <span role="status" className="shrink-0 text-sm text-mute">{status}</span>
        <span role="timer" className={`shrink-0 text-sm ${left < 60 ? "font-semibold text-rose-500" : ""}`}>{over ? "Time is up" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}</span>
        {over && <button onClick={async () => { await newAttempt(attemptId); window.location.reload(); }} className="btn">New attempt</button>}
        {over && <span className="shrink-0 text-sm font-semibold text-rose-700">New attempt is needed to Save, Run Checks or Submit.</span>}
        <button onClick={async () => { if (await save()) setShowHistory(true); }} className="field shrink-0 py-1.5">History</button>
        <button onClick={save} disabled={!dirty.length || over} className="field shrink-0 py-1.5 disabled:cursor-not-allowed disabled:opacity-50">Save</button>
        {active.startsWith("scratch/") && <button disabled={running || over} onClick={() => start(() => runScratch(attemptId, active))} className="field shrink-0 py-1.5 disabled:cursor-not-allowed disabled:opacity-50">Run file</button>}
        <button disabled={running || over} onClick={() => start(() => runChecks(attemptId))} className="field shrink-0 py-1.5 disabled:cursor-not-allowed disabled:opacity-50">Run Checks</button>
        <button disabled={running || over} onClick={() => start(() => submitAttempt(attemptId))} className="btn shrink-0 py-1.5 disabled:cursor-not-allowed disabled:opacity-50">Submit</button>
      </header>
      {showHistory && <History attemptId={attemptId} onClose={() => setShowHistory(false)} />}
      <div className="grid min-h-0 flex-1 lg:grid-cols-[18rem_1fr_17rem]">
        <aside className="overflow-auto border-r border-line p-4">
          {([["Description", c.description], ["Context", c.context], ["Reported issues", c.issues], ["Task and rules", c.rules]]).map(([h, body]) => (
            <section key={h} className="mb-5">
              <h2 className="font-head text-lg">{h}</h2>
              {h === "Reported issues" || h === "Task and rules"
                ? body ? <ReadableList text={body} /> : <p>Coming soon.</p>
                : <p className="whitespace-pre-line">{body || "Coming soon."}</p>}
            </section>
          ))}
          <h2 className="font-head text-lg">Hints</h2>
          {hints.map((h, i) => (
            <details key={i} className="mt-1"><summary className="cursor-pointer">Hint {i + 1}</summary><p>{h}</p></details>
          ))}
        </aside>
        <main className="flex min-h-0 min-w-0 flex-col">
          <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
            <nav aria-label="Files" className="shrink-0 overflow-auto border-r border-line bg-panel py-2 sm:w-48">
              <ul>{paths.filter((p) => !p.startsWith("scratch/")).map(item)}</ul>
              <p className="mt-3 px-3 text-mute">scratch (not scored)</p>
              <ul className="pl-3">{paths.filter((p) => p.startsWith("scratch/")).map(item)}</ul>
              <button onClick={newScratch} className="px-6 underline">New file</button>
            </nav>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex overflow-x-auto border-b border-line">
                {tabs.map((p) => (
                  <span key={p} className={`flex shrink-0 gap-2 border-r border-line px-3 py-1 ${p === active ? "bg-panel font-semibold" : ""}`}>
                    <button onClick={() => setActive(p)}>{p.split("/").pop()}{dirty.includes(p) && " •"}</button>
                    <button onClick={() => close(p)} aria-label={`Close ${p}`}>×</button>
                  </span>
                ))}
              </div>
              <div className="h-[60vh] lg:h-auto lg:min-h-0 lg:flex-1">
                <Editor theme="vs-dark" path={`${session}/${active}`} defaultValue={files[active].content}
                  onChange={(v) => { setStatus(""); setFiles((f) => ({ ...f, [active]: { ...f[active], content: v ?? "" } })); }}
                  options={{ readOnly: files[active].locked || over, minimap: { enabled: false }, fontSize: 15, automaticLayout: true }} />
              </div>
            </div>
          </div>
          <section aria-live="polite" className="h-56 shrink-0 overflow-auto border-t border-line p-3">
            <h2 className="font-semibold">{report.error ?? report.title ?? "Click Run Checks to test your code."}</h2>
            <ul>{report.rows?.map((r) => (
              <li key={r.name} className="mt-1">
                <span className={r.passed ? "text-emerald-600" : "text-rose-500"}>{r.passed ? "✓ Pass" : "✗ Fail"}</span> {r.name}
                {r.error && <pre className="whitespace-pre-wrap pl-6 text-sm text-mute">{r.error}</pre>}
              </li>
            ))}</ul>
            {report.output && <pre className="whitespace-pre-wrap text-sm">{report.output}</pre>}
          </section>
        </main>
        <TutorChat attemptId={attemptId} save={save} />
      </div>
    </div>
  );
}
