/**
 * UnitFilters — Phase 3.7 Unit Management.
 *
 * Filter bar with search, parent property selector, category pills, operational status,
 * and live occupancy state filter.
 */

import { useAdminAccommodations } from '@/hooks/useAdminAccommodations';
import type { UnitFilterState } from '@/types/admin';
import type { AccommodationType, AccommodationStatus } from '@/types/accommodation';

interface UnitFiltersProps {
  filters: UnitFilterState;
  onChange: (filters: UnitFilterState) => void;
  typeCounts: Record<AccommodationType | '', number>;
}

const TYPE_OPTIONS: Array<{ value: AccommodationType | ''; label: string }> = [
  { value: '', label: 'All Categories' },
  { value: 'private_room', label: 'Private Room' },
  { value: 'villa', label: 'Villa' },
  { value: 'dormitory', label: 'Dormitory' },
];

export function UnitFilters({ filters, onChange, typeCounts }: UnitFiltersProps) {
  const { accommodations } = useAdminAccommodations();
  const hasActiveFilters =
    Boolean(filters.search.trim()) ||
    Boolean(filters.accommodationId) ||
    Boolean(filters.type) ||
    Boolean(filters.status) ||
    filters.occupancy !== 'all';

  function handleReset() {
    onChange({
      search: '',
      accommodationId: '',
      type: '',
      status: '',
      occupancy: 'all',
    });
  }

  return (
    <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-4 space-y-4">
      {/* Top row: Category Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {TYPE_OPTIONS.map((opt) => {
          const isSelected = filters.type === opt.value;
          const count = typeCounts[opt.value] ?? 0;

          return (
            <button
              key={opt.value || 'all'}
              type="button"
              onClick={() => onChange({ ...filters, type: opt.value })}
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
                  isSelected ? 'bg-brand-700/60 text-white' : 'bg-warm-200/80 text-warm-600',
                ].join(' ')}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Second row: Search & dropdowns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-warm-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
          </div>
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search unit name or property..."
            className="w-full pl-9.5 pr-8 py-2 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950 placeholder-warm-400"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, search: '' })}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-warm-400 hover:text-warm-600"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Property Selector */}
        <div>
          <select
            value={filters.accommodationId}
            onChange={(e) => onChange({ ...filters, accommodationId: e.target.value })}
            className="w-full py-2 px-3 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
          >
            <option value="">All Properties (All Sites)</option>
            {(accommodations ?? []).map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name} ({acc.units?.length ?? 0} units)
              </option>
            ))}
          </select>
        </div>

        {/* Occupancy Status */}
        <div>
          <select
            value={filters.occupancy}
            onChange={(e) =>
              onChange({
                ...filters,
                occupancy: e.target.value as UnitFilterState['occupancy'],
              })
            }
            className="w-full py-2 px-3 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
          >
            <option value="all">All Occupancy (Live)</option>
            <option value="occupied">Occupied (Guest In-House)</option>
            <option value="vacant">Vacant (Available)</option>
          </select>
        </div>

        {/* Operational Status & Reset */}
        <div className="flex items-center gap-2">
          <select
            value={filters.status}
            onChange={(e) =>
              onChange({
                ...filters,
                status: (e.target.value as AccommodationStatus | '') || '',
              })
            }
            className="w-full py-2 px-3 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="maintenance">Maintenance</option>
            <option value="inactive">Inactive</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center p-2 text-warm-500 hover:text-brand-700 hover:bg-warm-100 rounded-xl transition-colors shrink-0"
              title="Reset all filters"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
