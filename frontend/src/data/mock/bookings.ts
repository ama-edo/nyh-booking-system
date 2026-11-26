/**
 * Mock booking data for Phase 2 availability checking.
 *
 * These bookings represent existing confirmed reservations.
 * Used by the availability service to determine unit availability.
 *
 * When the backend is connected, the service will fetch from the Laravel API
 * instead. The shape here matches the Booking type from src/types/booking.ts.
 *
 * Booking overlap rule (BOOKING_LOGIC.md):
 *   A unit is unavailable when:
 *   existingCheckIn < requestedCheckOut AND existingCheckOut > requestedCheckIn
 *
 * Example conflicts (search 2026-09-10 → 2026-09-13):
 *   - unit-003-a: booked 2026-09-08 → 2026-09-15 → OVERLAPS (unavailable)
 *   - unit-005-a: booked 2026-09-10 → 2026-09-14 → OVERLAPS (unavailable)
 *   - unit-001-a: booked 2026-09-05 → 2026-09-10 → NO overlap (available from Sep 10)
 */

import type { Booking } from '@/types/booking';

export const MOCK_BOOKINGS: Pick<
  Booking,
  'id' | 'unitId' | 'checkIn' | 'checkOut' | 'status'
>[] = [
  {
    id: 'booking-001',
    unitId: 'unit-001-a',
    checkIn: '2026-09-05',
    checkOut: '2026-09-10',
    status: 'confirmed',
  },
  {
    id: 'booking-002',
    unitId: 'unit-003-a',
    checkIn: '2026-09-08',
    checkOut: '2026-09-15',
    status: 'confirmed',
  },
  {
    id: 'booking-003',
    unitId: 'unit-005-a',
    checkIn: '2026-09-10',
    checkOut: '2026-09-14',
    status: 'confirmed',
  },
  {
    id: 'booking-004',
    unitId: 'unit-004-a',
    checkIn: '2026-10-01',
    checkOut: '2026-10-07',
    status: 'confirmed',
  },
  {
    id: 'booking-005',
    unitId: 'unit-002-a',
    checkIn: '2026-09-20',
    checkOut: '2026-09-25',
    status: 'confirmed',
  },
];

/** Statuses that block availability */
export const BLOCKING_STATUSES: Booking['status'][] = [
  'pending',
  'confirmed',
  'checked_in',
];
