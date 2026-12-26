export default function Loading() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="max-w-2xl animate-pulse motion-reduce:animate-none">
        <div className="h-4 w-28 rounded bg-line" />
        <div className="mt-3 h-10 w-72 max-w-full rounded bg-line" />
        <div className="mt-3 h-5 w-full max-w-xl rounded bg-line" />
      </div>
      <div className="mt-6 rounded-lg border border-line bg-panel p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="grid gap-2">
              <div className="h-4 w-24 rounded bg-line" />
              <div className="h-10 rounded-md bg-bg" />
            </div>
          ))}
        </div>
        <div className="mt-4 h-10 w-24 rounded-md bg-line" />
      </div>
      <div className="mt-7 flex items-center justify-between gap-3">
        <div className="h-5 w-28 rounded bg-line" />
        <div className="h-4 w-52 max-w-[55%] rounded bg-line" />
      </div>
      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="h-64 animate-pulse rounded-lg border border-line bg-panel p-5 motion-reduce:animate-none">
            <div className="flex gap-2">
              <div className="h-6 w-20 rounded-full bg-line" />
              <div className="h-6 w-16 rounded-full bg-line" />
            </div>
            <div className="mt-5 h-7 w-3/4 rounded bg-line" />
            <div className="mt-3 h-4 w-24 rounded bg-line" />
            <div className="mt-5 flex gap-2">
              <div className="h-7 w-16 rounded-md bg-line" />
              <div className="h-7 w-20 rounded-md bg-line" />
            </div>
            <div className="mt-6 h-10 w-32 rounded-md bg-line" />
          </div>
        ))}
      </div>
    </main>
  );
}
