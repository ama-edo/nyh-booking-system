/**
 * PromotionFilters — Phase 3.10 Pricing & Promotion.
 *
 * Status pill tabs with count badges, search input, and discount type filter dropdown.
 */

import type { PromotionFilterState } from '@/types/admin';
import type { PromotionStatus, DiscountType } from '@/types/pricing';

interface PromotionFiltersProps {
  filters: PromotionFilterState;
  onChange: (filters: PromotionFilterState) => void;
  statusCounts: Record<PromotionStatus | '', number>;
}

const STATUS_TABS: Array<{ value: PromotionStatus | ''; label: string }> = [
  { value: '', label: 'All Promotions' },
  { value: 'active', label: 'Active' },
  { value: 'expired', label: 'Expired' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'disabled', label: 'Disabled' },
];

export function PromotionFilters({
  filters,
  onChange,
  statusCounts,
}: PromotionFiltersProps) {
  const hasActiveFilters =
    Boolean(filters.search.trim()) ||
    Boolean(filters.status) ||
    Boolean(filters.discountType);

  function handleReset() {
    onChange({
      search: '',
      status: '',
      discountType: '',
    });
  }

  return (
    <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-4 space-y-4">
      {/* Top row: Status Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {STATUS_TABS.map((tab) => {
          const isSelected = filters.status === tab.value;
          const count = statusCounts[tab.value] ?? 0;

          return (
            <button
              key={tab.value || 'all'}
              type="button"
              onClick={() => onChange({ ...filters, status: tab.value })}
              className={[
                'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer',
                isSelected
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-warm-100 text-warm-700 hover:bg-warm-200',
              ].join(' ')}
            >
              <span>{tab.label}</span>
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

      {/* Second row: Search & Type dropdown */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-warm-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
          </div>
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search by promo code or campaign description..."
            className="w-full pl-9.5 pr-8 py-2 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950 placeholder-warm-400 font-mono text-xs"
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

        {/* Discount Type */}
        <div className="w-full sm:w-52 shrink-0">
          <select
            value={filters.discountType}
            onChange={(e) =>
              onChange({
                ...filters,
                discountType: (e.target.value as DiscountType | '') || '',
              })
            }
            className="w-full py-2 px-3 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
          >
            <option value="">All Discount Types</option>
            <option value="percentage">Percentage (%) Off</option>
            <option value="fixed">Fixed Amount (IDR) Off</option>
          </select>
        </div>

        {/* Reset */}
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
