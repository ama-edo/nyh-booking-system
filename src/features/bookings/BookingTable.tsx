/**
 * BookingTable — sortable, filterable data table for the booking management page.
 *
 * Columns: Booking # · Guest · Property/Unit · Check-in · Check-out · Nights · Status · Payment · Total · Actions
 * - Click any row → opens the detail panel
 * - Click the same row again → closes the panel
 * - Supports client-side sort by any column header
 * - Shows AdminEmptyState when no rows match filters
 */

import { useState } from 'react';
import type { AdminBookingRow } from '@/types/admin';
import type { BookingStatus, PaymentStatus } from '@/types/booking';
import { BOOKING_STATUS_LABELS, PAYMENT_STATUS_LABELS } from '@/types/booking';
import { formatIDRCompact } from '@/utils/currency';
import { TableSkeleton } from '@/components/admin/AdminSkeleton';
import { AdminEmptyState } from '@/components/admin/AdminEmptyState';

// ---- Status Badges ----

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
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${bookingStatusStyles[status]}`}>
      {BOOKING_STATUS_LABELS[status]}
    </span>
  );
}

function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${paymentStatusStyles[status]}`}>
      {PAYMENT_STATUS_LABELS[status]}
    </span>
  );
}

// ---- Sort ----

type SortKey = keyof Pick<AdminBookingRow, 'bookingNumber' | 'guestName' | 'checkIn' | 'checkOut' | 'nights' | 'status' | 'grandTotal'>;
type SortDir = 'asc' | 'desc';

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  return (
    <svg
      className={`w-3.5 h-3.5 ml-1 inline-block transition-colors ${active ? 'text-brand-500' : 'text-warm-300'}`}
      fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true"
    >
      {dir === 'asc' && active
        ? <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
        : <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
      }
    </svg>
  );
}

// ---- Props ----

interface BookingTableProps {
  rows: AdminBookingRow[];
  isLoading: boolean;
  selectedId: string | null;
  onSelect: (row: AdminBookingRow) => void;
}

// ---- Component ----

export function BookingTable({ rows, isLoading, selectedId, onSelect }: BookingTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('checkIn');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  if (isLoading) return <TableSkeleton rows={8} cols={9} />;

  if (rows.length === 0) {
    return (
      <AdminEmptyState
        title="No bookings found"
        description="Try adjusting your search or filters."
      />
    );
  }

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  }

  const sorted = [...rows].sort((a, b) => {
    const va = a[sortKey];
    const vb = b[sortKey];
    const cmp = typeof va === 'number' && typeof vb === 'number'
      ? va - vb
      : String(va).localeCompare(String(vb));
    return sortDir === 'asc' ? cmp : -cmp;
  });

  function Th({ label, sortable, colKey }: { label: string; sortable?: boolean; colKey?: SortKey }) {
    const base = 'text-left px-4 py-3 text-xs font-semibold text-warm-600 uppercase tracking-wide select-none';
    if (!sortable || !colKey) {
      return <th className={base}>{label}</th>;
    }
    return (
      <th
        className={`${base} cursor-pointer hover:text-brand-700 transition-colors`}
        onClick={() => handleSort(colKey)}
        aria-sort={sortKey === colKey ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
      >
        {label}
        <SortIcon active={sortKey === colKey} dir={sortKey === colKey ? sortDir : 'asc'} />
      </th>
    );
  }

  return (
    <div className="bg-white rounded-2xl border divide-warm-200 shadow-card overflow-hidden">
      <div className="admin-table-wrapper">
        <table className="w-full text-sm min-w-225">
          <thead>
            <tr className="bg-warm-50 border-b divide-warm-200">
              <Th label="Booking #" sortable colKey="bookingNumber" />
              <Th label="Guest" sortable colKey="guestName" />
              <Th label="Property / Unit" />
              <Th label="Check-in" sortable colKey="checkIn" />
              <Th label="Check-out" sortable colKey="checkOut" />
              <Th label="Nights" sortable colKey="nights" />
              <Th label="Status" sortable colKey="status" />
              <Th label="Payment" />
              <Th label="Total" sortable colKey="grandTotal" />
              <th className="px-4 py-3" aria-label="Actions" />
            </tr>
          </thead>
          <tbody className="divide-y divide-warm-50">
            {sorted.map((row) => {
              const isSelected = selectedId === row.id;
              return (
                <tr
                  key={row.id}
                  onClick={() => onSelect(row)}
                  className={[
                    'cursor-pointer transition-colors duration-150',
                    isSelected
                      ? 'bg-brand-50 hover:bg-brand-100/60'
                      : 'hover:bg-warm-50',
                  ].join(' ')}
                  aria-selected={isSelected}
                >
                  {/* Booking # */}
                  <td className="px-4 py-3.5">
                    <span className="font-mono text-xs font-semibold text-brand-700 whitespace-nowrap">
                      {row.bookingNumber}
                    </span>
                  </td>

                  {/* Guest */}
                  <td className="px-4 py-3.5">
                    <span className="font-medium text-brand-950 whitespace-nowrap">{row.guestName}</span>
                  </td>

                  {/* Property / Unit */}
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col leading-tight">
                      <span className="font-medium text-brand-950">{row.accommodationName}</span>
                      <span className="text-xs text-warm-500 mt-0.5">{row.unitName}</span>
                    </div>
                  </td>

                  {/* Check-in */}
                  <td className="px-4 py-3.5 whitespace-nowrap text-warm-700">{row.checkIn}</td>

                  {/* Check-out */}
                  <td className="px-4 py-3.5 whitespace-nowrap text-warm-700">{row.checkOut}</td>

                  {/* Nights */}
                  <td className="px-4 py-3.5 text-warm-700">{row.nights}</td>

                  {/* Status */}
                  <td className="px-4 py-3.5">
                    <BookingStatusBadge status={row.status} />
                  </td>

                  {/* Payment */}
                  <td className="px-4 py-3.5">
                    <PaymentStatusBadge status={row.paymentStatus} />
                  </td>

                  {/* Total */}
                  <td className="px-4 py-3.5 whitespace-nowrap font-semibold text-brand-950">
                    {formatIDRCompact(row.grandTotal)}
                  </td>

                  {/* Chevron */}
                  <td className="px-4 py-3.5 text-right">
                    <svg
                      className={`w-4 h-4 ml-auto transition-transform duration-200 ${isSelected ? 'text-brand-500 rotate-90' : 'text-warm-300'}`}
                      fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Row count footer */}
      <div className="px-4 py-3 border-t border-warm-100 bg-warm-50/60">
        <p className="text-xs text-warm-500">
          Showing <span className="font-semibold text-brand-950">{rows.length}</span>{' '}
          {rows.length === 1 ? 'booking' : 'bookings'}
        </p>
      </div>
    </div>
  );
}
