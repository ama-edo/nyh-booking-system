/**
 * AccommodationFilters — sidebar filter panel for the accommodation listing.
 *
 * Desktop: persistent left sidebar
 * Mobile: slides up from bottom as a sheet (controlled by parent)
 *
 * Filter options:
 *   - Accommodation type (All / Private Room / Villa / Dormitory)
 *   - Price range (max price presets)
 *   - Sort order
 */

import type { AccommodationType } from '@/types/accommodation';
import { ACCOMMODATION_TYPE_LABELS } from '@/types/accommodation';
import type { AccommodationSearchParams } from '@/services/accommodationService';
import { Button } from '@/components/ui/Button';

interface FilterState {
  type: AccommodationType | '';
  maxPrice: number | undefined;
  sortBy: 'price_asc' | 'price_desc' | 'name_asc';
}

interface AccommodationFiltersProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  onClose?: () => void; // for mobile sheet close
  resultCount?: number;
}

const TYPE_OPTIONS: { value: AccommodationType | ''; label: string }[] = [
  { value: '', label: 'All Types' },
  { value: 'private_room', label: ACCOMMODATION_TYPE_LABELS.private_room },
  { value: 'villa', label: ACCOMMODATION_TYPE_LABELS.villa },
  { value: 'dormitory', label: ACCOMMODATION_TYPE_LABELS.dormitory },
];

const PRICE_OPTIONS: { value: number | undefined; label: string }[] = [
  { value: undefined, label: 'Any price' },
  { value: 200_000, label: 'Under Rp 200.000' },
  { value: 500_000, label: 'Under Rp 500.000' },
  { value: 1_500_000, label: 'Under Rp 1.500.000' },
  { value: 5_000_000, label: 'Under Rp 5.000.000' },
];

const SORT_OPTIONS: { value: FilterState['sortBy']; label: string }[] = [
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name_asc', label: 'Name: A-Z' },
];

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="pb-5 border-b border-warm-100 last:border-0">
      <h3 className="text-xs font-semibold text-warm-600 uppercase tracking-wider mb-3">
        {title}
      </h3>
      {children}
    </div>
  );
}

export function AccommodationFilters({
  filters,
  onChange,
  onClose,
  resultCount,
}: AccommodationFiltersProps) {
  function handleReset() {
    onChange({ type: '', maxPrice: undefined, sortBy: 'price_asc' });
  }

  const hasActiveFilters =
    filters.type !== '' ||
    filters.maxPrice !== undefined ||
    filters.sortBy !== 'price_asc';

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-semibold text-brand-950 text-sm">Filters</h2>
          {resultCount !== undefined && (
            <p className="text-xs text-warm-600 mt-0.5">{resultCount} results</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="text-xs text-brand-500 hover:text-brand-700 font-medium transition-colors"
            >
              Clear all
            </button>
          )}
          {/* Mobile close button */}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-warm-100 transition-colors lg:hidden"
              aria-label="Close filters"
            >
              <svg className="w-4 h-4 text-warm-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Filter sections */}
      <div className="flex flex-col gap-5 flex-1">

        {/* Accommodation Type */}
        <FilterSection title="Accommodation Type">
          <div className="flex flex-col gap-1.5">
            {TYPE_OPTIONS.map(({ value, label }) => (
              <label
                key={value}
                className="flex items-center gap-2.5 cursor-pointer group"
              >
                <input
                  type="radio"
                  name="type-filter"
                  value={value}
                  checked={filters.type === value}
                  onChange={() => onChange({ ...filters, type: value })}
                  className="w-4 h-4 accent-brand-500 cursor-pointer"
                />
                <span className={[
                  'text-sm transition-colors',
                  filters.type === value
                    ? 'text-brand-700 font-medium'
                    : 'text-[#4a4a4a] group-hover:text-brand-950',
                ].join(' ')}>
                  {label}
                </span>
              </label>
            ))}
          </div>
        </FilterSection>

        {/* Price Range */}
        <FilterSection title="Maximum Price / Night">
          <div className="flex flex-col gap-1.5">
            {PRICE_OPTIONS.map(({ value, label }) => (
              <label
                key={label}
                className="flex items-center gap-2.5 cursor-pointer group"
              >
                <input
                  type="radio"
                  name="price-filter"
                  checked={filters.maxPrice === value}
                  onChange={() => onChange({ ...filters, maxPrice: value })}
                  className="w-4 h-4 accent-brand-500 cursor-pointer"
                />
                <span className={[
                  'text-sm transition-colors',
                  filters.maxPrice === value
                    ? 'text-brand-700 font-medium'
                    : 'text-[#4a4a4a] group-hover:text-brand-950',
                ].join(' ')}>
                  {label}
                </span>
              </label>
            ))}
          </div>
        </FilterSection>

        {/* Sort */}
        <FilterSection title="Sort By">
          <select
            id="sort-by"
            value={filters.sortBy}
            onChange={(e) =>
              onChange({
                ...filters,
                sortBy: e.target.value as FilterState['sortBy'],
              })
            }
            className="w-full px-3 py-2 border border-warm-200 rounded-xl text-sm text-brand-950 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
          >
            {SORT_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </FilterSection>
      </div>

      {/* Mobile apply button */}
      {onClose && (
        <div className="mt-5 pt-4 border-t border-warm-100 lg:hidden">
          <Button variant="primary" fullWidth onClick={onClose}>
            Show {resultCount ?? ''} results
          </Button>
        </div>
      )}
    </div>
  );
}

/**
 * Derive AccommodationSearchParams from FilterState + URL search params.
 * Ensures the service receives the combined filter state.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function filtersToSearchParams(
  filters: FilterState,
  checkIn?: string,
  checkOut?: string,
  adults?: number,
  children?: number,
): AccommodationSearchParams {
  return {
    checkIn: checkIn || undefined,
    checkOut: checkOut || undefined,
    adults: adults ?? 1,
    children: children ?? 0,
    type: filters.type || undefined,
    maxPrice: filters.maxPrice,
    sortBy: filters.sortBy,
  };
}

export type { FilterState };