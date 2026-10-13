/**
 * BookingFilters — search and filter controls for the booking management page.
 *
 * Controls:
 *   - Text search (booking number or guest name)
 *   - Payment status dropdown
 *   - Check-in date range (from / to)
 *   - Clear all filters button
 */

import type { BookingFilterState } from '@/types/admin';
import type { PaymentStatus } from '@/types/booking';
import { PAYMENT_STATUS_LABELS } from '@/types/booking';

// ---- Types ----

interface BookingFiltersProps {
  filters: BookingFilterState;
  onChange: (filters: BookingFilterState) => void;
}

// ---- Payment status options ----

const PAYMENT_STATUS_OPTIONS: Array<{ value: PaymentStatus | ''; label: string }> = [
  { value: '', label: 'All Payments' },
  { value: 'unpaid', label: PAYMENT_STATUS_LABELS.unpaid },
  { value: 'pending', label: PAYMENT_STATUS_LABELS.pending },
  { value: 'paid', label: PAYMENT_STATUS_LABELS.paid },
  { value: 'partially_paid', label: PAYMENT_STATUS_LABELS.partially_paid },
  { value: 'refunded', label: PAYMENT_STATUS_LABELS.refunded },
  { value: 'failed', label: PAYMENT_STATUS_LABELS.failed },
];

// ---- Helpers ----

const EMPTY_FILTERS: BookingFilterState = {
  search: '',
  status: '',
  paymentStatus: '',
  dateFrom: '',
  dateTo: '',
};

function hasActiveFilter(filters: BookingFilterState): boolean {
  return (
    filters.search !== '' ||
    filters.paymentStatus !== '' ||
    filters.dateFrom !== '' ||
    filters.dateTo !== ''
  );
}

// ---- Shared input classes ----

const inputClass =
  'w-full rounded-xl border divide-warm-200 bg-white px-3 py-2 text-sm text-brand-950 ' +
  'placeholder-warm-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent ' +
  'transition-shadow duration-150';

// ---- Component ----

export function BookingFilters({ filters, onChange }: BookingFiltersProps) {
  function update(partial: Partial<BookingFilterState>) {
    onChange({ ...filters, ...partial });
  }

  const isActive = hasActiveFilter(filters);

  return (
    <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-4">
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-50">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-400 pointer-events-none">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803a7.5 7.5 0 0010.607 10.607z" />
            </svg>
          </span>
          <input
            id="booking-search"
            type="text"
            placeholder="Booking # or guest name…"
            value={filters.search}
            onChange={(e) => update({ search: e.target.value })}
            className={`${inputClass} pl-9`}
            aria-label="Search bookings"
          />
        </div>

        {/* Payment status */}
        <select
          id="booking-payment-filter"
          value={filters.paymentStatus}
          onChange={(e) => update({ paymentStatus: e.target.value as PaymentStatus | '' })}
          className={`${inputClass} w-full sm:w-44 cursor-pointer`}
          aria-label="Filter by payment status"
        >
          {PAYMENT_STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Date from */}
        <div className="flex items-center gap-2">
          <input
            id="booking-date-from"
            type="date"
            value={filters.dateFrom}
            onChange={(e) => update({ dateFrom: e.target.value })}
            className={`${inputClass} w-full sm:w-38`}
            aria-label="Check-in from date"
          />
          <span className="text-warm-400 text-sm shrink-0">→</span>
          <input
            id="booking-date-to"
            type="date"
            value={filters.dateTo}
            min={filters.dateFrom || undefined}
            onChange={(e) => update({ dateTo: e.target.value })}
            className={`${inputClass} w-full sm:w-38`}
            aria-label="Check-in to date"
          />
        </div>

        {/* Clear */}
        {isActive && (
          <button
            onClick={() => onChange(EMPTY_FILTERS)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-warm-600 hover:text-danger-500 hover:bg-danger-50 transition-colors duration-150 shrink-0"
            aria-label="Clear all filters"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
