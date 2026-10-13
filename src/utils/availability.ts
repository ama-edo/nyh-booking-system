/**
 * Availability checking utilities for NYH Booking System.
 *
 * All availability logic lives here — never in UI components.
 *
 * Phase 4.5: pure functions operating on booked date ranges.
 * The authoritative availability check is always the Laravel backend
 * (POST /api/bookings re-validates inside a locked transaction).
 * These frontend checks are a UX pre-filter only.
 *
 * Overlap rule (BOOKING_LOGIC.md):
 *   A unit is UNAVAILABLE when:
 *   existingCheckIn < requestedCheckOut AND existingCheckOut > requestedCheckIn
 *
 *   Check-out date is NOT an occupied night.
 *   A new booking can start on the same day an existing booking ends.
 */

import { dateRangesOverlap } from '@/utils/date';

// ---- Types ----

export interface BookedRange {
  checkIn: string;
  checkOut: string;
}

export type UnitBookedRanges = Record<string, BookedRange[]>;

// ---- Unit Availability ----

export function isRangeAvailable(
  ranges: BookedRange[] | undefined,
  checkIn: string,
  checkOut: string,
): boolean {
  if (!ranges || ranges.length === 0) return true;
  return !ranges.some((r) => dateRangesOverlap(r.checkIn, r.checkOut, checkIn, checkOut));
}

export function isNightBooked(ranges: BookedRange[] | undefined, dateStr: string): boolean {
  if (!ranges || ranges.length === 0) return false;
  return ranges.some((r) => dateStr >= r.checkIn && dateStr < r.checkOut);
}

export function canCheckInOnDate(ranges: BookedRange[] | undefined, dateStr: string): boolean {
  return !isNightBooked(ranges, dateStr);
}

// Backward-compatible aliases taking (unitId, ...) and ranges/lookup
export function isUnitAvailableWithRanges(
  unitId: string,
  checkIn: string,
  checkOut: string,
  bookedRangesMap: UnitBookedRanges,
): boolean {
  const ranges = bookedRangesMap[unitId];
  return isRangeAvailable(ranges, checkIn, checkOut);
}

export function isNightBookedForUnitWithRanges(
  unitId: string,
  dateStr: string,
  bookedRangesMap: UnitBookedRanges,
): boolean {
  const ranges = bookedRangesMap[unitId];
  return isNightBooked(ranges, dateStr);
}
