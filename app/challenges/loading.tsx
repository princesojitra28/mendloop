export default function Loading() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="max-w-2xl animate-pulse motion-reduce:animate-none">
        <div className="h-4 w-28 rounded bg-line" />
        <div className="mt-3 h-10 w-72 max-w-full rounded bg-line" />
        <div className="mt-3 h-5 w-full max-w-xl rounded bg-line" />
      </div>
      <div className="mt-6 h-36 rounded-lg border border-line bg-panel shadow-sm" />
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="h-64 animate-pulse rounded-lg border border-line bg-panel p-5 motion-reduce:animate-none">
            <div className="h-6 w-24 rounded bg-line" />
            <div className="mt-5 h-7 w-3/4 rounded bg-line" />
            <div className="mt-3 h-4 w-full rounded bg-line" />
            <div className="mt-2 h-4 w-2/3 rounded bg-line" />
          </div>
        ))}
      </div>
    </main>
  );
}
