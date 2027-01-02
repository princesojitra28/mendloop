"use client";

const BOXES = [0, 1, 2, 3, 4, 5, 6];

export default function LottieLoader({ label = "Loading..." }: { size?: number; label?: string }) {
  return (
    <div
      role="status"
      aria-label={label}
      className="flex min-h-[calc(100dvh-64px)] w-full flex-col items-center justify-center gap-4 px-4 py-12"
    >
      <div className="mendloop-diamond-stage" aria-hidden="true">
        <div className="mendloop-diamond-grid">
          {BOXES.map((i) => (
            <span key={i} className={`mendloop-diamond-box mendloop-box-${i}`} />
          ))}
        </div>
      </div>
      <p className="text-sm font-semibold text-[var(--signed-muted)]">{label}</p>
    </div>
  );
}
