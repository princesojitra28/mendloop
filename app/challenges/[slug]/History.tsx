"use client";
import Editor, { DiffEditor } from "@monaco-editor/react";
import { useEffect, useState } from "react";
import { getSnapshot, listSnapshots, restoreSnapshot, type Entry } from "./snapshot-actions";

const labels = { pause: "Editing pause", run: "Run Checks", submit: "Submit", restore: "Before restore" };
type Picked = { id: string; then: Record<string, string>; now: Record<string, string> };

export default function History({ attemptId, onClose }: { attemptId: string; onClose: () => void }) {
  const [list, setList] = useState<Entry[]>();
  const [picked, setPicked] = useState<Picked>();
  const [path, setPath] = useState("");
  const [compare, setCompare] = useState(false);
  const [message, setMessage] = useState("");
  const [session] = useState(() => Math.random().toString(36).slice(2));

  useEffect(() => {
    listSnapshots(attemptId).then(setList).catch(() => setMessage("Could not load history."));
  }, [attemptId]);

  async function pick(id: string) {
    try {
      const data = await getSnapshot(attemptId, id);
      const changed = Object.keys(data.then).find((p) => data.then[p] !== data.now[p]);
      setPicked({ id, ...data });
      setPath(changed ?? Object.keys(data.then).sort()[0]);
    } catch { setMessage("Could not open that snapshot."); }
  }

  async function restore() {
    if (!picked || !window.confirm("Restore this snapshot? Your current code is saved to history first.")) return;
    setMessage("Restoring...");
    try { await restoreSnapshot(attemptId, picked.id); window.location.reload(); }
    catch { setMessage("Could not restore."); }
  }

  const key = `history/${session}/${picked?.id}/${path}`;
  const language = path.endsWith(".md") ? "markdown" : "javascript";
  const options = { readOnly: true, minimap: { enabled: false }, automaticLayout: true };

  return (
    <div role="dialog" aria-modal="true" aria-label="History"
      className="signed-page fixed inset-0 flex h-dvh flex-col overflow-hidden p-4 sm:p-6"
      style={{ zIndex: "var(--signed-overlay-z)" }}>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="grow font-head text-2xl text-[var(--signed-ink)]">History</h2>
        <span role="status">{message}</span>
        {picked && <>
          <select aria-label="File" value={path} onChange={(e) => setPath(e.target.value)} className="field signed-control">
            {Object.keys(picked.then).sort().map((p) => (
              <option key={p} value={p}>{p}{picked.then[p] !== picked.now[p] ? " (different)" : ""}</option>
            ))}
          </select>
          <button onClick={() => setCompare(!compare)} className="signed-control border border-[#d6e2ec] bg-white px-3 py-2 text-sm font-semibold">{compare ? "Preview" : "Compare with current"}</button>
          <button onClick={restore} className="signed-primary px-3 py-2 text-sm font-semibold">Restore</button>
        </>}
        <button onClick={onClose} className="signed-control border border-[#d6e2ec] bg-white px-3 py-2 text-sm font-semibold">Close</button>
      </div>
      <div className="mt-3 flex min-h-0 flex-1 flex-col gap-3 sm:flex-row">
        <ul className="signed-card max-h-40 shrink-0 overflow-auto border border-white/80 bg-white sm:max-h-none sm:w-64">
          {list?.length === 0 && <li className="p-4 text-sm text-[var(--signed-muted)]">No snapshots yet. Edit a file or run checks.</li>}
          {list?.map((s) => (
            <li key={s.id}>
              <button onClick={() => pick(s.id)} className={`w-full border-b border-[#d6e2ec] p-3 text-left ${picked?.id === s.id ? "bg-[#dcecf7] font-semibold text-[var(--signed-accent)]" : "hover:bg-[#eaf4fb]"}`}>
                {new Date(s.created_at).toLocaleString()}
                <span className="block text-sm text-[var(--signed-muted)]">
                  {labels[s.reason]}: {s.results ? `${s.results.passed}/${s.results.total} passed` : "not tested"}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="min-h-0 min-w-0 flex-1">
          {!picked ? <p className="rounded-xl border border-[#d6e2ec] bg-white p-4 text-sm text-[var(--signed-muted)]">Choose a snapshot to preview it.</p> : compare ? (
            <>
              <p className="text-sm text-mute">Left: snapshot. Right: current code.</p>
              <div className="h-[calc(100%-1.5rem)]">
                <DiffEditor key={key} theme="vs-dark" language={language} options={options}
                  original={picked.then[path]} modified={picked.now[path] ?? ""}
                  originalModelPath={`${key}/then`} modifiedModelPath={`${key}/now`}
                  keepCurrentOriginalModel keepCurrentModifiedModel />
              </div>
            </>
          ) : (
            <Editor theme="vs-dark" path={key} language={language} defaultValue={picked.then[path]} options={options} />
          )}
        </div>
      </div>
    </div>
  );
}
