/**
 * BookingSidebar — Phase 2.4, 2.5 & 4.5
 */

import { useNavigate } from 'react-router-dom';
import type { Accommodation, AccommodationUnit } from '@/types/accommodation';
import type { UnitBookedRanges } from '@/utils/availability';
import { calculateNights, isValidDateRange, toISODateString } from '@/utils/date';
import { calculatePriceBreakdown } from '@/utils/pricing';
import { formatIDR } from '@/utils/currency';
import { isRangeAvailable } from '@/utils/availability';
import { Button } from '@/components/ui/Button';

interface BookingSidebarProps {
  accommodation: Accommodation;
  selectedUnit: AccommodationUnit | undefined;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  onDateChange: (checkIn: string, checkOut: string) => void;
  onGuestsChange: (adults: number, children: number) => void;
  isAvailable?: boolean;
  bookedRangesMap?: UnitBookedRanges;
}

export function BookingSidebar({
  accommodation,
  selectedUnit,
  checkIn,
  checkOut,
  adults,
  children,
  onDateChange,
  onGuestsChange,
  isAvailable = true,
  bookedRangesMap = {},
}: BookingSidebarProps) {
  const navigate = useNavigate();
  const today = toISODateString(new Date());

  const hasValidDates = Boolean(checkIn && checkOut && isValidDateRange(checkIn, checkOut));
  const nights = hasValidDates ? calculateNights(checkIn, checkOut) : 0;

  const activeRate = selectedUnit ? selectedUnit.pricePerNight : accommodation.startingPrice;

  const isRangeAvail =
    hasValidDates && selectedUnit
      ? isRangeAvailable(bookedRangesMap[selectedUnit.id], checkIn, checkOut)
      : isAvailable;

  const breakdown = hasValidDates
    ? calculatePriceBreakdown(activeRate, checkIn, checkOut)
    : null;

  function handleCheckInChange(val: string) {
    onDateChange(val, checkOut);
  }

  function handleCheckOutChange(val: string) {
    onDateChange(checkIn, val);
  }

  function handleReserve() {
    if (!hasValidDates) return;
    if (!selectedUnit) return;
    if (!isRangeAvail) return;

    const params = new URLSearchParams({
      accommodationId: accommodation.id,
      unitId: selectedUnit.id,
      checkIn,
      checkOut,
      adults: String(adults),
      children: String(children),
    });

    navigate(`/booking?${params.toString()}`);
  }

  const canReserve = hasValidDates && Boolean(selectedUnit) && isRangeAvail;

  return (
    <div className="bg-white rounded-3xl p-6 border border-warm-200 shadow-lg sticky top-24">
      <div className="flex items-baseline justify-between mb-5 pb-5 border-b border-warm-100">
        <div>
          <span className="text-2xl md:text-3xl font-bold text-brand-950">
            {formatIDR(activeRate)}
          </span>
          <span className="text-sm text-warm-600 font-medium"> / night</span>
        </div>
        {selectedUnit && (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-50 text-brand-700">
            {selectedUnit.name}
          </span>
        )}
      </div>

      <div className="space-y-3 mb-5">
        <div className="grid grid-cols-2 rounded-2xl border overflow-hidden divide-x divide-warm-200 focus-within:ring-2 focus-within:ring-brand-500">
          <div className="p-3 bg-warm-50/50">
            <label htmlFor="sidebar-checkin" className="block text-2xs font-bold text-warm-500 uppercase tracking-wider mb-1">
              Check-In
            </label>
            <input
              id="sidebar-checkin"
              type="date"
              min={today}
              value={checkIn}
              onChange={(e) => handleCheckInChange(e.target.value)}
              className="w-full text-xs font-semibold text-brand-950 bg-transparent focus:outline-none cursor-pointer"
            />
          </div>

          <div className="p-3 bg-warm-50/50">
            <label htmlFor="sidebar-checkout" className="block text-2xs font-bold text-warm-500 uppercase tracking-wider mb-1">
              Check-Out
            </label>
            <input
              id="sidebar-checkout"
              type="date"
              min={checkIn || today}
              value={checkOut}
              onChange={(e) => handleCheckOutChange(e.target.value)}
              className="w-full text-xs font-semibold text-brand-950 bg-transparent focus:outline-none cursor-pointer"
            />
          </div>
        </div>

        <a
          href="#availability-calendar"
          className="inline-flex items-center gap-1.5 text-xs text-brand-600 hover:text-brand-800 font-medium py-0.5 px-1"
        >
          <span>📅</span>
          <span className="underline">View full availability calendar</span>
        </a>

        <div className="p-3 rounded-2xl border border-warm-200 bg-warm-50/50">
          <div className="flex items-center justify-between">
            <span className="text-2xs font-bold text-warm-500 uppercase tracking-wider">
              Guests
            </span>
            <span className="text-xs text-warm-600 font-medium">
              {adults} Adult{adults > 1 ? 's' : ''}{children > 0 ? `, ${children} Child` : ''}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-2 pt-2 border-t border-warm-100">
            <div className="flex items-center justify-between">
              <span className="text-xs text-brand-950 font-medium">Adults</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={adults <= 1}
                  onClick={() => onGuestsChange(Math.max(1, adults - 1), children)}
                  className="w-6 h-6 rounded-full border border-warm-300 flex items-center justify-center text-xs text-brand-950 disabled:opacity-30 hover:bg-warm-100 cursor-pointer"
                >
                  -
                </button>
                <span className="text-xs font-bold text-brand-950 w-4 text-center">{adults}</span>
                <button
                  type="button"
                  onClick={() => onGuestsChange(adults + 1, children)}
                  className="w-6 h-6 rounded-full border border-warm-300 flex items-center justify-center text-xs text-brand-950 hover:bg-warm-100 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-brand-950 font-medium">Children</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={children <= 0}
                  onClick={() => onGuestsChange(adults, Math.max(0, children - 1))}
                  className="w-6 h-6 rounded-full border border-warm-300 flex items-center justify-center text-xs text-brand-950 disabled:opacity-30 hover:bg-warm-100 cursor-pointer"
                >
                  -
                </button>
                <span className="text-xs font-bold text-brand-950 w-4 text-center">{children}</span>
                <button
                  type="button"
                  onClick={() => onGuestsChange(adults, children + 1)}
                  className="w-6 h-6 rounded-full border border-warm-300 flex items-center justify-center text-xs text-brand-950 hover:bg-warm-100 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {breakdown && nights > 0 ? (
        <div className="space-y-2 mb-6 p-4 rounded-2xl bg-warm-50 border border-warm-100">
          <div className="flex justify-between text-xs text-warm-600">
            <span>
              {formatIDR(activeRate)} × {nights} night{nights > 1 ? 's' : ''}
            </span>
            <span>{formatIDR(breakdown.subtotal)}</span>
          </div>

          <div className="pt-2 border-t border-warm-200 flex justify-between text-sm font-bold text-brand-950">
            <span>Total (IDR)</span>
            <span className="text-base text-gold-600">{formatIDR(breakdown.grandTotal)}</span>
          </div>
          <p className="text-2xs text-warm-500 text-right mt-0.5">Taxes & fees included</p>
        </div>
      ) : (
        <div className="mb-6 p-3 rounded-xl bg-warm-50 text-center text-xs text-warm-600">
          Enter check-in and check-out dates to view price calculation.
        </div>
      )}

      {hasValidDates && selectedUnit && !isRangeAvail && (
        <div className="mb-4 p-3 rounded-2xl bg-danger-50 border border-danger-200 text-danger-800 text-xs flex flex-col gap-1">
          <div className="flex items-center gap-1.5 font-semibold">
            <span className="w-2 h-2 rounded-full bg-danger-500" />
            <span>Dates unavailable for {selectedUnit.name}</span>
          </div>
          <p className="text-2xs text-danger-600">
            Selected dates include booked nights. Check the calendar below to pick an open range.
          </p>
        </div>
      )}

      <Button
        variant="primary"
        size="lg"
        fullWidth
        disabled={!canReserve}
        onClick={handleReserve}
        className="mb-3 py-3.5 text-base font-bold shadow-md hover:shadow-lg transition-all"
      >
        {!hasValidDates
          ? 'Select Dates to Book'
          : !selectedUnit
            ? 'Choose a Room Below'
            : !isRangeAvail
              ? 'Dates Unavailable for this Room'
              : 'Reserve Now'}
      </Button>

      <div className="space-y-1.5 pt-2 text-center text-2xs text-warm-500">
        <div className="flex items-center justify-center gap-1.5 text-success-700 font-medium">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
          </svg>
          Direct Booking • Instant Confirmation
        </div>
        <p>No upfront charge until booking confirmation</p>
      </div>
    </div>
  );
}
