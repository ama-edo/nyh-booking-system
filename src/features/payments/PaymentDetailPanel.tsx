/**
 * PaymentDetailPanel — Phase 3.9 Payment Management.
 *
 * Slide-over panel displaying comprehensive transaction information:
 * - Transaction reference, date, and settled amount
 * - Operational status transitions ("Mark as Paid", "Issue Refund", "Mark as Failed")
 * - Associated reservation link and guest profile
 * - Payment method specifics and transaction audit notes
 */

import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { PaymentStatusBadge } from '@/components/ui/Badge';
import { formatIDR } from '@/utils/currency';
import type { AdminPaymentRow } from '@/types/admin';
import type { PaymentStatus } from '@/types/booking';
import type { PaymentMethod } from '@/types/payment';

interface PaymentDetailPanelProps {
  payment: AdminPaymentRow | null;
  onClose: () => void;
  onStatusChange: (paymentId: string, newStatus: PaymentStatus, bookingId?: string) => void;
}

const methodNames: Record<PaymentMethod, string> = {
  bank_transfer: 'Bank Transfer (Virtual Account)',
  credit_card: 'Credit Card (Visa / Mastercard)',
  debit_card: 'Debit Card',
  e_wallet: 'QRIS / Digital E-Wallet',
  cash: 'Cash (Pay on Arrival)',
  other: 'Other Method',
};

export function PaymentDetailPanel({
  payment,
  onClose,
  onStatusChange,
}: PaymentDetailPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on Escape
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Focus close button on open
  useEffect(() => {
    if (payment) {
      panelRef.current?.querySelector<HTMLButtonElement>('[data-close-btn]')?.focus();
    }
  }, [payment?.id]);

  const isOpen = payment !== null;

  return (
    <>
      {/* Backdrop */}
      <div
        className={[
          'fixed inset-0 bg-brand-950/40 z-30 transition-opacity duration-300',
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        ].join(' ')}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={payment ? `Transaction ${payment.transactionId}` : 'Transaction details'}
        className={[
          'fixed top-0 right-0 h-full w-full max-w-135 bg-white shadow-modal z-40',
          'flex flex-col transition-transform duration-300 ease-in-out',
          isOpen ? 'translate-x-0' : 'translate-x-full',
        ].join(' ')}
      >
        {payment && (
          <>
            {/* Header */}
            <div className="flex items-start justify-between gap-3 px-6 py-4.5 border-b border-warm-100 shrink-0 bg-white">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs text-warm-400 font-semibold uppercase tracking-wider">
                    {payment.transactionId}
                  </span>
                  <PaymentStatusBadge status={payment.status} />
                </div>
                <h2 className="text-lg font-bold text-brand-950 leading-tight">
                  Transaction Details
                </h2>
              </div>

              <button
                data-close-btn
                onClick={onClose}
                className="p-2 rounded-xl text-warm-500 hover:text-brand-950 hover:bg-warm-100 transition-colors"
                aria-label="Close transaction details"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Amount Display */}
              <div className="bg-warm-50/80 rounded-2xl border divide-warm-200/90 p-5 text-center">
                <span className="text-xs font-semibold text-warm-500 uppercase tracking-wider block mb-1">
                  Total Transaction Amount
                </span>
                <div className="text-3xl font-extrabold font-mono text-brand-950">
                  {formatIDR(payment.amount)}
                </div>
                <div className="text-xs text-warm-500 mt-1">
                  Settlement Currency: Indonesian Rupiah (IDR)
                </div>
              </div>

              {/* Status Actions */}
              <div className="bg-white rounded-2xl border divide-warm-200 p-4">
                <span className="text-xs font-semibold text-warm-600 uppercase tracking-wider block mb-3">
                  Payment Status Transitions
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  {payment.status !== 'paid' && (
                    <button
                      type="button"
                      onClick={() =>
                        onStatusChange(payment.id, 'paid', payment.bookingId)
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                      Mark as Paid
                    </button>
                  )}

                  {payment.status === 'paid' && (
                    <button
                      type="button"
                      onClick={() =>
                        onStatusChange(payment.id, 'refunded', payment.bookingId)
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
                      </svg>
                      Issue Full Refund
                    </button>
                  )}

                  {payment.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() =>
                        onStatusChange(payment.id, 'failed', payment.bookingId)
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-warm-100 hover:bg-danger-50 text-warm-700 hover:text-danger-700 text-xs font-semibold border divide-warm-200 transition-colors cursor-pointer"
                    >
                      Mark as Failed
                    </button>
                  )}
                </div>
              </div>

              {/* Transaction Specs */}
              <div>
                <h3 className="text-xs font-semibold text-warm-500 uppercase tracking-wider mb-3">
                  Transaction Metadata
                </h3>
                <div className="grid grid-cols-2 gap-3 bg-white border divide-warm-200 rounded-2xl p-4 text-xs">
                  <div>
                    <span className="text-warm-400 block mb-0.5">Payment Method</span>
                    <span className="font-semibold text-brand-950">
                      {methodNames[payment.method]}
                    </span>
                  </div>
                  <div>
                    <span className="text-warm-400 block mb-0.5">Created At</span>
                    <span className="font-medium text-brand-950">
                      {new Date(payment.createdAt).toLocaleString('en-GB')}
                    </span>
                  </div>
                  {payment.paidAt && (
                    <div>
                      <span className="text-warm-400 block mb-0.5">Settlement Timestamp</span>
                      <span className="font-medium text-emerald-700">
                        {new Date(payment.paidAt).toLocaleString('en-GB')}
                      </span>
                    </div>
                  )}
                  {payment.notes && (
                    <div className="col-span-2 pt-2 border-t border-warm-100">
                      <span className="text-warm-400 block mb-0.5">Audit Note</span>
                      <span className="text-warm-700 italic">
                        {payment.notes}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Linked Reservation */}
              <div className="bg-white border divide-warm-200 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-warm-500 uppercase tracking-wider">
                    Linked Reservation
                  </h3>
                  <Link
                    to={`/admin/bookings/${payment.bookingId}`}
                    className="text-xs font-semibold text-brand-600 hover:text-brand-900 transition-colors"
                  >
                    Open in Bookings →
                  </Link>
                </div>
                <div className="pt-1">
                  <div className="font-mono text-sm font-bold text-brand-950">
                    {payment.bookingNumber}
                  </div>
                  <div className="text-xs text-warm-600 mt-0.5">
                    {payment.accommodationName} — {payment.unitName}
                  </div>
                </div>
              </div>

              {/* Linked Guest */}
              <div className="bg-white border divide-warm-200 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-warm-500 uppercase tracking-wider">
                    Billed Guest
                  </h3>
                  {payment.guestId !== 'guest-manual' && (
                    <Link
                      to={`/admin/guests/${payment.guestId}`}
                      className="text-xs font-semibold text-brand-600 hover:text-brand-900 transition-colors"
                    >
                      View Profile →
                    </Link>
                  )}
                </div>
                <div className="pt-1">
                  <div className="font-semibold text-brand-950 text-sm">
                    {payment.guestName}
                  </div>
                  <div className="text-xs text-warm-500 mt-0.5">
                    {payment.guestEmail}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-warm-100 bg-warm-50/50 flex items-center justify-between shrink-0">
              <span className="text-xs text-warm-500">
                Payment Ref: <strong className="text-brand-950 font-mono">{payment.id}</strong>
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold bg-white hover:bg-warm-100 text-warm-700 border divide-warm-200 rounded-xl transition-colors cursor-pointer"
              >
                Close Panel
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
