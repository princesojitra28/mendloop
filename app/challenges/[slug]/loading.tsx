export default function Loading() {
  return (
    <main className="workspace-route min-h-[calc(100dvh-64px)] animate-pulse bg-[#10182c] p-3 motion-reduce:animate-none">
      <div className="mx-auto max-w-7xl">
        <div className="h-12 rounded-lg border border-white/10 bg-[#17213a]" />
        <div className="mt-3 grid min-h-[calc(100dvh-112px)] gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="rounded-lg border border-white/10 bg-[#17213a]" />
          <div className="grid gap-3">
            <div className="rounded-lg border border-white/10 bg-[#17213a]" />
            <div className="rounded-lg border border-white/10 bg-[#17213a]" />
          </div>
        </div>
      </div>
    </main>
  );
}
