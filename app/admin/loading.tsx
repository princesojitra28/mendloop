export default function Loading() {
  return (
    <main className="admin-page min-h-[calc(100dvh-64px)] px-4 py-7 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="h-3 w-36 rounded bg-[#d7dde4]" />
        <div className="mt-2 h-9 w-48 rounded-lg bg-[#d7dde4]" />
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 rounded-xl border border-[#d7dde4] bg-white/80" />
          ))}
        </div>
        <div className="mt-6 h-64 rounded-xl border border-[#d7dde4] bg-white/80" />
      </div>
    </main>
  );
}
