/**
 * AccommodationFilters — Phase 3.6 Accommodation Management.
 *
 * Search input, type pill tabs with counts, and status dropdown filter.
 */

import type { AccommodationFilterState } from '@/types/admin';
import type { AccommodationType, AccommodationStatus } from '@/types/accommodation';

interface AccommodationFiltersProps {
  filters: AccommodationFilterState;
  onChange: (filters: AccommodationFilterState) => void;
  typeCounts: Record<AccommodationType | '', number>;
}

const TYPE_OPTIONS: Array<{ value: AccommodationType | ''; label: string }> = [
  { value: '', label: 'All Types' },
  { value: 'private_room', label: 'Private Room' },
  { value: 'villa', label: 'Villa' },
  { value: 'dormitory', label: 'Dormitory' },
];

const STATUS_OPTIONS: Array<{ value: AccommodationStatus | ''; label: string }> = [
  { value: '', label: 'All Statuses' },
  { value: 'active', label: 'Active' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'inactive', label: 'Inactive' },
];

export function AccommodationFilters({
  filters,
  onChange,
  typeCounts,
}: AccommodationFiltersProps) {
  const hasActiveFilters =
    Boolean(filters.search.trim()) ||
    Boolean(filters.type) ||
    Boolean(filters.status);

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    onChange({ ...filters, search: e.target.value });
  }

  function handleTypeSelect(type: AccommodationType | '') {
    onChange({ ...filters, type });
  }

  function handleStatusChange(e: React.ChangeEvent<HTMLSelectElement>) {
    onChange({
      ...filters,
      status: (e.target.value as AccommodationStatus | '') || '',
    });
  }

  function handleReset() {
    onChange({
      search: '',
      type: '',
      status: '',
    });
  }

  return (
    <div className="bg-white rounded-2xl border border-warm-200 shadow-card p-4 space-y-4">
      {/* Top row: Type filter pills */}
      <div className="flex flex-wrap items-center gap-2">
        {TYPE_OPTIONS.map((opt) => {
          const isSelected = filters.type === opt.value;
          const count = typeCounts[opt.value] ?? 0;

          return (
            <button
              key={opt.value || 'all'}
              type="button"
              onClick={() => handleTypeSelect(opt.value)}
              className={[
                'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer',
                isSelected
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-warm-100 text-warm-700 hover:bg-warm-200',
              ].join(' ')}
            >
              <span>{opt.label}</span>
              <span
                className={[
                  'px-1.5 py-0.2 rounded-full text-[11px] font-bold',
                  isSelected
                    ? 'bg-brand-700/60 text-white'
                    : 'bg-warm-200/80 text-warm-600',
                ].join(' ')}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom row: Search & Status dropdown */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Search input */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-warm-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
          </div>
          <input
            type="text"
            value={filters.search}
            onChange={handleSearchChange}
            placeholder="Search by property name, location, or address..."
            className="w-full pl-9.5 pr-8 py-2 text-sm bg-warm-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors text-brand-950"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, search: '' })}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-warm-400 hover:text-warm-600"
              aria-label="Clear search"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Status dropdown */}
        <div className="w-full sm:w-48 shrink-0">
          <select
            value={filters.status}
            onChange={handleStatusChange}
            className="w-full py-2 px-3 text-sm bg-warm-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors text-brand-950"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Reset button */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-warm-600 hover:text-brand-700 hover:bg-warm-100 rounded-xl transition-colors cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
