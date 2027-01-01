export default function Loading() {
  return (
    <main className="signed-page min-h-[calc(100dvh-64px)] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto max-w-4xl animate-pulse">
        <div className="h-4 w-24 rounded bg-[#d6e2ec]" />
        <div className="mt-3 h-9 w-48 rounded-lg bg-[#d6e2ec]" />
        <div className="mt-3 h-5 w-72 max-w-full rounded bg-[#e2ebf3]" />
        <div className="mt-7 flex gap-4 border-b border-[#d6e2ec] pb-3">
          <div className="h-5 w-16 rounded bg-[#d6e2ec]" />
          <div className="h-5 w-16 rounded bg-[#e2ebf3]" />
          <div className="h-5 w-20 rounded bg-[#e2ebf3]" />
        </div>
        <div className="mt-6 h-12 w-full rounded-xl bg-white/80" />
        <div className="mt-5 grid gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-xl border border-[#d6e2ec] bg-white/80" />
          ))}
        </div>
      </div>
    </main>
  );
}
