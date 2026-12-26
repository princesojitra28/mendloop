"use client";
import { useEffect, useRef, useState } from "react";
import { askTutor, getChat, type Chat } from "./tutor-actions";

export default function TutorChat({ attemptId, save }: { attemptId: string; save: () => Promise<boolean> }) {
  const [chat, setChat] = useState<Chat>({ messages: [], used: 0 });
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(true);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getChat(attemptId).then(setChat)
      .catch(() => setChat((c) => ({ ...c, error: "Could not load the chat." })))
      .finally(() => setBusy(false));
  }, [attemptId]);
  // Braces matter: an effect must not return the value of scrollIntoView.
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [chat, busy]);

  async function send() {
    if (busy || !question.trim() || chat.used >= 20) return;
    setBusy(true);
    try {
      // The tutor reads saved code, so save first.
      if (!(await save())) throw new Error();
      const next = await askTutor(attemptId, question);
      setChat(next);
      if (!next.error) setQuestion("");
    } catch { setChat((c) => ({ ...c, error: "Could not send. Try again." })); }
    setBusy(false);
  }

  return (
    <aside className="flex h-[28rem] min-h-0 flex-col border-l border-[#d6e2ec] bg-white lg:h-full">
      <h2 className="border-b border-[#d6e2ec] p-3 font-head text-base text-[var(--signed-ink)]">
        AI tutor <span className="font-body text-sm text-mute">{chat.used} of 20 replies used</span>
      </h2>
      <div aria-live="polite" className="min-h-0 flex-1 space-y-3 overflow-auto bg-[#f4f9fc] p-3">
        {!chat.messages.length && <p className="text-mute">Ask about an error or a line of code. You will get hints, not answers.</p>}
        {chat.messages.map((m, i) => (
          <p key={i} className={`whitespace-pre-wrap break-words rounded-2xl p-3 text-sm leading-6 ${m.role === "user" ? "ml-6 bg-[var(--signed-accent)] text-white" : "mr-6 border border-[#d6e2ec] bg-white text-[var(--signed-ink)]"}`}>
            <span className="block text-sm font-semibold">{m.role === "user" ? "You" : "Tutor"}</span>
            {m.content}
          </p>
        ))}
        {busy && <p className="text-mute">Working...</p>}
        {chat.error && <p role="alert" className="border-l-4 border-accent pl-2">{chat.error}</p>}
        <div ref={end} />
      </div>
      <div className="shrink-0 grid gap-2 border-t border-[#d6e2ec] bg-white p-3">
        <textarea aria-label="Your question" value={question} maxLength={2000} rows={3} className="field resize-none"
          placeholder="Why does this test fail?" onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
        <button onClick={send} disabled={busy || !question.trim() || chat.used >= 20} className="signed-primary min-h-10 disabled:opacity-50">Ask</button>
      </div>
    </aside>
  );
}
