/**
 * BookingConfirmationPage — Phase 2.9 & 4.5
 *
 * Full-featured customer reservation confirmation and guest receipt:
 * Uses real Laravel backend via getBookingByNumber() React Query.
 */

import { useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getBookingByNumber } from '@/services/bookingService';
import { formatIDR } from '@/utils/currency';
import { formatShortDate } from '@/utils/date';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export function BookingConfirmationPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const bookingNumber = searchParams.get('bookingNumber') ?? '';

  const [copiedCode, setCopiedCode] = useState(false);
  const [lookupInput, setLookupInput] = useState('');

  const { data: booking, isLoading } = useQuery({
    queryKey: ['booking', 'confirmation', bookingNumber],
    queryFn: () => getBookingByNumber(bookingNumber),
    enabled: Boolean(bookingNumber),
    staleTime: 1000 * 60 * 5,
  });

  const handleCopyBookingNumber = () => {
    if (!booking) return;
    navigator.clipboard.writeText(booking.bookingNumber);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupInput.trim()) return;
    navigate(`/booking/confirmation?bookingNumber=${lookupInput.trim().toUpperCase()}`);
  };

  const getGoogleCalendarUrl = () => {
    if (!booking) return '#';
    const cleanCheckIn = booking.checkIn.replace(/-/g, '');
    const cleanCheckOut = booking.checkOut.replace(/-/g, '');
    const title = encodeURIComponent(`${booking.accommodationName} (${booking.unitName})`);
    const details = encodeURIComponent(
      `Reservation Reference: ${booking.bookingNumber}\nGuests: ${booking.adults} Adults, ${booking.children} Children\nTotal: ${formatIDR(booking.grandTotal)}\nAddress: ${booking.accommodationAddress || 'Bali, Indonesia'}`,
    );
    const location = encodeURIComponent(booking.accommodationAddress || 'Bali, Indonesia');
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${cleanCheckIn}/${cleanCheckOut}&details=${details}&location=${location}`;
  };

  const getWhatsAppUrl = () => {
    if (!booking) return '#';
    const message = encodeURIComponent(
      `Om Swastyastu / Hello NYH Bali Concierge! I have a confirmed reservation:\n• Booking Ref: ${booking.bookingNumber}\n• Property: ${booking.accommodationName}\n• Guest Name: ${booking.guestFullName || 'Guest'}\n• Dates: ${formatShortDate(booking.checkIn)} - ${formatShortDate(booking.checkOut)}\n\nI would like to confirm my arrival details. Thank you!`,
    );
    return `https://wa.me/6281234567890?text=${message}`;
  };

  const getGoogleMapsUrl = () => {
    if (!booking) return '#';
    const query = encodeURIComponent(`${booking.accommodationName}, ${booking.accommodationAddress || 'Bali'}`);
    return `https://www.google.com/maps/search/?api=1&query=${query}`;
  };

  if (isLoading) {
    return (
      <div className="bg-warm-50/50 py-16 md:py-24">
        <div className="container-site max-w-xl text-center space-y-4">
          <div className="skeleton w-16 h-16 rounded-full mx-auto" />
          <div className="skeleton h-8 w-2/3 mx-auto rounded-lg" />
          <div className="skeleton h-4 w-1/2 mx-auto rounded" />
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="bg-warm-50/50 py-16 md:py-24">
        <div className="container-site max-w-xl text-center space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-warm-100 text-warm-600 flex items-center justify-center mx-auto text-3xl shadow-xs">
            🔍
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold text-brand-950 tracking-tight">
              Lookup Your Reservation
            </h1>
            <p className="text-sm text-warm-600 max-w-md mx-auto">
              {bookingNumber
                ? `No reservation found matching reference code "${bookingNumber}". Please check your code and try again.`
                : 'Enter your booking confirmation reference (e.g. NYH-YYYYMM-XXXXX) to view your stay details.'}
            </p>
          </div>

          <form onSubmit={handleLookupSubmit} className="flex gap-2 max-w-md mx-auto">
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="e.g. NYH-202610-ABCDE"
              className="flex-1 px-4 py-2.5 rounded-xl border border-warm-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
            />
            <Button type="submit" size="md">
              Search
            </Button>
          </form>

          <div className="pt-2 flex items-center justify-center gap-4 text-xs">
            <Link to="/accommodations" className="text-brand-700 font-semibold hover:underline">
              ← Browse Accommodations
            </Link>
            <span className="text-warm-300">•</span>
            <Link to="/my-booking" className="text-warm-600 hover:text-brand-950">
              Customer My Booking Portal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isPaid = booking.paymentStatus === 'paid';
  const displayGuestName = booking.guestFullName || 'Valued Guest';
  const displayGuestEmail = booking.guestEmail || 'N/A';
  const displayGuestPhone = booking.guestPhone || 'N/A';
  const displayGuestCountry = booking.guestCountry || 'Indonesia';
  const displayAddress =
    booking.accommodationAddress || 'Jl. Raya Ubud, Ubud, Gianyar, Bali 80571';

  return (
    <div className="bg-warm-50/50 py-10 md:py-16">
      <div className="container-site max-w-4xl space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
          <nav aria-label="Breadcrumb" className="text-xs text-warm-600">
            <Link to="/" className="hover:text-brand-950 transition-colors">
              Home
            </Link>
            <span className="mx-2 text-warm-300">/</span>
            <Link to="/accommodations" className="hover:text-brand-950 transition-colors">
              Accommodations
            </Link>
            <span className="mx-2 text-warm-300">/</span>
            <span className="text-brand-950 font-medium">Confirmation</span>
          </nav>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              className="bg-white border-warm-300 text-warm-800 hover:bg-warm-50 shadow-2xs text-xs"
            >
              🖨️ Print / Save PDF
            </Button>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex"
            >
              <Button
                variant="outline"
                size="sm"
                className="bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100 shadow-2xs text-xs"
              >
                💬 WhatsApp Concierge
              </Button>
            </a>
          </div>
        </div>

        <div className="text-center space-y-3 print:hidden">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 text-3xl mb-1 shadow-xs animate-bounce">
            ✓
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-brand-950 tracking-tight">
            Reservation Confirmed!
          </h1>
          <p className="text-sm md:text-base text-warm-600 max-w-lg mx-auto">
            Terima kasih! Your reservation at <strong>{booking.accommodationName}</strong> is
            officially confirmed. We look forward to welcoming you to Bali.
          </p>
        </div>

        <div className="bg-white rounded-3xl border divide-warm-200 shadow-sm p-6 sm:p-10 space-y-8 print:border-none print:shadow-none print:p-0">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-warm-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif font-black text-2xl text-brand-950 tracking-tight">
                  NYH
                </span>
                <span className="text-xs text-warm-400">|</span>
                <span className="text-xs uppercase font-semibold text-warm-600 tracking-wider">
                  Official Guest Confirmation
                </span>
              </div>
              <p className="text-2xs text-warm-400 mt-1">
                Issued on {new Date(booking.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })} WITA
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant={isPaid ? 'success' : 'warning'} size="md">
                {isPaid ? '● Fully Paid' : '● Payment Pending'}
              </Badge>
              <Badge variant="neutral" size="md" className="border border-brand-300 text-brand-900">
                Confirmed
              </Badge>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-brand-50/70 border border-brand-100">
            <div>
              <span className="text-2xs font-bold text-brand-800 uppercase tracking-wider block">
                Booking Reference Code
              </span>
              <span className="text-2xl sm:text-3xl font-mono font-extrabold text-brand-950 tracking-wide mt-0.5 block">
                {booking.bookingNumber}
              </span>
              <span className="text-3xs text-warm-500 mt-1 block">
                Please quote this code for all communications and upon front desk check-in.
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyBookingNumber}
              className="bg-white hover:bg-brand-50 border-brand-200 text-brand-900 shrink-0 print:hidden text-xs"
            >
              {copiedCode ? '✓ Copied!' : '📋 Copy Code'}
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-brand-950 border-b border-warm-100 pb-2 flex items-center gap-2">
                <span>🏨</span> Stay & Property
              </h2>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-2xs text-warm-500 uppercase font-semibold">Accommodation</span>
                  <p className="font-bold text-brand-950 text-base">{booking.accommodationName}</p>
                  <p className="text-xs text-warm-700 font-medium">{booking.unitName}</p>
                </div>

                <div>
                  <span className="text-2xs text-warm-500 uppercase font-semibold">Property Address</span>
                  <p className="text-xs text-warm-800 leading-relaxed mt-0.5">{displayAddress}</p>
                  <a
                    href={getGoogleMapsUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-2xs text-brand-700 hover:underline font-semibold mt-1 print:hidden"
                  >
                    📍 Get Directions on Google Maps →
                  </a>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <div className="p-3 rounded-xl bg-warm-50 border divide-warm-200">
                    <span className="text-3xs text-warm-500 uppercase font-bold">Check-in</span>
                    <p className="font-bold text-brand-950 text-xs mt-0.5">
                      {formatShortDate(booking.checkIn)}
                    </p>
                    <p className="text-3xs text-warm-500 font-medium">From 14:00 WITA</p>
                  </div>

                  <div className="p-3 rounded-xl bg-warm-50 border divide-warm-200">
                    <span className="text-3xs text-warm-500 uppercase font-bold">Check-out</span>
                    <p className="font-bold text-brand-950 text-xs mt-0.5">
                      {formatShortDate(booking.checkOut)}
                    </p>
                    <p className="text-3xs text-warm-500 font-medium">Until 12:00 WITA</p>
                  </div>
                </div>

                <div className="flex justify-between py-1 text-warm-700">
                  <span>Duration</span>
                  <span className="font-semibold text-brand-950">
                    {booking.nights} Night{booking.nights > 1 ? 's' : ''}
                  </span>
                </div>

                <div className="flex justify-between py-1 text-warm-700">
                  <span>Guests</span>
                  <span className="font-semibold text-brand-950">
                    {booking.adults} Adult{booking.adults > 1 ? 's' : ''}
                    {booking.children > 0
                      ? `, ${booking.children} Child${booking.children > 1 ? 'ren' : ''}`
                      : ''}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-brand-950 border-b border-warm-100 pb-2 flex items-center gap-2">
                <span>👤</span> Guest Information
              </h2>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-2xs text-warm-500 uppercase font-semibold">Primary Guest</span>
                  <p className="font-bold text-brand-950 text-sm mt-0.5">{displayGuestName}</p>
                </div>

                <div>
                  <span className="text-2xs text-warm-500 uppercase font-semibold">Email Address</span>
                  <p className="text-xs text-warm-800 font-medium mt-0.5">{displayGuestEmail}</p>
                </div>

                <div>
                  <span className="text-2xs text-warm-500 uppercase font-semibold">Phone / WhatsApp</span>
                  <p className="text-xs text-warm-800 font-mono mt-0.5">{displayGuestPhone}</p>
                </div>

                <div>
                  <span className="text-2xs text-warm-500 uppercase font-semibold">Country of Residence</span>
                  <p className="text-xs text-warm-800 mt-0.5">{displayGuestCountry}</p>
                </div>

                {booking.estimatedArrivalTime && (
                  <div>
                    <span className="text-2xs text-warm-500 uppercase font-semibold">Estimated Arrival</span>
                    <p className="text-xs text-warm-800 font-medium mt-0.5">
                      Around {booking.estimatedArrivalTime} WITA
                    </p>
                  </div>
                )}

                {booking.notes && (
                  <div className="p-3 rounded-xl bg-warm-50 border divide-warm-200">
                    <span className="text-3xs text-warm-500 uppercase font-bold">Special Requests</span>
                    <p className="text-xs text-warm-700 italic mt-0.5">"{booking.notes}"</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-warm-100">
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-950 border-b border-warm-100 pb-2 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span>💳</span> Financial Breakdown
              </span>
              <span className="text-2xs font-normal text-warm-500">Currency: Indonesian Rupiah (IDR)</span>
            </h2>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-warm-600">
                <span>Room Rate Subtotal ({booking.nights} nights)</span>
                <span className="font-mono">{formatIDR(booking.subtotal)}</span>
              </div>

              {booking.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promotion Discount</span>
                  <span className="font-mono">-{formatIDR(booking.discount)}</span>
                </div>
              )}

              {booking.additionalFees > 0 && (
                <div className="flex justify-between text-warm-600">
                  <span>Service Fee</span>
                  <span className="font-mono">{formatIDR(booking.additionalFees)}</span>
                </div>
              )}

              <div className="flex justify-between text-warm-600">
                <span>Government Tax (11%)</span>
                <span className="font-mono">{formatIDR(booking.tax)}</span>
              </div>

              <div className="flex justify-between text-base font-extrabold text-brand-950 pt-3 border-t divide-warm-200">
                <span>Grand Total</span>
                <span className="text-lg font-mono text-brand-700">
                  {formatIDR(booking.grandTotal)}
                </span>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 space-y-2">
            <div className="font-bold flex items-center gap-2 text-amber-950 text-sm">
              <span>📋</span> Check-in Guidelines & Policies
            </div>
            <ul className="list-disc list-inside space-y-1 text-2xs leading-relaxed text-amber-950/80">
              <li>Present a valid government photo ID / passport at check-in.</li>
              <li>Early check-in or late check-out is subject to room availability upon request.</li>
              <li>Quiet hours are observed between 22:00 – 07:00 WITA.</li>
            </ul>
          </div>

          <div className="pt-6 border-t border-warm-100 flex flex-wrap items-center justify-between gap-4 print:hidden">
            <div className="flex items-center gap-3">
              <a
                href={getGoogleCalendarUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex"
              >
                <Button variant="outline" size="sm" className="text-xs">
                  📅 Add to Google Calendar
                </Button>
              </a>
              <Link to="/my-booking">
                <Button variant="outline" size="sm" className="text-xs">
                  Manage in My Booking
                </Button>
              </Link>
            </div>

            <Link to="/accommodations">
              <Button variant="primary" size="sm" className="text-xs">
                Explore More Properties →
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
