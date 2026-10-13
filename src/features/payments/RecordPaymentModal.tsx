/**
 * RecordPaymentModal — Phase 3.9 Payment Management.
 *
 * Modal dialog for staff/front desk to manually record an offline payment (cash, EDC POS, bank transfer).
 */

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui';
import { useAdminBookings } from '@/hooks/useAdminBookings';
import type { PaymentMethod } from '@/types/payment';
import type { RecordPaymentInput } from '@/services/adminPaymentService';

interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: RecordPaymentInput) => Promise<void>;
}

export function RecordPaymentModal({
  isOpen,
  onClose,
  onSubmit,
}: RecordPaymentModalProps) {
  const { bookings } = useAdminBookings();

  // Available bookings that are pending or unpaid
  const pendingBookings = (bookings ?? []).filter(
    (b) => b.paymentStatus === 'unpaid' || b.paymentStatus === 'pending',
  );

  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [amount, setAmount] = useState('0');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedBookingId && (bookings ?? []).length > 0) {
      const defaultB = pendingBookings[0] || bookings?.[0];
      if (defaultB) {
        setSelectedBookingId(defaultB.id);
        setAmount(String(defaultB.grandTotal));
      }
    }
  }, [bookings, pendingBookings, selectedBookingId]);

  if (!isOpen) return null;

  function handleBookingChange(id: string) {
    setSelectedBookingId(id);
    const found = (bookings ?? []).find((b) => b.id === id);
    if (found) {
      setAmount(String(found.grandTotal));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amountNum = parseInt(amount, 10);
    if (isNaN(amountNum) || amountNum <= 0) {
      setError('Please enter a valid payment amount.');
      return;
    }

    const booking = (bookings ?? []).find((b) => b.id === selectedBookingId);
    if (!booking) {
      setError('Selected reservation could not be found.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      await onSubmit({
        bookingId: booking.id,
        bookingNumber: booking.bookingNumber,
        guestName: booking.guestName || 'Guest',
        guestEmail: booking.guestEmail || 'guest@example.com',
        accommodationName: booking.accommodationName,
        unitName: booking.unitName,
        amount: amountNum,
        method,
        notes: notes.trim() || undefined,
      });
      onClose();
    } catch {
      setError('Failed to record payment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-brand-950/40 backdrop-blur-xs z-50 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="record-payment-title"
          className="bg-white rounded-3xl border divide-warm-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-warm-100 bg-warm-50/50">
            <div>
              <h2 id="record-payment-title" className="text-lg font-bold text-brand-950">
                Record Payment
              </h2>
              <p className="text-xs text-warm-500 mt-0.5">
                Register an in-person, cash, or offline settlement.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-warm-400 hover:text-brand-950 hover:bg-warm-100 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-danger-50 border border-danger-200 text-danger-700 text-xs">
                {error}
              </div>
            )}

            {/* Target Booking */}
            <div>
              <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                Associated Reservation *
              </label>
              <select
                value={selectedBookingId}
                onChange={(e) => handleBookingChange(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
              >
                {pendingBookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.bookingNumber} — {b.accommodationName} ({b.paymentStatus})
                  </option>
                ))}
                {pendingBookings.length === 0 &&
                  (bookings ?? []).map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.bookingNumber} — {b.accommodationName}
                    </option>
                  ))}
              </select>
            </div>

            {/* Method & Amount */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                  Payment Method *
                </label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                  className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
                >
                  <option value="cash">Cash on Arrival</option>
                  <option value="credit_card">EDC Credit Card</option>
                  <option value="debit_card">EDC Debit Card</option>
                  <option value="bank_transfer">Direct Bank Transfer</option>
                  <option value="e_wallet">QRIS / E-Wallet</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                  Amount Received (IDR) *
                </label>
                <input
                  type="number"
                  required
                  min="1000"
                  step="50000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950 font-mono"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                Staff Reference / Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Paid in cash at reception desk upon check-in..."
                className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
              />
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-warm-100">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-xs font-semibold text-warm-600 hover:text-warm-900 bg-white hover:bg-warm-100 border divide-warm-200 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
                {isSubmitting ? 'Recording...' : 'Record Payment'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
