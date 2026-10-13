/**
 * BookingReviewSummary — Phase 2.7
 *
 * Full review & summary component (Step 2 of the booking flow):
 *   - Comprehensive stay breakdown (property, room, dates, nights, guests)
 *   - Primary guest information verification with quick-edit trigger
 *   - Detailed IDR price calculation breakdown
 *   - Important policies (check-in/out WITA hours, cancellation terms)
 *   - Terms agreement checkbox requirement
 *   - Progression CTA leading to Payment (Phase 2.8)
 */

import { useState } from 'react';
import type { Accommodation, AccommodationUnit } from '@/types/accommodation';
import { ACCOMMODATION_TYPE_LABELS } from '@/types/accommodation';
import type { BookingGuestDetails } from './GuestInformationForm';
import { calculateNights, formatShortDate } from '@/utils/date';
import { calculatePriceBreakdown } from '@/utils/pricing';
import { formatIDR } from '@/utils/currency';
import { Button } from '@/components/ui/Button';

interface BookingReviewSummaryProps {
  accommodation: Accommodation;
  unit: AccommodationUnit;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  guestDetails: BookingGuestDetails;
  onEditGuest: () => void;
  onProceedToPayment: () => void;
}

export function BookingReviewSummary({
  accommodation,
  unit,
  checkIn,
  checkOut,
  adults,
  children,
  guestDetails,
  onEditGuest,
  onProceedToPayment,
}: BookingReviewSummaryProps) {
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const nights = calculateNights(checkIn, checkOut);
  const breakdown = calculatePriceBreakdown(unit.pricePerNight, checkIn, checkOut);
  const displayImage =
    unit.images?.[0] || accommodation.images?.[0] || '/images/category-private-room.jpg';

  return (
    <div className="space-y-6">
      {/* Step Header */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border divide-warm-200 shadow-xs">
        <div className="flex items-center gap-2 mb-1">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-100 text-brand-800">
            Step 2 of 3
          </span>
          <span className="text-xs text-warm-500">• Final Review</span>
        </div>
        <h2 className="text-2xl font-bold text-brand-950 tracking-tight">
          Review Your Reservation Details
        </h2>
        <p className="text-xs text-warm-600 mt-1">
          Please verify your stay itinerary and guest contact information before proceeding to payment.
        </p>
      </div>

      {/* 1. Property & Room Stay Overview */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border divide-warm-200 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row gap-5 pb-6 border-b border-warm-100">
          <img
            src={displayImage}
            alt={unit.name}
            className="w-full sm:w-36 h-36 rounded-2xl object-cover shrink-0 border divide-warm-200 shadow-xs"
          />
          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-2xs font-semibold px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700">
                {ACCOMMODATION_TYPE_LABELS[accommodation.type]}
              </span>
              <span className="text-xs text-warm-500">• {accommodation.location}</span>
            </div>
            <h3 className="text-lg font-bold text-brand-950">{accommodation.name}</h3>
            <p className="text-sm font-semibold text-gold-600">{unit.name}</p>
            <p className="text-xs text-warm-500">{accommodation.address}</p>

            <div className="flex flex-wrap gap-2 pt-1">
              {unit.amenities.slice(0, 4).map((a) => (
                <span
                  key={a.id}
                  className="inline-flex items-center gap-1 text-2xs text-warm-600 bg-warm-50 px-2 py-0.5 rounded-md"
                >
                  <span>{a.icon}</span>
                  <span>{a.name}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Stay Dates Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-2xl bg-warm-50/80 border border-warm-100 text-xs">
          <div>
            <span className="text-2xs uppercase tracking-wider font-bold text-warm-500 block mb-1">
              Check-In Date
            </span>
            <span className="text-sm font-bold text-brand-950 block">
              {formatShortDate(checkIn)}
            </span>
            <span className="text-2xs text-warm-500">From 14:00 WITA</span>
          </div>

          <div>
            <span className="text-2xs uppercase tracking-wider font-bold text-warm-500 block mb-1">
              Check-Out Date
            </span>
            <span className="text-sm font-bold text-brand-950 block">
              {formatShortDate(checkOut)}
            </span>
            <span className="text-2xs text-warm-500">Before 12:00 WITA</span>
          </div>

          <div>
            <span className="text-2xs uppercase tracking-wider font-bold text-warm-500 block mb-1">
              Total Duration
            </span>
            <span className="text-sm font-bold text-brand-950 block">
              {nights} Night{nights !== 1 ? 's' : ''}
            </span>
            <span className="text-2xs text-warm-500">Standard stay</span>
          </div>

          <div>
            <span className="text-2xs uppercase tracking-wider font-bold text-warm-500 block mb-1">
              Guests
            </span>
            <span className="text-sm font-bold text-brand-950 block">
              {adults} Adult{adults > 1 ? 's' : ''}
              {children > 0 ? `, ${children} Child` : ''}
            </span>
            <span className="text-2xs text-warm-500">Up to {unit.capacity} capacity</span>
          </div>
        </div>
      </div>

      {/* 2. Primary Guest Information */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border divide-warm-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-warm-100">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-success-500" />
            <h3 className="font-bold text-base text-brand-950">Primary Guest Contact</h3>
          </div>
          <Button variant="outline" size="sm" onClick={onEditGuest} className="text-xs">
            Edit Details
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="text-warm-500 block mb-0.5">Full Name</span>
            <span className="font-semibold text-brand-950 text-sm">{guestDetails.fullName}</span>
          </div>
          <div>
            <span className="text-warm-500 block mb-0.5">Email Address</span>
            <span className="font-semibold text-brand-950">{guestDetails.email}</span>
          </div>
          <div>
            <span className="text-warm-500 block mb-0.5">Phone / WhatsApp</span>
            <span className="font-semibold text-brand-950">{guestDetails.phone}</span>
          </div>
          <div>
            <span className="text-warm-500 block mb-0.5">Country of Residence</span>
            <span className="font-semibold text-brand-950">{guestDetails.country}</span>
          </div>
          <div>
            <span className="text-warm-500 block mb-0.5">Estimated Check-In</span>
            <span className="font-semibold text-brand-950">{guestDetails.estimatedArrival}</span>
          </div>
          {guestDetails.specialRequests && (
            <div className="sm:col-span-2 md:col-span-3 pt-2">
              <span className="text-warm-500 block mb-0.5">Special Requests</span>
              <p className="font-medium text-brand-950 italic bg-warm-50 p-2.5 rounded-xl border border-warm-100">
                "{guestDetails.specialRequests}"
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 3. Detailed Price Breakdown */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border divide-warm-200 shadow-xs space-y-4">
        <h3 className="font-bold text-base text-brand-950 pb-3 border-b border-warm-100">
          Payment Breakdown
        </h3>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between text-warm-700">
            <span>
              {formatIDR(unit.pricePerNight)} × {nights} night{nights !== 1 ? 's' : ''}
            </span>
            <span className="font-semibold text-brand-950">{formatIDR(breakdown.subtotal)}</span>
          </div>

          <div className="flex justify-between text-warm-700">
            <span>Taxes and government fees</span>
            <span className="text-success-700 font-medium">Included</span>
          </div>

          <div className="flex justify-between text-warm-700">
            <span>Service & cleaning charges</span>
            <span className="text-success-700 font-medium">Included</span>
          </div>

          <div className="pt-4 border-t divide-warm-200 flex justify-between items-baseline">
            <div>
              <span className="text-base font-bold text-brand-950 block">Grand Total</span>
              <span className="text-2xs text-warm-500">Payable in IDR</span>
            </div>
            <span className="text-2xl font-bold text-gold-600">
              {formatIDR(breakdown.grandTotal)}
            </span>
          </div>
        </div>
      </div>

      {/* 4. Stay Policies & Important Notice */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border divide-warm-200 shadow-xs space-y-4 text-xs">
        <h3 className="font-bold text-base text-brand-950 pb-2 border-b border-warm-100">
          Stay Policies & House Rules
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-warm-700">
          <div className="p-3.5 rounded-xl bg-warm-50/60 border border-warm-100 space-y-1">
            <span className="font-semibold text-brand-950 block">🕒 Check-in / Check-out</span>
            <p>
              Check-in begins at 14:00 WITA. Check-out is strictly before 12:00 WITA to allow room preparation.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-warm-50/60 border border-warm-100 space-y-1">
            <span className="font-semibold text-brand-950 block">🛡️ Cancellation Terms</span>
            <p>
              Free cancellation up to 48 hours prior to check-in. Manageable through My Booking.
            </p>
          </div>
        </div>
      </div>

      {/* 5. Agreement & Confirmation Controls */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border divide-warm-200 shadow-xs space-y-6">
        <label className="flex items-start gap-3 cursor-pointer select-none">
          <input
            id="terms-agreement"
            type="checkbox"
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(e.target.checked)}
            className="w-5 h-5 rounded border-warm-300 text-brand-500 focus:ring-brand-500 mt-0.5 cursor-pointer"
          />
          <span className="text-xs md:text-sm text-warm-700 leading-relaxed">
            I have reviewed the reservation summary and agree to the{' '}
            <span className="font-semibold text-brand-950">Terms of Service</span>,{' '}
            <span className="font-semibold text-brand-950">House Rules</span>, and the{' '}
            <span className="font-semibold text-brand-950">Cancellation Policy</span>.
          </span>
        </label>

        <div className="pt-4 border-t border-warm-100 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
          <Button type="button" variant="outline" onClick={onEditGuest}>
            ← Back to Guest Details
          </Button>

          <Button
            type="button"
            variant="primary"
            size="lg"
            disabled={!agreedToTerms}
            onClick={onProceedToPayment}
            className="w-full sm:w-auto min-w-56 text-base font-bold shadow-md hover:shadow-lg transition-all"
          >
            Proceed to Payment →
          </Button>
        </div>
      </div>
    </div>
  );
}
