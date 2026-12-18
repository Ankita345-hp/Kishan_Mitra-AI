export function SkeletonLine({ className = 'h-4 w-full' }) {
  return <div className={`animate-pulse rounded-md bg-slate-200/80 ${className}`} />;
}

export function SkeletonCard({ lines = 3 }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
      <SkeletonLine className="h-5 w-1/3" />
      {Array.from({ length: lines }).map((_, idx) => (
        <SkeletonLine
          key={idx}
          className={`h-3.5 ${idx === lines - 1 ? 'w-2/3' : 'w-full'}`}
        />
      ))}
    </div>
  );
}
