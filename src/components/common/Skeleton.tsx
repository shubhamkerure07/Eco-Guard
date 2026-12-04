export function CardSkeletonGrid({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6" aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden animate-pulse"
        >
          <div className="h-44 bg-[var(--muted)]" />
          <div className="p-5 space-y-3">
            <div className="h-3 w-24 bg-[var(--muted)] rounded" />
            <div className="h-5 w-3/4 bg-[var(--muted)] rounded" />
            <div className="h-3 w-full bg-[var(--muted)] rounded" />
            <div className="h-3 w-2/3 bg-[var(--muted)] rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div
      className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 space-y-3 animate-pulse"
      aria-hidden="true"
    >
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-8 bg-[var(--muted)] rounded" />
      ))}
    </div>
  );
}
