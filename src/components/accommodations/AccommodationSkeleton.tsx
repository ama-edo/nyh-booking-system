/**
 * AccommodationSkeleton — Loading placeholder for AccommodationCard.
 * Uses the .skeleton CSS animation defined in index.css.
 */
export function AccommodationSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border divide-warm-200 shadow-sm">
      {/* Image skeleton */}
      <div className="aspect-4/3 skeleton" />

      {/* Content */}
      <div className="p-4 space-y-3">
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="skeleton h-4 w-4/5 rounded" />
        <div className="skeleton h-3 w-2/3 rounded" />
        <div className="flex gap-2">
          <div className="skeleton h-5 w-16 rounded-md" />
          <div className="skeleton h-5 w-20 rounded-md" />
          <div className="skeleton h-5 w-14 rounded-md" />
        </div>
        <div className="pt-2 border-t border-warm-100 flex justify-between">
          <div className="skeleton h-3 w-24 rounded" />
          <div className="skeleton h-5 w-28 rounded" />
        </div>
      </div>
    </div>
  );
}

/** Renders N skeleton cards */
export function AccommodationSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <AccommodationSkeleton key={i} />
      ))}
    </>
  );
}
