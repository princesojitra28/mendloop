export default function Loading() {
  return (
    <main className="workspace-route flex min-h-[calc(100dvh-64px)] flex-col animate-pulse bg-[#10182c] motion-reduce:animate-none">
      <div className="h-12 shrink-0 border-b border-white/10 bg-[#17213a] px-3 py-2">
        <div className="h-7 w-3/4 max-w-xl rounded bg-white/10" />
      </div>
      <div className="grid min-h-0 flex-1 lg:grid-cols-[360px_5px_minmax(0,1fr)_5px_272px]">
        <div className="border-r border-[#d6e2ec] bg-[#f4f9fc] p-3">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="mb-3 h-24 rounded-lg border border-[#d6e2ec] bg-white/70" />
          ))}
        </div>
        <div className="bg-[#d6e2ec]" />
        <div className="grid min-h-0 grid-rows-[minmax(0,1fr)_5px_224px]">
          <div className="grid min-h-0 sm:grid-cols-[192px_5px_minmax(0,1fr)]">
            <div className="border-r border-white/10 bg-[#10182c] p-3">
              {[0, 1, 2, 3, 4].map((item) => (
                <div key={item} className="mb-2 h-8 rounded bg-white/10" />
              ))}
            </div>
            <div className="bg-[#34405e]" />
            <div className="bg-[#17213a] p-3">
              <div className="h-8 border-b border-white/10" />
              <div className="mt-3 grid gap-2">
                {[0, 1, 2, 3, 4, 5].map((item) => (
                  <div key={item} className="h-4 rounded bg-white/10" />
                ))}
              </div>
            </div>
          </div>
          <div className="bg-[#34405e]" />
          <div className="border-t border-white/10 bg-[#10182c] p-3">
            <div className="h-7 w-32 rounded bg-white/10" />
            <div className="mt-3 h-12 rounded bg-white/10" />
          </div>
        </div>
        <div className="bg-[#34405e]" />
        <div className="border-l border-white/10 bg-[#17213a] p-3">
          <div className="h-7 w-32 rounded bg-white/10" />
          <div className="mt-3 h-20 rounded bg-white/10" />
        </div>
      </div>
    </main>
  );
}
