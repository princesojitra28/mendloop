export default function Loading() {
  return (
    <main className="signed-page min-h-[calc(100dvh-64px)] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto max-w-3xl animate-pulse">
        <div className="rounded-2xl border border-white/80 bg-white/80 p-6 sm:p-8">
          <div className="flex items-center gap-4">
            <div className="size-16 shrink-0 rounded-full bg-[#d6e2ec]" />
            <div className="flex-1">
              <div className="h-7 w-44 rounded bg-[#d6e2ec]" />
              <div className="mt-2 h-4 w-28 rounded bg-[#e2ebf3]" />
            </div>
          </div>
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <div className="h-24 rounded-xl border border-[#d6e2ec] bg-[#f4f9fc]" />
            <div className="h-24 rounded-xl border border-[#d6e2ec] bg-[#f4f9fc]" />
          </div>
        </div>
      </div>
    </main>
  );
}
