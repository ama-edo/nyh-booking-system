/**
 * CalendarBookingPopup — mini floating card shown when a booking block is clicked.
 *
 * Shows: Booking #, Guest, Dates, Nights, Status badge, Payment badge.
 * "View Booking →" links to /admin/bookings/:id.
 * Closes on Escape or backdrop click.
 */

import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { CalendarBookingBlock } from '@/types/admin';
import type { BookingStatus, PaymentStatus } from '@/types/booking';
import { BOOKING_STATUS_LABELS, PAYMENT_STATUS_LABELS } from '@/types/booking';

// ---- Status styles ----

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

// ---- Props ----

interface CalendarBookingPopupProps {
  block: CalendarBookingBlock | null;
  onClose: () => void;
}

// ---- Component ----

export function CalendarBookingPopup({ block, onClose }: CalendarBookingPopupProps) {
  // Close on Escape
  useEffect(() => {
    if (!block) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [block, onClose]);

  if (!block) return null;

  return (
    <>
      {/* Invisible backdrop */}
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Popup card — centered at bottom of screen for simplicity */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Booking ${block.bookingNumber} details`}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-85 max-w-[calc(100vw-2rem)]"
      >
        <div className="bg-white rounded-2xl border divide-warm-200 shadow-modal p-4 animate-fade-in">
          {/* Header */}
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <p className="font-mono text-xs font-bold text-brand-500">{block.bookingNumber}</p>
              <p className="font-semibold text-brand-950 text-sm mt-0.5">{block.guestName}</p>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-warm-400 hover:bg-warm-100 hover:text-brand-950 transition-colors shrink-0"
              aria-label="Close popup"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Dates */}
          <p className="text-xs text-warm-600 mb-3">
            <span className="font-medium text-brand-950">{block.checkIn}</span>
            <span className="mx-1.5 text-warm-400">→</span>
            <span className="font-medium text-brand-950">{block.checkOut}</span>
            <span className="ml-1.5 text-warm-400">({block.nights} nights)</span>
          </p>

          {/* Badges */}
          <div className="flex items-center gap-2 mb-4">
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${bookingStatusStyles[block.status]}`}>
              {BOOKING_STATUS_LABELS[block.status]}
            </span>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${paymentStatusStyles[block.paymentStatus]}`}>
              {PAYMENT_STATUS_LABELS[block.paymentStatus]}
            </span>
          </div>

          {/* View Booking link */}
          <Link
            to={`/admin/bookings/${block.bookingId}`}
            onClick={onClose}
            className="flex items-center justify-center gap-1.5 w-full px-3 py-2 rounded-xl bg-brand-500 text-white text-sm font-semibold hover:bg-brand-600 transition-colors duration-150"
          >
            View Booking
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </Link>
        </div>
      </div>
    </>
  );
}
