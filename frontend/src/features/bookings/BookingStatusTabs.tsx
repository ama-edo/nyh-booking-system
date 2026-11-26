/**
 * BookingStatusTabs — horizontal filter tab bar for the booking management page.
 *
 * Tabs: All · Pending · Confirmed · Checked In · Checked Out · Cancelled · No Show
 * Each tab shows a count badge reflecting the number of bookings in that status.
 *
 * Usage:
 *   <BookingStatusTabs
 *     activeStatus=""
 *     counts={counts}
 *     onSelect={(status) => setFilter(status)}
 *   />
 */

import type { BookingStatus } from '@/types/booking';
import { BOOKING_STATUS_LABELS } from '@/types/booking';

// ---- Types ----

/** '' means "All" */
type StatusFilter = BookingStatus | '';

interface BookingStatusTabsProps {
  activeStatus: StatusFilter;
  /** Count per status + total count under '' key */
  counts: Record<StatusFilter, number>;
  onSelect: (status: StatusFilter) => void;
}

// ---- Tab config ----

const TABS: Array<{ status: StatusFilter; label: string }> = [
  { status: '', label: 'All' },
  { status: 'pending', label: BOOKING_STATUS_LABELS.pending },
  { status: 'confirmed', label: BOOKING_STATUS_LABELS.confirmed },
  { status: 'checked_in', label: BOOKING_STATUS_LABELS.checked_in },
  { status: 'checked_out', label: BOOKING_STATUS_LABELS.checked_out },
  { status: 'cancelled', label: BOOKING_STATUS_LABELS.cancelled },
  { status: 'no_show', label: BOOKING_STATUS_LABELS.no_show },
];

// ---- Component ----

export function BookingStatusTabs({ activeStatus, counts, onSelect }: BookingStatusTabsProps) {
  return (
    <div
      className="flex items-center gap-1 overflow-x-auto pb-px admin-scrollbar"
      role="tablist"
      aria-label="Filter bookings by status"
    >
      {TABS.map(({ status, label }) => {
        const count = counts[status] ?? 0;
        const isActive = activeStatus === status;
        return (
          <button
            key={status}
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(status)}
            className={[
              'flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap',
              'transition-colors duration-150 focus-visible:outline focus-visible:outline-brand-500',
              isActive
                ? 'bg-brand-500 text-white shadow-sm'
                : 'text-warm-700 hover:bg-warm-100 hover:text-brand-950',
            ].join(' ')}
          >
            {label}
            {count > 0 && (
              <span
                className={[
                  'inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full text-xs font-bold',
                  isActive ? 'bg-white/25 text-white' : 'bg-warm-200 text-warm-700',
                ].join(' ')}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
