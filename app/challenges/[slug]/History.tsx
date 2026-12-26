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
    <div role="dialog" aria-modal="true" aria-label="History" className="fixed inset-0 z-20 flex flex-col bg-bg p-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="grow font-head text-2xl">History</h2>
        <span role="status">{message}</span>
        {picked && <>
          <select aria-label="File" value={path} onChange={(e) => setPath(e.target.value)} className="field">
            {Object.keys(picked.then).sort().map((p) => (
              <option key={p} value={p}>{p}{picked.then[p] !== picked.now[p] ? " (different)" : ""}</option>
            ))}
          </select>
          <button onClick={() => setCompare(!compare)} className="field">{compare ? "Preview" : "Compare with current"}</button>
          <button onClick={restore} className="btn">Restore</button>
        </>}
        <button onClick={onClose} className="field">Close</button>
      </div>
      <div className="mt-3 flex min-h-0 flex-1 flex-col gap-3 sm:flex-row">
        <ul className="max-h-40 shrink-0 overflow-auto border border-line bg-panel sm:max-h-none sm:w-64">
          {list?.length === 0 && <li className="p-3">No snapshots yet. Edit a file or run checks.</li>}
          {list?.map((s) => (
            <li key={s.id}>
              <button onClick={() => pick(s.id)} className={`w-full border-b border-line p-2 text-left ${picked?.id === s.id ? "bg-bg font-semibold" : ""}`}>
                {new Date(s.created_at).toLocaleString()}
                <span className="block text-sm text-mute">
                  {labels[s.reason]}: {s.results ? `${s.results.passed}/${s.results.total} passed` : "not tested"}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="min-h-0 min-w-0 flex-1">
          {!picked ? <p>Choose a snapshot to preview it.</p> : compare ? (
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
