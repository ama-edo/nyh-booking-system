/**
 * AdminSkeleton — admin-specific skeleton loading states.
 *
 * Uses the existing `.skeleton` CSS class defined in index.css.
 * Each variant matches the shape of the real content it replaces,
 * preventing layout shift when data loads.
 */

// ---- Stat Card Skeleton ----

/**
 * Matches the shape of StatCard.
 * Use on the Dashboard overview grid.
 */
export function StatCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border divide-warm-200 p-5 shadow-card">
      <div className="flex items-center justify-between mb-4">
        <div className="skeleton h-3.5 w-24 rounded" />
        <div className="skeleton w-10 h-10 rounded-xl" />
      </div>
      <div className="skeleton h-8 w-32 rounded mb-2" />
      <div className="skeleton h-3 w-20 rounded" />
    </div>
  );
}

// ---- Table Skeleton ----

interface TableSkeletonProps {
  /** Number of rows to render */
  rows?: number;
  /** Number of columns to render */
  cols?: number;
}

/**
 * Full table skeleton — header + rows.
 * Use when loading a data table (Bookings, Guests, Payments, etc.).
 */
export function TableSkeleton({ rows = 6, cols = 5 }: TableSkeletonProps) {
  return (
    <div className="bg-white rounded-2xl border divide-warm-200 shadow-card overflow-hidden">
      {/* Table header */}
      <div className="flex items-center gap-4 px-5 py-4 border-b divide-warm-200 bg-warm-50">
        {Array.from({ length: cols }).map((_, i) => (
          <div
            key={i}
            className={`skeleton h-3.5 rounded ${i === 0 ? 'w-32' : 'flex-1'}`}
          />
        ))}
      </div>
      {/* Table rows */}
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div
          key={rowIdx}
          className="flex items-center gap-4 px-5 py-4 border-b border-warm-100 last:border-0"
        >
          {Array.from({ length: cols }).map((_, colIdx) => (
            <div
              key={colIdx}
              className={`skeleton h-3.5 rounded ${colIdx === 0 ? 'w-28' : colIdx === cols - 1 ? 'w-16' : 'flex-1'
                }`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

// ---- Card Grid Skeleton ----

interface CardGridSkeletonProps {
  /** Number of cards */
  count?: number;
}

/**
 * Grid of skeleton cards.
 * Use when loading accommodation/unit card grids.
 */
export function CardGridSkeleton({ count = 4 }: CardGridSkeletonProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl border divide-warm-200 shadow-card p-5 flex flex-col gap-3"
        >
          <div className="skeleton h-36 rounded-xl" />
          <div className="skeleton h-4 w-3/4 rounded" />
          <div className="skeleton h-3 w-1/2 rounded" />
          <div className="flex gap-2 mt-auto pt-2">
            <div className="skeleton h-5 w-16 rounded-full" />
            <div className="skeleton h-5 w-20 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ---- Detail Skeleton ----

/**
 * Generic detail page skeleton — for booking detail, guest detail, etc.
 */
export function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      {/* Header card */}
      <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-6 flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <div className="skeleton w-12 h-12 rounded-xl" />
          <div className="flex flex-col gap-2 flex-1">
            <div className="skeleton h-5 w-48 rounded" />
            <div className="skeleton h-3.5 w-32 rounded" />
          </div>
          <div className="skeleton h-6 w-20 rounded-full" />
        </div>
      </div>
      {/* Content cards */}
      {[0, 1].map((i) => (
        <div
          key={i}
          className="bg-white rounded-2xl border divide-warm-200 shadow-card p-6 flex flex-col gap-4"
        >
          <div className="skeleton h-4 w-36 rounded" />
          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, j) => (
              <div key={j} className="flex flex-col gap-1.5">
                <div className="skeleton h-3 w-24 rounded" />
                <div className="skeleton h-4 w-32 rounded" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
