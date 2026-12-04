export function CardSkeletonGrid({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6" aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden animate-pulse"
        >
          <div className="h-44 bg-[#E5EAE2]" />
          <div className="p-5 space-y-3">
            <div className="h-3 w-24 bg-[#E5EAE2] rounded-sm" />
            <div className="h-5 w-3/4 bg-[#E5EAE2] rounded-sm" />
            <div className="h-3 w-full bg-[#ECEFE9] rounded-sm" />
            <div className="h-3 w-2/3 bg-[#ECEFE9] rounded-sm" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="bg-white border border-[#D5DCD2] rounded-sm p-4 space-y-3 animate-pulse" aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-8 bg-[#ECEFE9] rounded-sm" />
      ))}
    </div>
  );
}
