/**
 * BookingSummaryCard — Phase 2.6 & 2.7
 *
 * Sticky reservation summary card displayed alongside the booking flow:
 *   - Property thumbnail, name, type, location
 *   - Room / Unit details
 *   - Check-in / Check-out dates and nights count
 *   - Guests summary
 *   - IDR price breakdown (Subtotal, Grand Total)
 */

import type { Accommodation, AccommodationUnit } from '@/types/accommodation';
import { ACCOMMODATION_TYPE_LABELS } from '@/types/accommodation';
import { calculateNights, formatShortDate } from '@/utils/date';
import { calculatePriceBreakdown } from '@/utils/pricing';
import { formatIDR } from '@/utils/currency';

interface BookingSummaryCardProps {
  accommodation: Accommodation;
  unit: AccommodationUnit;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
}

export function BookingSummaryCard({
  accommodation,
  unit,
  checkIn,
  checkOut,
  adults,
  children,
}: BookingSummaryCardProps) {
  const nights = calculateNights(checkIn, checkOut);
  const breakdown = calculatePriceBreakdown(unit.pricePerNight, checkIn, checkOut);
  const displayImage = unit.images?.[0] || accommodation.images?.[0] || '/images/category-private-room.jpg';

  return (
    <div className="bg-white rounded-3xl p-6 border divide-warm-200 shadow-sm sticky top-24 space-y-6">
      {/* Property & Room Header */}
      <div className="flex gap-4 pb-5 border-b border-warm-100">
        <img
          src={displayImage}
          alt={unit.name}
          className="w-20 h-20 rounded-2xl object-cover shrink-0 border divide-warm-200"
        />
        <div className="min-w-0">
          <span className="inline-block text-2xs font-semibold px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 mb-1">
            {ACCOMMODATION_TYPE_LABELS[accommodation.type]}
          </span>
          <h3 className="text-sm font-bold text-brand-950 truncate leading-snug">
            {accommodation.name}
          </h3>
          <p className="text-xs font-medium text-gold-600 truncate mt-0.5">{unit.name}</p>
          <p className="text-2xs text-warm-500 truncate mt-0.5">{accommodation.location}</p>
        </div>
      </div>

      {/* Reservation Stay Details */}
      <div className="space-y-3 text-xs">
        <h4 className="font-bold text-brand-950 uppercase tracking-wider text-2xs">Stay Details</h4>

        <div className="grid grid-cols-2 gap-2 p-3.5 rounded-2xl bg-warm-50/80 border border-warm-100">
          <div>
            <span className="text-2xs text-warm-500 uppercase font-semibold block">Check-in</span>
            <span className="font-bold text-brand-950">{formatShortDate(checkIn)}</span>
            <span className="text-2xs text-warm-500 block">From 14:00 WITA</span>
          </div>

          <div>
            <span className="text-2xs text-warm-500 uppercase font-semibold block">Check-out</span>
            <span className="font-bold text-brand-950">{formatShortDate(checkOut)}</span>
            <span className="text-2xs text-warm-500 block">Before 12:00 WITA</span>
          </div>
        </div>

        <div className="flex items-center justify-between py-1 text-warm-700">
          <span>Duration of stay</span>
          <span className="font-semibold text-brand-950">
            {nights} night{nights !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="flex items-center justify-between py-1 text-warm-700">
          <span>Guests</span>
          <span className="font-semibold text-brand-950">
            {adults} Adult{adults > 1 ? 's' : ''}
            {children > 0 ? `, ${children} Child${children > 1 ? 'ren' : ''}` : ''}
          </span>
        </div>
      </div>

      {/* Pricing Breakdown */}
      <div className="space-y-2.5 pt-4 border-t border-warm-100 text-xs">
        <h4 className="font-bold text-brand-950 uppercase tracking-wider text-2xs">
          Price Calculation
        </h4>

        <div className="flex justify-between text-warm-600">
          <span>
            {formatIDR(unit.pricePerNight)} × {nights} night{nights !== 1 ? 's' : ''}
          </span>
          <span className="font-medium text-brand-950">{formatIDR(breakdown.subtotal)}</span>
        </div>

        <div className="flex justify-between text-warm-600">
          <span>Taxes & Service fees</span>
          <span className="text-success-700 font-medium">Included</span>
        </div>

        <div className="pt-3 border-t divide-warm-200 flex justify-between items-baseline">
          <span className="font-bold text-sm text-brand-950">Total Amount</span>
          <span className="font-bold text-lg text-gold-600">{formatIDR(breakdown.grandTotal)}</span>
        </div>
      </div>

      {/* Trust guarantees */}
      <div className="p-3 rounded-2xl bg-brand-50/50 border border-brand-100 text-2xs text-brand-900 space-y-1">
        <div className="flex items-center gap-1.5 font-semibold">
          <svg className="w-3.5 h-3.5 text-brand-600" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
          Direct Reservation Guarantee
        </div>
        <p className="text-warm-600">
          No booking fees. Instant confirmation sent to your email.
        </p>
      </div>
    </div>
  );
}
