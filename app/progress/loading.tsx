export default function Loading() {
  return (
    <main className="signed-page min-h-[calc(100dvh-64px)] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto max-w-6xl animate-pulse motion-reduce:animate-none">
        <div className="h-9 w-20 rounded-lg bg-line" />
        <div className="mt-7 h-4 w-24 rounded bg-line" />
        <div className="mt-3 h-10 w-56 rounded bg-line" />
        <div className="mt-3 h-6 w-full max-w-xl rounded bg-line" />
        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-28 rounded-xl border border-line bg-panel p-5">
              <div className="h-4 w-32 rounded bg-line" />
              <div className="mt-4 h-9 w-16 rounded bg-line" />
            </div>
          ))}
        </div>
        <div className="mt-7 h-64 rounded-xl border border-line bg-panel" />
      </div>
    </main>
  );
}
