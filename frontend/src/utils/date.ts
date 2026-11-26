/**
 * Date utilities for NYH Booking System.
 *
 * Timezone: Asia/Makassar (WITA, UTC+8)
 * Date convention (BOOKING_LOGIC.md):
 *   - Check-out date is NOT an occupied night.
 *   - Nights = checkOut - checkIn (in days)
 *   - Overlap: existingCheckIn < requestedCheckOut AND existingCheckOut > requestedCheckIn
 *
 * Dates are handled as ISO date strings (YYYY-MM-DD) for storage/transport.
 * date-fns is used for all date arithmetic.
 */

import {
  differenceInCalendarDays,
  format,
  isAfter,
  isBefore,
  isValid,
  parseISO,
} from 'date-fns';

// ---- Night Calculation ----

/**
 * Calculate the number of nights between check-in and check-out.
 * Check-out date is NOT an occupied night.
 *
 * @param checkIn  - ISO date string: YYYY-MM-DD
 * @param checkOut - ISO date string: YYYY-MM-DD
 * @returns Number of nights (0 if invalid or same date)
 */
export function calculateNights(checkIn: string, checkOut: string): number {
  const checkInDate = parseISO(checkIn);
  const checkOutDate = parseISO(checkOut);
  if (!isValid(checkInDate) || !isValid(checkOutDate)) return 0;
  const nights = differenceInCalendarDays(checkOutDate, checkInDate);
  return nights > 0 ? nights : 0;
}

// ---- Date Formatting ----

/**
 * Format a date string for display to the user.
 * @param dateStr - ISO date string: YYYY-MM-DD
 * @returns Human-readable date, e.g. "13 September 2026"
 */
export function formatDisplayDate(dateStr: string): string {
  const date = parseISO(dateStr);
  if (!isValid(date)) return '-';
  return format(date, 'd MMMM yyyy');
}

/**
 * Format a date string in short form.
 * @param dateStr - ISO date string: YYYY-MM-DD
 * @returns Short date, e.g. "13 Sep 2026"
 */
export function formatShortDate(dateStr: string): string {
  const date = parseISO(dateStr);
  if (!isValid(date)) return '-';
  return format(date, 'd MMM yyyy');
}

export const formatDateShort = formatShortDate;

/**
 * Format a date to ISO date string (YYYY-MM-DD) from a Date object.
 */
export function toISODateString(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Get today's date as an ISO date string.
 */
export function todayISO(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

// ---- Validation ----

/**
 * Check whether a date range is valid.
 * - Both dates must be valid
 * - Check-in must be before check-out
 * - Check-in must not be in the past
 *
 * @param checkIn  - ISO date string: YYYY-MM-DD
 * @param checkOut - ISO date string: YYYY-MM-DD
 */
export function isValidDateRange(checkIn: string, checkOut: string): boolean {
  const checkInDate = parseISO(checkIn);
  const checkOutDate = parseISO(checkOut);
  if (!isValid(checkInDate) || !isValid(checkOutDate)) return false;
  if (!isBefore(checkInDate, checkOutDate)) return false;
  return true;
}

/**
 * Check whether a date is in the past (before today).
 * @param dateStr - ISO date string: YYYY-MM-DD
 */
export function isDateInPast(dateStr: string): boolean {
  const date = parseISO(dateStr);
  const today = parseISO(todayISO());
  return isBefore(date, today);
}

// ---- Overlap Logic ----

/**
 * Check whether two date ranges overlap.
 * Uses the booking overlap rule from BOOKING_LOGIC.md:
 *   existingCheckIn < requestedCheckOut AND existingCheckOut > requestedCheckIn
 *
 * Check-out date is NOT an occupied night, so a new booking can start
 * on the same day an existing booking ends.
 *
 * @param existingCheckIn  - ISO date string
 * @param existingCheckOut - ISO date string
 * @param requestedCheckIn  - ISO date string
 * @param requestedCheckOut - ISO date string
 * @returns true if the ranges overlap (unit is not available)
 */
export function dateRangesOverlap(
  existingCheckIn: string,
  existingCheckOut: string,
  requestedCheckIn: string,
  requestedCheckOut: string,
): boolean {
  const eIn  = parseISO(existingCheckIn);
  const eOut = parseISO(existingCheckOut);
  const rIn  = parseISO(requestedCheckIn);
  const rOut = parseISO(requestedCheckOut);

  // Overlap: eIn < rOut AND eOut > rIn
  return isBefore(eIn, rOut) && isAfter(eOut, rIn);
}
