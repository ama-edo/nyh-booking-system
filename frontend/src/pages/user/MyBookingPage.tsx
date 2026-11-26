/**
 * MyBookingPage — Phase 2.10 & 4.5
 *
 * Customer self-service booking portal:
 * Lookup by unique booking reference code using the real Laravel API.
 */

import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  getBookingByNumber,
  cancelBooking,
  type ConfirmedBookingRecord,
} from '@/services/bookingService';
import { formatIDR } from '@/utils/currency';
import { formatShortDate } from '@/utils/date';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export function MyBookingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const bookingParam = searchParams.get('bookingNumber') ?? '';

  const [referenceInput, setReferenceInput] = useState(bookingParam);
  const [searched, setSearched] = useState(Boolean(bookingParam));
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<ConfirmedBookingRecord[]>([]);

  // Modal states
  const [selectedBooking, setSelectedBooking] = useState<ConfirmedBookingRecord | null>(null);
  const [cancellingBooking, setCancellingBooking] = useState<ConfirmedBookingRecord | null>(null);
  const [cancellationReason, setCancellationReason] = useState('Change of travel dates');
  const [customReason, setCustomReason] = useState('');
  const [cancelFeedback, setCancelFeedback] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  // Initial lookup if URL param provided
  useState(() => {
    if (bookingParam) {
      setIsSearching(true);
      getBookingByNumber(bookingParam)
        .then((b) => {
          setResults(b ? [b] : []);
        })
        .finally(() => {
          setIsSearching(false);
        });
    }
  });

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCancelFeedback(null);

    const trimmed = referenceInput.trim().toUpperCase();
    if (!trimmed) return;

    setSearchParams({ bookingNumber: trimmed });
    setIsSearching(true);
    setSearched(true);

    try {
      const found = await getBookingByNumber(trimmed);
      setResults(found ? [found] : []);
    } catch {
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancellingBooking) return;
    const finalReason =
      cancellationReason === 'Other' && customReason.trim()
        ? customReason.trim()
        : cancellationReason;

    setIsCancelling(true);
    try {
      const res = await cancelBooking(cancellingBooking.bookingNumber, finalReason);
      if (res.success) {
        const updated = await getBookingByNumber(cancellingBooking.bookingNumber);
        if (updated) {
          setResults((prev) =>
            prev.map((b) => (b.bookingNumber === updated.bookingNumber ? updated : b)),
          );
          if (selectedBooking?.bookingNumber === updated.bookingNumber) {
            setSelectedBooking(updated);
          }
        }
        setCancelFeedback(
          `Reservation ${cancellingBooking.bookingNumber} has been successfully cancelled.`,
        );
      } else {
        setCancelFeedback(res.message || 'Failed to cancel booking.');
      }
    } finally {
      setIsCancelling(false);
      setCancellingBooking(null);
    }
  };

  const getStatusBadge = (status: ConfirmedBookingRecord['status']) => {
    switch (status) {
      case 'confirmed':
        return <Badge variant="success" size="sm">Confirmed</Badge>;
      case 'pending':
        return <Badge variant="warning" size="sm">Pending</Badge>;
      case 'checked_in':
        return <Badge variant="info" size="sm">Checked In</Badge>;
      case 'checked_out':
        return <Badge variant="neutral" size="sm">Checked Out</Badge>;
      case 'cancelled':
        return <Badge variant="danger" size="sm">Cancelled</Badge>;
      case 'no_show':
        return <Badge variant="danger" size="sm">No Show</Badge>;
      default:
        return <Badge variant="neutral" size="sm">{status}</Badge>;
    }
  };

  const getWhatsAppUrl = (booking: ConfirmedBookingRecord) => {
    const message = encodeURIComponent(
      `Om Swastyastu / Hello NYH Bali Concierge! I have a question regarding my reservation:\n• Ref: ${booking.bookingNumber}\n• Accommodation: ${booking.accommodationName}\n• Guest Name: ${booking.guestFullName || 'Guest'}\n• Dates: ${formatShortDate(booking.checkIn)} - ${formatShortDate(booking.checkOut)}`,
    );
    return `https://wa.me/6281234567890?text=${message}`;
  };

  return (
    <div className="bg-warm-50/50 min-h-screen py-10 md:py-16">
      <div className="container-site max-w-4xl space-y-8">
        <nav aria-label="Breadcrumb" className="text-xs text-warm-600">
          <Link to="/" className="hover:text-brand-950 transition-colors">
            Home
          </Link>
          <span className="mx-2 text-warm-300">/</span>
          <span className="text-brand-950 font-medium">My Booking</span>
        </nav>

        <div className="bg-white rounded-3xl border divide-warm-200 shadow-sm p-6 sm:p-10 space-y-6">
          <div className="text-center space-y-2 max-w-lg mx-auto">
            <h1 className="text-3xl font-extrabold text-brand-950 tracking-tight">
              Manage Your Reservation
            </h1>
            <p className="text-sm text-warm-600">
              Look up your booking by reference code to check your stay dates, payment status, or manage your reservation.
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="space-y-4 max-w-lg mx-auto">
            <div>
              <label
                htmlFor="booking-code-input"
                className="block text-xs font-semibold text-warm-700 mb-1.5"
              >
                Booking Reference Code
              </label>
              <div className="flex gap-2">
                <input
                  id="booking-code-input"
                  type="text"
                  value={referenceInput}
                  onChange={(e) => setReferenceInput(e.target.value)}
                  placeholder="e.g. NYH-202610-ABCDE"
                  className="flex-1 px-4 py-2.5 rounded-xl border border-warm-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500 uppercase tracking-wide bg-white"
                />
                <Button type="submit" size="md" disabled={isSearching}>
                  {isSearching ? 'Searching...' : 'Find Booking'}
                </Button>
              </div>
              <p className="text-3xs text-warm-500 mt-1">
                Sent to your email and printed on your reservation confirmation receipt.
              </p>
            </div>
          </form>
        </div>

        {cancelFeedback && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-lg">✓</span>
              <span>{cancelFeedback}</span>
            </div>
            <button
              type="button"
              onClick={() => setCancelFeedback(null)}
              className="text-emerald-700 text-xs font-bold hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {isSearching && (
          <div className="py-12 text-center text-sm text-warm-500">
            Searching reservation...
          </div>
        )}

        {searched && !isSearching && results.length === 0 && (
          <div className="bg-white rounded-3xl border divide-warm-200 p-12 text-center space-y-4">
            <div className="text-3xl">🔍</div>
            <h3 className="text-lg font-bold text-brand-950">No Booking Found</h3>
            <p className="text-xs text-warm-600 max-w-md mx-auto">
              We could not find any active booking matching reference "{referenceInput}". Please check your code.
            </p>
          </div>
        )}

        {results.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-brand-950">
              Found Reservation ({results.length})
            </h2>

            <div className="grid grid-cols-1 gap-4">
              {results.map((booking) => {
                const isPaid = booking.paymentStatus === 'paid';
                const canCancel =
                  booking.status === 'confirmed' || booking.status === 'pending';

                return (
                  <div
                    key={booking.id}
                    className="bg-white rounded-3xl border divide-warm-200 shadow-xs p-6 space-y-5 hover:border-warm-300 transition-all"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-warm-100">
                      <div>
                        <span className="text-2xs font-bold text-warm-400 uppercase tracking-wider block">
                          Reference Code
                        </span>
                        <span className="text-xl font-mono font-bold text-brand-950">
                          {booking.bookingNumber}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(booking.status)}
                        <Badge variant={isPaid ? 'success' : 'warning'} size="sm">
                          {isPaid ? 'Paid' : 'Pending'}
                        </Badge>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                      <div>
                        <span className="text-3xs text-warm-400 uppercase font-semibold block">
                          Accommodation
                        </span>
                        <p className="font-bold text-brand-950 text-sm mt-0.5">
                          {booking.accommodationName}
                        </p>
                        <p className="text-warm-600 text-2xs">{booking.unitName}</p>
                      </div>

                      <div>
                        <span className="text-3xs text-warm-400 uppercase font-semibold block">
                          Stay Dates
                        </span>
                        <p className="font-semibold text-brand-950 mt-0.5">
                          {formatShortDate(booking.checkIn)} → {formatShortDate(booking.checkOut)}
                        </p>
                        <p className="text-warm-500 text-2xs">{booking.nights} nights</p>
                      </div>

                      <div>
                        <span className="text-3xs text-warm-400 uppercase font-semibold block">
                          Guest & Party
                        </span>
                        <p className="font-semibold text-brand-950 mt-0.5">
                          {booking.guestFullName || 'Guest'}
                        </p>
                        <p className="text-warm-500 text-2xs">
                          {booking.adults} Adults{booking.children > 0 ? `, ${booking.children} Kids` : ''}
                        </p>
                      </div>

                      <div>
                        <span className="text-3xs text-warm-400 uppercase font-semibold block">
                          Total Amount
                        </span>
                        <p className="font-mono font-bold text-brand-700 text-base mt-0.5">
                          {formatIDR(booking.grandTotal)}
                        </p>
                        <p className="text-3xs text-warm-400">Taxes & fees included</p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-warm-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2">
                        <Link to={`/booking/confirmation?bookingNumber=${booking.bookingNumber}`}>
                          <Button variant="outline" size="sm" className="text-xs">
                            View Full Receipt →
                          </Button>
                        </Link>
                        <a
                          href={getWhatsAppUrl(booking)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex"
                        >
                          <Button
                            variant="outline"
                            size="sm"
                            className="bg-emerald-50 text-emerald-800 border-emerald-200 text-xs"
                          >
                            💬 Concierge
                          </Button>
                        </a>
                      </div>

                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => setCancellingBooking(booking)}
                          className="text-xs text-red-600 hover:text-red-800 font-semibold underline cursor-pointer"
                        >
                          Cancel Reservation
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Cancellation Modal */}
        {cancellingBooking && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
          >
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-5 shadow-2xl border border-warm-100">
              <div className="flex items-center gap-3 text-red-600">
                <span className="text-2xl">⚠️</span>
                <h3 className="font-bold text-lg text-brand-950">
                  Cancel Reservation
                </h3>
              </div>

              <div className="p-3 rounded-xl bg-warm-50 text-xs space-y-1">
                <p>
                  <strong>Reference:</strong> {cancellingBooking.bookingNumber}
                </p>
                <p>
                  <strong>Property:</strong> {cancellingBooking.accommodationName}
                </p>
                <p>
                  <strong>Dates:</strong> {formatShortDate(cancellingBooking.checkIn)} –{' '}
                  {formatShortDate(cancellingBooking.checkOut)}
                </p>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-warm-700">
                  Reason for Cancellation
                </label>
                <select
                  value={cancellationReason}
                  onChange={(e) => setCancellationReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-warm-300 text-xs focus:ring-2 focus:ring-brand-500 bg-white"
                >
                  <option value="Change of travel dates">Change of travel dates</option>
                  <option value="Found alternative accommodation">Found alternative accommodation</option>
                  <option value="Personal emergency">Personal emergency</option>
                  <option value="Flight / travel disruption">Flight / travel disruption</option>
                  <option value="Other">Other</option>
                </select>
                {cancellationReason === 'Other' && (
                  <input
                    type="text"
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    placeholder="Specify reason..."
                    className="w-full mt-2 px-3 py-2 rounded-xl border border-warm-300 text-xs focus:ring-2 focus:ring-brand-500 bg-white"
                  />
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isCancelling}
                  onClick={() => setCancellingBooking(null)}
                >
                  Keep Reservation
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={isCancelling}
                  onClick={handleConfirmCancel}
                >
                  {isCancelling ? 'Cancelling...' : 'Confirm Cancellation'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
