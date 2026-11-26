/**
 * BookingDetailPanel — right-side slide-over panel for booking details.
 *
 * Shows full booking information when a row is selected in BookingTable.
 * Sections:
 *   - Guest Info (name, email, phone, country)
 *   - Stay Details (property, unit, dates, nights, guests)
 *   - Financial Summary (subtotal, tax, discount, fees, grand total)
 *   - Notes (if present)
 *   - Status Actions (contextual buttons per booking state machine)
 *
 * Status changes are optimistic cache mutations — no real API in Phase 3.4.
 */

import { useEffect, useRef } from 'react';
import type { AdminBookingRow } from '@/types/admin';
import type { BookingStatus, PaymentStatus } from '@/types/booking';
import { BOOKING_STATUS_LABELS, PAYMENT_STATUS_LABELS } from '@/types/booking';
import { formatIDR } from '@/utils/currency';
import {
  BOOKING_STATUS_TRANSITIONS,
  BOOKING_STATUS_ACTION_LABELS,
  BOOKING_STATUS_DANGER_ACTIONS,
} from '@/services/adminBookingService';

// ---- Status Styles ----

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

// ---- Sub-components ----

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-warm-500">{label}</span>
      <span className="text-sm font-medium text-brand-950">{value}</span>
    </div>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-xs font-semibold text-warm-500 uppercase tracking-wide mb-3">
      {children}
    </h3>
  );
}

function Divider() {
  return <hr className="border-warm-100 my-4" />;
}

// ---- Props ----

interface BookingDetailPanelProps {
  booking: AdminBookingRow | null;
  onClose: () => void;
  onStatusChange: (bookingId: string, newStatus: BookingStatus) => void;
}

// ---- Component ----

export function BookingDetailPanel({
  booking,
  onClose,
  onStatusChange,
}: BookingDetailPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on Escape key
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Focus trap — focus the close button when panel opens
  useEffect(() => {
    if (booking) {
      panelRef.current?.querySelector<HTMLButtonElement>('[data-close-btn]')?.focus();
    }
  }, [booking?.id]);

  const isOpen = booking !== null;

  return (
    <>
      {/* ---- Backdrop ---- */}
      <div
        className={[
          'fixed inset-0 bg-brand-950/40 z-30 transition-opacity duration-300',
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        ].join(' ')}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* ---- Slide-over Panel ---- */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={booking ? `Booking ${booking.bookingNumber} details` : 'Booking details'}
        className={[
          'fixed top-0 right-0 h-full w-full max-w-120 bg-white shadow-modal z-40',
          'flex flex-col transition-transform duration-300 ease-in-out',
          isOpen ? 'translate-x-0' : 'translate-x-full',
        ].join(' ')}
      >
        {booking && (
          <>
            {/* ---- Header ---- */}
            <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-warm-100 shrink-0">
              <div>
                <p className="font-mono text-xs font-bold text-brand-500 mb-1">
                  {booking.bookingNumber}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${bookingStatusStyles[booking.status]}`}
                  >
                    {BOOKING_STATUS_LABELS[booking.status]}
                  </span>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${paymentStatusStyles[booking.paymentStatus]}`}
                  >
                    {PAYMENT_STATUS_LABELS[booking.paymentStatus]}
                  </span>
                </div>
              </div>
              <button
                data-close-btn
                onClick={onClose}
                className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-warm-500 hover:bg-warm-100 hover:text-brand-950 transition-colors duration-150"
                aria-label="Close booking details"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* ---- Scrollable Body ---- */}
            <div className="flex-1 overflow-y-auto admin-scrollbar px-5 py-5 space-y-0">

              {/* Guest Info */}
              <SectionHeader>Guest Information</SectionHeader>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 mb-4">
                <DetailRow label="Full Name" value={booking.guestName} />
                <DetailRow label="Country" value={booking.guestCountry} />
                <DetailRow
                  label="Email"
                  value={
                    <a href={`mailto:${booking.guestEmail}`} className="text-brand-500 hover:underline">
                      {booking.guestEmail}
                    </a>
                  }
                />
                <DetailRow
                  label="Phone"
                  value={
                    <a href={`tel:${booking.guestPhone}`} className="text-brand-500 hover:underline">
                      {booking.guestPhone}
                    </a>
                  }
                />
              </div>

              <Divider />

              {/* Stay Details */}
              <SectionHeader>Stay Details</SectionHeader>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 mb-4">
                <DetailRow label="Property" value={booking.accommodationName} />
                <DetailRow label="Unit" value={booking.unitName} />
                <DetailRow label="Check-in" value={booking.checkIn} />
                <DetailRow label="Check-out" value={booking.checkOut} />
                <DetailRow label="Nights" value={String(booking.nights)} />
                <DetailRow
                  label="Guests"
                  value={`${booking.adults} adult${booking.adults !== 1 ? 's' : ''}${booking.children > 0 ? `, ${booking.children} child${booking.children !== 1 ? 'ren' : ''}` : ''}`}
                />
              </div>

              <Divider />

              {/* Financial Summary */}
              <SectionHeader>Financial Summary</SectionHeader>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-warm-600">Subtotal</span>
                  <span className="text-brand-950">{formatIDR(booking.subtotal)}</span>
                </div>
                {booking.tax > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-warm-600">Tax</span>
                    <span className="text-brand-950">{formatIDR(booking.tax)}</span>
                  </div>
                )}
                {booking.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-warm-600">Discount</span>
                    <span className="text-success-700">−{formatIDR(booking.discount)}</span>
                  </div>
                )}
                {booking.additionalFees > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-warm-600">Additional Fees</span>
                    <span className="text-brand-950">{formatIDR(booking.additionalFees)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-warm-100 font-semibold">
                  <span className="text-brand-950">Grand Total</span>
                  <span className="text-brand-950 text-base">{formatIDR(booking.grandTotal)}</span>
                </div>
              </div>

              {/* Notes */}
              {booking.notes && (
                <>
                  <Divider />
                  <SectionHeader>Notes</SectionHeader>
                  <p className="text-sm text-warm-700 bg-warm-50 rounded-xl p-3 leading-relaxed mb-4">
                    {booking.notes}
                  </p>
                </>
              )}

              {/* Status Actions */}
              {(() => {
                const nextStatuses = BOOKING_STATUS_TRANSITIONS[booking.status];
                if (nextStatuses.length === 0) return null;
                return (
                  <>
                    <Divider />
                    <SectionHeader>Actions</SectionHeader>
                    <div className="flex flex-col gap-2">
                      {nextStatuses.map((nextStatus) => {
                        const label = BOOKING_STATUS_ACTION_LABELS[nextStatus] ?? BOOKING_STATUS_LABELS[nextStatus];
                        const isDanger = BOOKING_STATUS_DANGER_ACTIONS.includes(nextStatus);
                        return (
                          <button
                            key={nextStatus}
                            onClick={() => onStatusChange(booking.id, nextStatus)}
                            className={[
                              'w-full px-4 py-2.5 rounded-xl text-sm font-semibold',
                              'transition-colors duration-150 focus-visible:outline',
                              isDanger
                                ? 'bg-danger-50 text-danger-700 hover:bg-danger-100 focus-visible:outline-danger-500'
                                : 'bg-brand-500 text-white hover:bg-brand-600 focus-visible:outline-brand-500',
                            ].join(' ')}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </>
                );
              })()}
            </div>
          </>
        )}
      </div>
    </>
  );
}
