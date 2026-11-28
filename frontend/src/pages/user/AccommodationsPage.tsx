/**
 * AccommodationsPage — Phase 2.3
 *
 * Full-featured accommodation listing page with:
 *   - SearchWidget for date & guest adjustments
 *   - Responsive filter sidebar (desktop) & drawer sheet (mobile)
 *   - URL search parameter bidirectional synchronization
 *   - TanStack Query hook (useAccommodations) integration
 *   - Accommodation cards with real availability status
 *   - Skeleton loading, empty, and error states
 *   - Search context preservation to accommodation detail pages
 */

import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useUnits } from '@/hooks/useAccommodations';
import {
  AccommodationFilters,
  type FilterState,
} from '@/components/accommodations/AccommodationFilters';
import { UnitCard } from '@/components/accommodations/UnitCard';
import { AccommodationSkeletonGrid } from '@/components/accommodations/AccommodationSkeleton';
import { SearchWidget } from '@/components/shared/SearchWidget';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Button } from '@/components/ui/Button';
import { ACCOMMODATION_TYPE_LABELS, type AccommodationType } from '@/types/accommodation';
import { formatIDR } from '@/utils/currency';
import { formatShortDate } from '@/utils/date';

export function AccommodationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // ---- 1. Extract params from URL ----
  const checkIn = searchParams.get('checkIn') ?? '';
  const checkOut = searchParams.get('checkOut') ?? '';
  const adults = parseInt(searchParams.get('adults') ?? '1', 10);
  const children = parseInt(searchParams.get('children') ?? '0', 10);
  const typeParam = (searchParams.get('type') ?? '') as AccommodationType | '';
  const maxPriceParam = searchParams.get('maxPrice')
    ? parseInt(searchParams.get('maxPrice')!, 10)
    : undefined;
  const sortByParam = (searchParams.get('sortBy') ?? 'price_asc') as FilterState['sortBy'];

  // Current filter state
  const filters: FilterState = useMemo(
    () => ({
      type: typeParam,
      maxPrice: maxPriceParam,
      sortBy: sortByParam,
    }),
    [typeParam, maxPriceParam, sortByParam],
  );

  // ---- 2. Fetch Accommodations ----
  const searchPayload = useMemo(
    () => ({
      checkIn: checkIn || undefined,
      checkOut: checkOut || undefined,
      adults: isNaN(adults) ? 1 : adults,
      children: isNaN(children) ? 0 : children,
      type: filters.type || undefined,
      maxPrice: filters.maxPrice,
      sortBy: filters.sortBy,
    }),
    [checkIn, checkOut, adults, children, filters],
  );

  const { data: results, isLoading, isError, error, refetch } = useUnits(searchPayload);

  // Params forwarded to the room detail page (stay context only)
  const detailSearchParams = useMemo(() => {
    const next = new URLSearchParams();
    for (const key of ['checkIn', 'checkOut', 'adults', 'children']) {
      const val = searchParams.get(key);
      if (val) next.set(key, val);
    }
    return next.toString();
  }, [searchParams]);

  // ---- 3. Helper to update URL params ----
  function updateParams(newParams: Record<string, string | undefined>) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      for (const [key, val] of Object.entries(newParams)) {
        if (val === undefined || val === '') {
          next.delete(key);
        } else {
          next.set(key, val);
        }
      }
      return next;
    });
  }

  // Handle filter changes (from sidebar or sheet)
  function handleFilterChange(newFilters: FilterState) {
    updateParams({
      type: newFilters.type || undefined,
      maxPrice: newFilters.maxPrice ? String(newFilters.maxPrice) : undefined,
      sortBy: newFilters.sortBy !== 'price_asc' ? newFilters.sortBy : undefined,
    });
  }

  // Handle reset all filters
  function handleResetFilters() {
    updateParams({
      type: undefined,
      maxPrice: undefined,
      sortBy: undefined,
    });
  }

  // Handle reset dates
  function handleClearDates() {
    updateParams({
      checkIn: undefined,
      checkOut: undefined,
    });
  }

  // Handle search widget submit
  function handleSearchWidgetSubmit(params: {
    checkIn: string;
    checkOut: string;
    adults: number;
    children: number;
  }) {
    updateParams({
      checkIn: params.checkIn || undefined,
      checkOut: params.checkOut || undefined,
      adults: params.adults > 1 ? String(params.adults) : undefined,
      children: params.children > 0 ? String(params.children) : undefined,
    });
  }

  // Active filter counters & indicators
  const hasTypeFilter = Boolean(filters.type);
  const hasPriceFilter = filters.maxPrice !== undefined;
  const hasSortFilter = filters.sortBy !== 'price_asc';
  const hasDateFilter = Boolean(checkIn && checkOut);
  const activeFilterCount =
    (hasTypeFilter ? 1 : 0) + (hasPriceFilter ? 1 : 0) + (hasSortFilter ? 1 : 0);

  // Page title dynamic text
  const dynamicTitle = filters.type
    ? `${ACCOMMODATION_TYPE_LABELS[filters.type]} Rooms in Bali`
    : 'All Rooms in Bali';

  return (
    <div className="bg-warm-50/50 min-h-screen pb-20">
      {/* Top Search Bar Section */}
      <section className="bg-white border-b divide-warm-200 py-6 shadow-xs">
        <div className="container-site">
          <SearchWidget variant="inline" onSearch={handleSearchWidgetSubmit} />
        </div>
      </section>

      {/* Main Content Area */}
      <div className="container-site py-8">
        {/* Breadcrumb & Header */}
        <div className="mb-6">
          <nav aria-label="Breadcrumb" className="text-xs text-warm-600 mb-2">
            <span className="hover:text-brand-900 cursor-pointer">Home</span>
            <span className="mx-2 text-warm-300">/</span>
            <span className="text-brand-950 font-medium">Accommodations</span>
            {filters.type && (
              <>
                <span className="mx-2 text-warm-300">/</span>
                <span className="text-brand-950 font-medium">
                  {ACCOMMODATION_TYPE_LABELS[filters.type]}
                </span>
              </>
            )}
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-brand-950 tracking-tight">
                {dynamicTitle}
              </h1>
              <p className="text-sm text-warm-600 mt-1">
                {hasDateFilter ? (
                  <span>
                    Availability for <strong className="text-brand-950">{formatShortDate(checkIn)}</strong> to{' '}
                    <strong className="text-brand-950">{formatShortDate(checkOut)}</strong> ({adults} adult
                    {adults > 1 ? 's' : ''}
                    {children > 0 ? `, ${children} child${children > 1 ? 'ren' : ''}` : ''})
                  </span>
                ) : (
                  'Browse villas, private rooms, and dormitories with direct booking advantages.'
                )}
              </p>
            </div>

            {/* Mobile Filter Trigger */}
            <div className="flex items-center gap-2 lg:hidden">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsMobileFilterOpen(true)}
                className="relative gap-2"
              >
                <svg
                  className="w-4 h-4 text-warm-600"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75"
                  />
                </svg>
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-brand-500 text-white text-xs flex items-center justify-center font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {(hasTypeFilter || hasPriceFilter || hasDateFilter || hasSortFilter) && (
          <div className="flex flex-wrap items-center gap-2 mb-6 p-3 bg-white rounded-xl border divide-warm-200">
            <span className="text-xs font-semibold text-warm-600 uppercase tracking-wide mr-1">
              Active:
            </span>

            {hasTypeFilter && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-brand-50 text-brand-700 border border-brand-200">
                Type: {ACCOMMODATION_TYPE_LABELS[filters.type as AccommodationType]}
                <button
                  type="button"
                  onClick={() => updateParams({ type: undefined })}
                  className="hover:text-brand-900 focus:outline-none"
                  aria-label="Remove type filter"
                >
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </span>
            )}

            {hasPriceFilter && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-brand-50 text-brand-700 border border-brand-200">
                Max: {formatIDR(filters.maxPrice!)}
                <button
                  type="button"
                  onClick={() => updateParams({ maxPrice: undefined })}
                  className="hover:text-brand-900 focus:outline-none"
                  aria-label="Remove max price filter"
                >
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </span>
            )}

            {hasDateFilter && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gold-50 text-gold-700 border border-gold-200">
                Dates: {formatShortDate(checkIn)} - {formatShortDate(checkOut)}
                <button
                  type="button"
                  onClick={handleClearDates}
                  className="hover:text-gold-900 focus:outline-none"
                  aria-label="Remove dates filter"
                >
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </span>
            )}

            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs text-brand-600 hover:text-brand-800 font-semibold underline ml-auto"
            >
              Reset all filters
            </button>
          </div>
        )}

        {/* Layout Grid: Sidebar (Desktop) + Results (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          {/* Desktop Filter Sidebar */}
          <aside
            aria-label="Listing filters"
            className="hidden lg:block bg-white p-6 rounded-2xl border divide-warm-200 shadow-xs sticky top-24"
          >
            <AccommodationFilters
              filters={filters}
              onChange={handleFilterChange}
              resultCount={results?.length}
            />
          </aside>

          {/* Results Column */}
          <div className="lg:col-span-3">
            {/* Results Header Status */}
            <div className="flex items-center justify-between pb-4 mb-6 border-b divide-warm-200">
              <span className="text-sm font-medium text-brand-950">
                {isLoading
                  ? 'Searching rooms…'
                  : `${results?.length ?? 0} room${(results?.length ?? 0) !== 1 ? 's' : ''} found`}
              </span>

              {/* Quick sort for larger screens */}
              <div className="hidden sm:flex items-center gap-2">
                <label htmlFor="quick-sort" className="text-xs text-warm-600 whitespace-nowrap">
                  Sort by:
                </label>
                <select
                  id="quick-sort"
                  value={filters.sortBy}
                  onChange={(e) =>
                    updateParams({
                      sortBy: e.target.value !== 'price_asc' ? e.target.value : undefined,
                    })
                  }
                  className="text-xs border divide-warm-200 rounded-lg px-2.5 py-1.5 bg-white text-brand-950 focus:outline-none focus:ring-1 focus:ring-brand-500"
                >
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="name_asc">Name: A-Z</option>
                </select>
              </div>
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                <AccommodationSkeletonGrid count={6} />
              </div>
            )}

            {/* Error State */}
            {!isLoading && isError && (
              <div className="bg-white rounded-2xl p-8 border border-danger-200 text-center">
                <ErrorMessage
                  message={
                    error instanceof Error
                      ? error.message
                      : 'Unable to load accommodations. Please try again.'
                  }
                  onRetry={() => refetch()}
                />
              </div>
            )}

            {/* Empty State */}
            {!isLoading && !isError && results && results.length === 0 && (
              <div className="bg-white rounded-2xl border divide-warm-200 p-6">
                <EmptyState
                  title="No rooms match your criteria"
                  description="Try adjusting your dates, increasing your price range, or clearing filters to see available rooms."
                  action={{
                    label: 'Reset all filters',
                    onClick: handleResetFilters,
                  }}
                />
              </div>
            )}

            {/* Results Grid */}
            {!isLoading && !isError && results && results.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {results.map(({ unit, accommodation, isAvailable }) => (
                  <UnitCard
                    key={unit.id}
                    unit={unit}
                    accommodation={accommodation}
                    isAvailable={hasDateFilter ? isAvailable : undefined}
                    searchParams={detailSearchParams}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Sheet Modal */}
      {isMobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-brand-950/60 backdrop-blur-xs lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter accommodations"
        >
          {/* Backdrop click dismiss */}
          <div
            className="absolute inset-0"
            onClick={() => setIsMobileFilterOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer content */}
          <div className="relative w-full max-w-sm bg-white h-full p-6 shadow-2xl overflow-y-auto flex flex-col z-10 animate-in slide-in-from-right duration-300">
            <AccommodationFilters
              filters={filters}
              onChange={(newF) => {
                handleFilterChange(newF);
              }}
              onClose={() => setIsMobileFilterOpen(false)}
              resultCount={results?.length}
            />
          </div>
        </div>
      )}
    </div>
  );
}
