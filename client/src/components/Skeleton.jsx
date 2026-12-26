/**
 * Skeleton loading placeholders.
 * All variants use the shimmer animation defined in tailwind.config.js.
 */

/** Raw skeleton block — the base for everything else. */
export function Skeleton({ className = '', style }) {
  return (
    <div
      aria-hidden="true"
      style={style}
      className={`skeleton ${className}`}
    />
  );
}

export function SkeletonText({ lines = 3, className = '' }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className="h-4 rounded"
          style={{ width: i === lines - 1 ? '60%' : '100%' }}
        />
      ))}
    </div>
  );
}

export function SkeletonCard({ className = '' }) {
  return (
    <div className={`card space-y-4 ${className}`}>
      <div className="flex items-center gap-3">
        <Skeleton className="w-12 h-12 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 rounded w-3/4" />
          <Skeleton className="h-3 rounded w-1/2" />
        </div>
      </div>
      <SkeletonText lines={3} />
      <Skeleton className="h-9 rounded-xl w-full" />
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 4 }) {
  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex gap-4 pb-2 border-b border-slate-100">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-4 rounded flex-1" />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4 py-2">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton
              key={c}
              className="h-4 rounded flex-1"
              style={{ width: c === 0 ? '20%' : undefined }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function SkeletonShopCard() {
  return (
    <div className="card space-y-4">
      <Skeleton className="h-36 rounded-xl w-full" />
      <div className="space-y-2">
        <Skeleton className="h-5 rounded w-3/4" />
        <Skeleton className="h-3.5 rounded w-1/2" />
        <Skeleton className="h-3.5 rounded w-2/3" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-8 rounded-lg flex-1" />
        <Skeleton className="h-8 rounded-lg w-24" />
      </div>
    </div>
  );
}

export function SkeletonStat() {
  return (
    <div className="stat-card">
      <Skeleton className="w-12 h-12 rounded-xl shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3.5 rounded w-24" />
        <Skeleton className="h-6 rounded w-16" />
      </div>
    </div>
  );
}

export default Skeleton;
