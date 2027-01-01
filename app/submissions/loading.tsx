export default function Loading() {
  return (
    <main className="signed-page min-h-[calc(100dvh-64px)] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="h-4 w-28 rounded bg-[#d6e2ec]" />
        <div className="mt-3 h-9 w-52 rounded-lg bg-[#d6e2ec]" />
        <div className="mt-3 h-5 w-80 max-w-full rounded bg-[#e2ebf3]" />
        <div className="mt-7 grid gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl border border-white/80 bg-white/75" />
          ))}
        </div>
      </div>
    </main>
  );
}
