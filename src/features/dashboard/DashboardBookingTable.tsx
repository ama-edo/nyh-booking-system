/**
 * DashboardBookingTable — compact booking list for the admin dashboard.
 *
 * Used for:
 *   - Today's Check-ins
 *   - Today's Check-outs
 *   - Recent Bookings
 *   - Upcoming Check-ins (next 7 days)
 *
 * Renders a responsive table with booking number, guest, property/unit,
 * dates, booking status badge, payment status badge, and total.
 */

import type { DashboardBookingRow } from '@/types/admin';
import type { BookingStatus, PaymentStatus } from '@/types/booking';
import { formatIDRCompact } from '@/utils/currency';
import { BOOKING_STATUS_LABELS, PAYMENT_STATUS_LABELS } from '@/types/booking';

// ---- Status Badge ----

const bookingStatusStyles: Record<BookingStatus, string> = {
  pending: 'bg-warning-50 text-warning-700',
  confirmed: 'bg-brand-50 text-brand-700',
  checked_in: 'bg-success-50 text-success-700',
  checked_out: 'bg-warm-100 text-warm-700',
  cancelled: 'bg-danger-50 text-danger-700',
  no_show: 'bg-warm-100 text-warm-600',
};

const paymentStatusStyles: Record<PaymentStatus, string> = {
  unpaid: 'bg-danger-50 text-danger-700',
  pending: 'bg-warning-50 text-warning-700',
  paid: 'bg-success-50 text-success-700',
  partially_paid: 'bg-gold-50 text-gold-700',
  refunded: 'bg-info-50 text-info-700',
  failed: 'bg-danger-50 text-danger-500',
};

function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${bookingStatusStyles[status]}`}
    >
      {BOOKING_STATUS_LABELS[status]}
    </span>
  );
}

function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${paymentStatusStyles[status]}`}
    >
      {PAYMENT_STATUS_LABELS[status]}
    </span>
  );
}

// ---- Props ----

interface DashboardBookingTableProps {
  title: string;
  rows: DashboardBookingRow[];
  /** Optional description shown when the list is empty */
  emptyMessage?: string;
}

// ---- Component ----

/**
 * DashboardBookingTable — premium compact table for dashboard booking lists.
 *
 * Horizontally scrollable on mobile so the layout never breaks.
 */
export function DashboardBookingTable({
  title,
  rows,
  emptyMessage = 'No bookings to show.',
}: DashboardBookingTableProps) {
  return (
    <div className="bg-white rounded-2xl border divide-warm-200 shadow-card overflow-hidden">
      {/* Card header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-warm-100">
        <h2 className="text-sm font-semibold text-brand-950">{title}</h2>
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-brand-50 text-brand-700 text-xs font-bold">
          {rows.length}
        </span>
      </div>

      {rows.length === 0 ? (
        <div className="py-10 flex flex-col items-center gap-2 text-center px-6">
          <svg
            className="w-8 h-8 text-warm-300"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
          </svg>
          <p className="text-sm text-warm-500">{emptyMessage}</p>
        </div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="w-full text-sm min-w-160">
            <thead>
              <tr className="bg-warm-50 border-b border-warm-100">
                <th className="text-left px-5 py-3 text-xs font-semibold text-warm-600 uppercase tracking-wide">
                  Booking
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-warm-600 uppercase tracking-wide">
                  Guest
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-warm-600 uppercase tracking-wide">
                  Property / Unit
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-warm-600 uppercase tracking-wide">
                  Dates
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-warm-600 uppercase tracking-wide">
                  Status
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-warm-600 uppercase tracking-wide">
                  Payment
                </th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-warm-600 uppercase tracking-wide">
                  Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-warm-50">
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-brand-50/40 transition-colors duration-150"
                >
                  <td className="px-5 py-3.5">
                    <span className="font-mono text-xs font-semibold text-brand-700">
                      {row.bookingNumber}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="font-medium text-brand-950 whitespace-nowrap">
                      {row.guestName}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col">
                      <span className="font-medium text-brand-950 leading-tight">
                        {row.accommodationName}
                      </span>
                      <span className="text-xs text-warm-500 leading-tight mt-0.5">
                        {row.unitName}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="text-warm-700">
                      {row.checkIn}
                    </span>
                    <span className="text-warm-400 mx-1">→</span>
                    <span className="text-warm-700">
                      {row.checkOut}
                    </span>
                    <span className="ml-1.5 text-xs text-warm-400">
                      ({row.nights}n)
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <BookingStatusBadge status={row.status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <PaymentStatusBadge status={row.paymentStatus} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <span className="font-semibold text-brand-950 whitespace-nowrap">
                      {formatIDRCompact(row.grandTotal)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
