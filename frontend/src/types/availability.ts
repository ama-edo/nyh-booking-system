/**
 * Canonical availability types for NYH Booking System.
 * Availability logic is defined in docs/BOOKING_LOGIC.md.
 *
 * Overlap rule:
 *   A unit is UNAVAILABLE if an existing confirmed booking overlaps
 *   the requested date range.
 *
 * Date convention:
 *   Check-out date is NOT counted as an occupied night.
 *   Overlap condition: existingCheckIn < requestedCheckOut
 *                  AND existingCheckOut > requestedCheckIn
 */

// ---- Date Range ----

export interface DateRange {
  checkIn: string;    // ISO date string: YYYY-MM-DD
  checkOut: string;   // ISO date string: YYYY-MM-DD
}

// ---- Availability Check Request ----

export interface AvailabilityCheck {
  unitId: string;
  checkIn: string;   // ISO date string: YYYY-MM-DD
  checkOut: string;  // ISO date string: YYYY-MM-DD
  adults: number;
  children: number;
}

// ---- Availability Result ----

export interface AvailabilityResult {
  unitId: string;
  available: boolean;
  /** Dates that are already booked (ISO date strings) */
  unavailableDates?: string[];
  /** Reason for unavailability, if not available */
  reason?: 'booked' | 'maintenance' | 'inactive' | 'capacity_exceeded';
}

// ---- Unit Availability Summary ----

/**
 * Used by the listing page to display availability status on cards.
 */
export interface UnitAvailabilitySummary {
  unitId: string;
  available: boolean;
  nextAvailableDate?: string; // ISO date string
}
