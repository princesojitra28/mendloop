"use client";
import Editor from "@monaco-editor/react";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import History from "./History";
import TutorChat from "./TutorChat";
import { takeSnapshot } from "./snapshot-actions";
import { newAttempt, saveFile } from "./actions";
import { runChecks, runScratch, submitAttempt, type Report } from "./run";

export type Files = Record<string, { content: string; locked: boolean }>;
type Challenge = { title: string; description: string; context: string; issues: string; rules: string; time_limit_min: number };
type Layout = {
  instructions: number;
  fileList: number;
  tutor: number;
  results: number;
  instructionsOpen: boolean;
  tutorOpen: boolean;
  resultsOpen: boolean;
};
type Panel = "instructions" | "fileList" | "tutor" | "results";

const STORAGE_KEY = "mendloop-workspace-layout-v1";
const DEFAULT_LAYOUT: Layout = {
  instructions: 360,
  fileList: 192,
  tutor: 272,
  results: 224,
  instructionsOpen: true,
  tutorOpen: true,
  resultsOpen: true,
};
const PANEL_LIMITS: Record<Panel, { min: number; max: number }> = {
  instructions: { min: 280, max: 420 },
  fileList: { min: 150, max: 280 },
  tutor: { min: 220, max: 360 },
  results: { min: 80, max: 600 },
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function safeLayout(value: unknown): Layout {
  if (!value || typeof value !== "object") return DEFAULT_LAYOUT;
  const candidate = value as Partial<Layout>;
  const size = (key: Panel) => {
    const saved = candidate[key];
    return typeof saved === "number" && Number.isFinite(saved)
      && saved >= PANEL_LIMITS[key].min && saved <= PANEL_LIMITS[key].max
      ? saved
      : DEFAULT_LAYOUT[key];
  };
  return {
    instructions: size("instructions"),
    fileList: size("fileList"),
    tutor: size("tutor"),
    results: size("results"),
    instructionsOpen: typeof candidate.instructionsOpen === "boolean" ? candidate.instructionsOpen : true,
    tutorOpen: typeof candidate.tutorOpen === "boolean" ? candidate.tutorOpen : true,
    resultsOpen: typeof candidate.resultsOpen === "boolean" ? candidate.resultsOpen : true,
  };
}

function fitLayout(layout: Layout, centerHeight = 0): Layout {
  const available = Math.max(650, window.innerWidth - 15 - 320);
  const openWidth = (layout.instructionsOpen ? layout.instructions : 0)
    + layout.fileList + (layout.tutorOpen ? layout.tutor : 0);
  if (openWidth <= available) return layout;
  const scale = available / openWidth;
  const resultMax = centerHeight ? Math.max(PANEL_LIMITS.results.min, Math.floor(centerHeight * 0.7)) : PANEL_LIMITS.results.max;
  return {
    ...layout,
    instructions: layout.instructionsOpen
      ? Math.max(PANEL_LIMITS.instructions.min, Math.floor(layout.instructions * scale))
      : layout.instructions,
    fileList: Math.max(PANEL_LIMITS.fileList.min, Math.floor(layout.fileList * scale)),
    tutor: layout.tutorOpen
      ? Math.max(PANEL_LIMITS.tutor.min, Math.floor(layout.tutor * scale))
      : layout.tutor,
    results: clamp(layout.results, PANEL_LIMITS.results.min, resultMax),
  };
}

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

function InlineCode({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)/g);
  return (
    <>
      {parts.map((part, index) => {
        const code = part.startsWith("`") && part.endsWith("`") ? part.slice(1, -1) : part;
        const isFile = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(code);
        return isFile
          ? <code key={index} className="rounded bg-bg px-1 py-0.5 font-mono text-[0.9em] text-ink">{code}</code>
          : <span key={index}>{part}</span>;
      })}
    </>
  );
}

function InstructionCard({ title, text, count, rules }: { title: string; text: string; count?: number; rules?: boolean }) {
  const heading = count === undefined ? title : `${title} (${count})`;
  return (
    <details open className={`rounded-xl border border-[#d6e2ec] shadow-sm ${rules ? "border-[#b8cee9] bg-[#edf5fb]" : "bg-white"}`}>
      <summary className="cursor-pointer list-none px-3 py-2.5 font-head text-sm font-extrabold text-[var(--signed-ink)]">{heading}</summary>
      <div className="border-t border-[#d6e2ec] px-3 py-3 text-[13px] leading-[1.55] text-[#33415c]">
        {rules ? <p className="whitespace-pre-line"><InlineCode text={text} /></p>
          : title === "Reported issues"
            ? <ol className="grid gap-1.5">
                {text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line, index) => (
                  <li key={index} className="flex gap-2">
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#dcecf7] text-xs font-bold text-[var(--signed-accent)]">{index + 1}</span>
                    <span><InlineCode text={line.replace(/^[-•]\s*/, "")} /></span>
                  </li>
                ))}
              </ol>
            : <p className="whitespace-pre-line"><InlineCode text={text} /></p>}
      </div>
    </details>
  );
}

function ResultsPanel({ report, running, disabled, onRunAgain, resultsOpen, onCollapse }: {
  report: Report;
  running: boolean;
  disabled: boolean;
  onRunAgain: () => void;
  resultsOpen: boolean;
  onCollapse: () => void;
}) {
  const [selected, setSelected] = useState(0);
  const [wide, setWide] = useState(false);
  const testRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelRef = useRef<HTMLElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  const rows = report.rows ?? [];
  const passed = rows.filter((row) => row.passed).length;
  const failed = rows.length - passed;
  const selectedRow = rows[selected];
  const hasResults = Boolean(report.rows?.length || report.output);
  const status = running ? "Running" : report.error ? "Error" : hasResults ? "Completed" : "Not run yet";
  const displayName = (name: string) => name.replace(/^\d+\.\s*/, "");

  useEffect(() => {
    const firstFailed = rows.findIndex((row) => !row.passed);
    setSelected(firstFailed >= 0 ? firstFailed : 0);
  }, [report.rows]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const observer = new ResizeObserver(([entry]) => setWide(entry.contentRect.width >= 600));
    observer.observe(panel);
    return () => observer.disconnect();
  }, []);

  const selectWithKeys = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let next = index;
    if (event.key === "ArrowDown") next = Math.min(rows.length - 1, index + 1);
    if (event.key === "ArrowUp") next = Math.max(0, index - 1);
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = rows.length - 1;
    selectTest(next);
    testRefs.current[next]?.focus();
  };

  const selectTest = (index: number) => {
    setSelected(index);
    if (detailsRef.current) detailsRef.current.scrollTop = 0;
  };

  const failureMessage = selectedRow?.error
    ? selectedRow.error.split(/\r?\n/)[0].slice(0, 180)
    : "The test did not provide a failure message.";

  return (
    <section ref={panelRef} aria-live="polite" className="flex h-full min-h-0 flex-col overflow-hidden border-t border-[#34405e] bg-[#10182c]">
      <header className="flex shrink-0 flex-wrap items-center gap-2 border-b border-white/10 px-3 py-2 text-slate-200">
        <h2 className="font-head text-base font-extrabold text-white">Results</h2>
        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${
          status === "Error" ? "border-rose-200 bg-rose-50 text-rose-800"
            : status === "Running" ? "border-amber-200 bg-amber-50 text-amber-900"
              : status === "Not run yet" ? "border-slate-500/40 bg-slate-800 text-slate-300"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
        }`}>
          {status !== "Not run yet" && (
            <span aria-hidden="true">{status === "Error" ? "×" : status === "Running" ? "…" : "✓"}</span>
          )}
          {status}
        </span>
        {rows.length > 0 && (
          <span className="ml-auto text-xs text-slate-400">{passed} passed · {failed} failed</span>
        )}
        <button type="button" onClick={onRunAgain} disabled={running || disabled}
          className={`${rows.length > 0 ? "" : "ml-auto "}rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-white/30 disabled:cursor-not-allowed disabled:opacity-50`}>
          {running ? "Running..." : hasResults ? "Run again" : "Run checks"}
        </button>
        <button type="button" onClick={onCollapse}
          aria-expanded={resultsOpen} className="rounded-lg px-2 py-1 text-xs font-semibold text-[#8ab4ff] hover:bg-white/10">
          {resultsOpen ? "Collapse" : "Expand"}
        </button>
      </header>
      <div className={`min-h-0 flex-1 overflow-hidden ${resultsOpen
        ? wide ? "grid grid-cols-[minmax(12rem,38%)_minmax(0,1fr)] grid-rows-[minmax(0,1fr)]" : "overflow-y-auto"
        : "hidden"}`}>
        <div className={`${wide ? "h-full min-h-0 overflow-y-auto border-r border-white/10" : "h-auto border-b border-white/10"} pb-6`}>
          {rows.length === 0 ? (
            <p className="p-4 text-sm text-mute">{report.error ?? "Run checks to see test results."}</p>
          ) : (
            <div role="listbox" aria-label="Visible tests" className="p-2">
              {rows.map((row, index) => (
                <button key={`${row.name}-${index}`} ref={(element) => { testRefs.current[index] = element; }}
                  type="button" role="option" aria-selected={selected === index}
                  onClick={() => selectTest(index)} onKeyDown={(event) => selectWithKeys(event, index)}
                  className={`flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-left text-sm ${
                    selected === index ? "bg-white/10" : "hover:bg-white/5"
                  }`}>
                  <span className="w-6 shrink-0 text-slate-500">{index + 1}</span>
                  <span className="min-w-0 flex-1 truncate font-semibold text-slate-200">{displayName(row.name)}</span>
                  <span className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-semibold ${
                    row.passed ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-rose-200 bg-rose-50 text-rose-800"
                  }`}>{row.passed ? "Passed" : "Failed"}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div ref={detailsRef} className={`${wide ? "h-full min-h-0 overflow-y-auto" : "h-auto"} p-4 pb-6`}>
          {!selectedRow ? (
            <p className="text-sm text-mute">Select a test to view details.</p>
          ) : selectedRow.passed ? (
            <div>
              <h3 className="font-head text-base font-extrabold text-white">{displayName(selectedRow.name)}</h3>
              <p className="mt-2 inline-flex items-center gap-2 text-sm text-emerald-300"><span aria-hidden="true">✓</span>This test passed.</p>
            </div>
          ) : (
            <div>
              <h3 className="font-head text-base font-extrabold text-white">{displayName(selectedRow.name)}</h3>
              <p className="mt-2 inline-flex items-center gap-2 text-sm text-rose-300"><span aria-hidden="true">×</span>{failureMessage}</p>
              {(selectedRow.expected !== undefined || selectedRow.actual !== undefined) && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {selectedRow.expected !== undefined && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-mute">Expected</h4>
                      <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap rounded-lg border border-white/10 bg-black/20 p-3 font-mono text-sm text-slate-200">{selectedRow.expected}</pre>
                    </div>
                  )}
                  {selectedRow.actual !== undefined && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-mute">Actual</h4>
                      <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap rounded-lg border border-white/10 bg-black/20 p-3 font-mono text-sm text-slate-200">{selectedRow.actual}</pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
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
  const [layout, setLayout] = useState<Layout>(DEFAULT_LAYOUT);
  const [layoutReady, setLayoutReady] = useState(false);
  const drag = useRef<{ panel: Panel; pointerId: number; start: number; value: number } | null>(null);
  const centerRef = useRef<HTMLElement>(null);
  const centerHeightRef = useRef(0);

  useEffect(() => {
    let loaded = DEFAULT_LAYOUT;
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) loaded = safeLayout(JSON.parse(stored));
    } catch {
      loaded = DEFAULT_LAYOUT;
    }
    setLayout(fitLayout(loaded));
    setLayoutReady(true);
    const onResize = () => setLayout((current) => fitLayout(current, centerHeightRef.current));
    window.addEventListener("resize", onResize);
    const observer = new ResizeObserver(([entry]) => {
      centerHeightRef.current = entry.contentRect.height;
      setLayout((current) => fitLayout(current, entry.contentRect.height));
    });
    if (centerRef.current) observer.observe(centerRef.current);
    return () => {
      window.removeEventListener("resize", onResize);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!layoutReady) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(layout));
    } catch {
      // The layout still works for this visit when storage is unavailable.
    }
  }, [layout, layoutReady]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
    return () => cancelAnimationFrame(frame);
  }, [layout.instructions, layout.fileList, layout.tutor, layout.results,
    layout.instructionsOpen, layout.tutorOpen, layout.resultsOpen]);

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
      <button onClick={() => open(p)} className={`flex w-full items-center gap-2 truncate rounded-lg px-2.5 py-2 text-left text-sm ${p === active ? "bg-sky-100 font-semibold text-blue-700" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0 fill-none stroke-current" strokeWidth="1.8">
          <path d="M6 2h8l4 4v16H6z" /><path d="M14 2v5h5" />
        </svg>
        <span className="min-w-0 flex-1 truncate">{p.replace("scratch/", "")}{dirty.includes(p) && " •"}</span>
        {files[p].locked && (
          <svg role="img" aria-label="Locked" viewBox="0 0 24 24" className="size-3.5 shrink-0 fill-none stroke-current" strokeWidth="2">
            <rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
        )}
      </button>
    </li>
  );
  autoSubmit.current = () => start(() => submitAttempt(attemptId));
  const paths = Object.keys(files);

  const updatePanel = (panel: Panel, value: number) => {
    setLayout((current) => fitLayout({
      ...current,
      [panel]: clamp(value, PANEL_LIMITS[panel].min, PANEL_LIMITS[panel].max),
      ...(panel === "results" ? { resultsOpen: true } : {}),
    }, centerHeightRef.current));
  };
  const resetPanel = (panel: Panel) => setLayout((current) => ({
    ...current,
    [panel]: DEFAULT_LAYOUT[panel],
    ...(panel === "results" ? { resultsOpen: true } : {}),
  }));
  const resetLayout = () => setLayout(DEFAULT_LAYOUT);

  const startDrag = (event: ReactPointerEvent<HTMLDivElement>, panel: Panel) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      panel,
      pointerId: event.pointerId,
      start: panel === "results" ? event.clientY : event.clientX,
      value: layout[panel],
    };
  };
  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const activeDrag = drag.current;
    if (!activeDrag || activeDrag.pointerId !== event.pointerId) return;
    const position = activeDrag.panel === "results" ? event.clientY : event.clientX;
    const delta = activeDrag.panel === "tutor" || activeDrag.panel === "results"
      ? activeDrag.start - position
      : position - activeDrag.start;
    updatePanel(activeDrag.panel, activeDrag.value + delta);
  };
  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointerId === event.pointerId) drag.current = null;
  };
  const handleKey = (event: ReactKeyboardEvent<HTMLDivElement>, panel: Panel) => {
    const step = event.shiftKey ? 40 : 10;
    const decrease = event.key === "ArrowLeft" || event.key === "ArrowDown";
    const increase = event.key === "ArrowRight" || event.key === "ArrowUp";
    if (!decrease && !increase) return;
    event.preventDefault();
    const direction = decrease ? -1 : 1;
    const sign = panel === "tutor" ? -1 : 1;
    updatePanel(panel, layout[panel] + direction * step * sign);
  };

  const resizeHandle = (panel: Panel, label: string, orientation: "vertical" | "horizontal", hidden = false) => (
    <div
      role="separator"
      aria-label={label}
      aria-orientation={orientation}
      aria-valuemin={PANEL_LIMITS[panel].min}
      aria-valuemax={PANEL_LIMITS[panel].max}
      aria-valuenow={layout[panel]}
      tabIndex={hidden ? -1 : 0}
      onPointerDown={(event) => startDrag(event, panel)}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onLostPointerCapture={endDrag}
      onDoubleClick={() => resetPanel(panel)}
      onKeyDown={(event) => handleKey(event, panel)}
      style={{ gridRow: orientation === "horizontal" ? 2 : undefined }}
      className={`${hidden ? "hidden" : "hidden lg:block"} ${
        orientation === "vertical"
          ? "cursor-col-resize bg-line hover:bg-accent focus-visible:bg-accent"
          : "cursor-row-resize bg-line hover:bg-accent focus-visible:bg-accent"
      } transition-colors duration-200 motion-reduce:transition-none`}
    />
  );

  const outerColumns = layout.instructionsOpen
    ? `${layout.instructions}px 5px minmax(0,1fr)`
    : "0px 0px minmax(0,1fr)";
  const outerGridColumns = `${outerColumns} ${layout.tutorOpen ? "5px" : "0px"} ${layout.tutorOpen ? `${layout.tutor}px` : "0px"}`;

  return (
    <div className="workspace-route flex min-h-0 flex-col"
      onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); save(); } }}>
      <header className="sticky top-0 z-20 flex shrink-0 flex-wrap items-center gap-2 border-b border-white/70 bg-white/90 px-3 py-1.5 backdrop-blur-xl lg:flex-nowrap lg:overflow-x-auto" style={{ boxShadow: "var(--signed-shadow-header)" }}>
        <Link prefetch={false} href="/challenges" className="text-sm font-semibold text-[var(--signed-accent)] hover:underline" onClick={(e) => { if (dirty.length && !window.confirm("Leave without saving?")) e.preventDefault(); }}>Challenges</Link>
        <h1 className="min-w-0 grow truncate font-head text-lg lg:min-w-40">{c.title}</h1>
        <span role="status" className="shrink-0 text-sm text-mute">{status}</span>
        <span role="timer" className={`shrink-0 rounded-full border border-[#d6e2ec] bg-[#f4f9fc] px-2.5 py-1 text-xs font-semibold ${left < 60 ? "text-rose-600" : "text-[var(--signed-ink)]"}`}>{over ? "Time is up" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}</span>
        {over && <button onClick={async () => { await newAttempt(attemptId); window.location.reload(); }} className="btn">New attempt</button>}
        {over && <span className="shrink-0 rounded-full bg-amber-50 px-3 py-1 text-sm text-amber-800">Start a new attempt to continue</span>}
        <button onClick={() => setLayout((current) => ({ ...current, instructionsOpen: !current.instructionsOpen }))}
          aria-label={layout.instructionsOpen ? "Hide instructions" : "Show instructions"} title={layout.instructionsOpen ? "Hide instructions" : "Show instructions"}
          aria-pressed={layout.instructionsOpen} className="signed-control grid size-8 shrink-0 place-items-center border border-[#d6e2ec] bg-white text-[var(--signed-ink)] hover:bg-[#eaf4fb]">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="2"><path d="M4 5h16M4 12h10M4 19h16" /></svg>
        </button>
        <button onClick={() => setLayout((current) => ({ ...current, tutorOpen: !current.tutorOpen }))}
          aria-label={layout.tutorOpen ? "Hide AI tutor" : "Show AI tutor"} title={layout.tutorOpen ? "Hide AI tutor" : "Show AI tutor"}
          aria-pressed={layout.tutorOpen} className="signed-control grid size-8 shrink-0 place-items-center border border-[#d6e2ec] bg-white text-[var(--signed-ink)] hover:bg-[#eaf4fb]">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="2"><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" /></svg>
        </button>
        <button onClick={resetLayout} aria-label="Reset layout" title="Reset layout"
          className="signed-control grid size-8 shrink-0 place-items-center border border-[#d6e2ec] bg-white text-[var(--signed-ink)] hover:bg-[#eaf4fb]">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="2"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>
        </button>
        <button onClick={async () => { if (await save()) setShowHistory(true); }} className="signed-control shrink-0 border border-[#d6e2ec] bg-white px-3 py-1.5 text-sm font-semibold text-[var(--signed-ink)] hover:bg-[#eaf4fb]">History</button>
        <button onClick={save} disabled={!dirty.length || over} className="signed-control shrink-0 border border-[#d6e2ec] bg-white px-3 py-1.5 text-sm font-semibold text-[var(--signed-ink)] hover:bg-[#eaf4fb] disabled:cursor-not-allowed disabled:opacity-50">Save</button>
        {active.startsWith("scratch/") && <button disabled={running || over} onClick={() => start(() => runScratch(attemptId, active))} className="field shrink-0 py-1.5 disabled:cursor-not-allowed disabled:opacity-50">Run file</button>}
        <button disabled={running || over} onClick={() => start(() => runChecks(attemptId))} className="signed-control shrink-0 border border-[var(--signed-accent)] bg-white px-3 py-1.5 text-sm font-semibold text-[var(--signed-accent)] hover:bg-[#eaf4fb] disabled:cursor-not-allowed disabled:opacity-50">Run Checks</button>
        <button disabled={running || over} onClick={() => start(() => submitAttempt(attemptId))} className="signed-primary shrink-0 px-3 py-1.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50">Submit</button>
      </header>
      {showHistory && <History attemptId={attemptId} onClose={() => setShowHistory(false)} />}
      <div className="flex min-h-0 flex-1 flex-col lg:grid lg:[grid-template-columns:var(--ws-cols)]"
        style={{ "--ws-cols": outerGridColumns, transition: "grid-template-columns 200ms ease" } as React.CSSProperties}>
        <aside className={`min-h-0 overflow-y-auto border-b border-[#d6e2ec] bg-[#f4f9fc] p-3 pb-8 transition-opacity duration-200 lg:border-b-0 lg:border-r lg:[grid-column:1] ${
          layout.instructionsOpen ? "block opacity-100" : "hidden lg:pointer-events-none lg:block lg:overflow-hidden lg:opacity-0"
        }`}>
          <div className="grid gap-4">
            <InstructionCard title="Description" text={c.description || "Coming soon."} />
            <InstructionCard title="Context" text={c.context || "Coming soon."} />
            <InstructionCard title="Reported issues" text={c.issues || "Coming soon."}
              count={c.issues.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).length} />
            <InstructionCard title="Task and rules" text={c.rules || "Coming soon."} rules />
          </div>
          <h2 className="font-head text-lg">Hints</h2>
          {hints.map((h, i) => (
            <details key={i} className="mt-1"><summary className="cursor-pointer">Hint {i + 1}</summary><p>{h}</p></details>
          ))}
        </aside>
        {resizeHandle("instructions", "Resize instructions panel", "vertical", !layout.instructionsOpen)}
        <main ref={centerRef} className="flex min-h-0 min-w-0 flex-col lg:grid lg:[grid-column:3] lg:[grid-template-rows:var(--ws-rows)]"
          style={{ "--ws-rows": `minmax(0,1fr) 5px ${layout.resultsOpen ? layout.results : 40}px` } as React.CSSProperties}>
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden sm:flex-row lg:grid lg:[grid-row:1] lg:[grid-template-columns:var(--ws-files)]"
            style={{ "--ws-files": `${layout.fileList}px 5px minmax(0,1fr)` } as React.CSSProperties}>
            <nav aria-label="Files" className="min-h-0 shrink-0 overflow-auto border-b border-[#34405e] bg-[#10182c] py-2 text-slate-300 sm:w-48 sm:border-b-0 sm:border-r lg:w-auto">
              <ul>{paths.filter((p) => !p.startsWith("scratch/")).map(item)}</ul>
              <p className="mt-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">scratch (not scored)</p>
              <ul className="pl-3">{paths.filter((p) => p.startsWith("scratch/")).map(item)}</ul>
              <button onClick={newScratch} disabled={over} className="mx-3 mt-2 rounded-lg px-2 py-1 text-sm text-[#8ab4ff] hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50">+ New file</button>
            </nav>
            {resizeHandle("fileList", "Resize file list", "vertical")}
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex overflow-x-auto border-b border-[#34405e] bg-[#10182c]">
                {tabs.map((p) => (
                  <span key={p} className={`flex shrink-0 gap-2 border-r border-[#34405e] px-3 py-1.5 text-sm ${p === active ? "bg-[#17213a] font-semibold text-white" : "text-slate-400 hover:bg-white/5"}`}>
                    <button onClick={() => setActive(p)}>{p.split("/").pop()}{dirty.includes(p) && " •"}</button>
                    <button onClick={() => close(p)} aria-label={`Close ${p}`} className="text-slate-500 hover:text-white">×</button>
                  </span>
                ))}
              </div>
              <div className="h-[60vh] lg:h-full lg:min-h-0 lg:flex-1">
                <Editor theme="vs-dark" path={`${session}/${active}`} defaultValue={files[active].content}
                  onChange={(v) => { setStatus(""); setFiles((f) => ({ ...f, [active]: { ...f[active], content: v ?? "" } })); }}
                  options={{ readOnly: files[active].locked || over, minimap: { enabled: false }, fontSize: 15, automaticLayout: true }} />
              </div>
            </div>
          </div>
          {resizeHandle("results", "Resize results panel", "horizontal")}
          <div className="min-h-0 overflow-hidden lg:h-full lg:[grid-row:3]">
            <ResultsPanel report={report} running={running} disabled={over} onRunAgain={() => start(() => runChecks(attemptId))}
              resultsOpen={layout.resultsOpen}
              onCollapse={() => setLayout((current) => ({ ...current, resultsOpen: !current.resultsOpen }))} />
          </div>
        </main>
        {resizeHandle("tutor", "Resize AI tutor panel", "vertical", !layout.tutorOpen)}
        <div className={`min-h-[420px] overflow-hidden border-t border-[#d6e2ec] transition-[opacity,transform] duration-200 lg:h-full lg:min-h-0 lg:border-t-0 lg:[grid-column:5] ${
          layout.tutorOpen ? "block opacity-100" : "hidden lg:pointer-events-none lg:block lg:opacity-0"
        }`} style={{ transform: layout.tutorOpen ? "translateX(0)" : "translateX(12px)" }}>
          <TutorChat attemptId={attemptId} save={save} />
        </div>
      </div>
    </div>
  );
}
