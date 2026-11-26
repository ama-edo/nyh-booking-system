/**
 * Canonical type index for NYH Booking System.
 * Import all project types from this single entry point.
 *
 * Usage:
 *   import type { Booking, AccommodationUnit, Guest } from '@/types';
 */

export type {
  Accommodation,
  AccommodationUnit,
  AccommodationType,
  AccommodationStatus,
  Amenity,
} from './accommodation';

export { ACCOMMODATION_TYPE_LABELS } from './accommodation';

export type {
  Booking,
  BookingStatus,
  BookingFormData,
  PaymentStatus,
  SearchParams,
} from './booking';

export { BOOKING_STATUS_LABELS, PAYMENT_STATUS_LABELS } from './booking';

export type { Guest, GuestFormData } from './guest';

export type { Payment, PaymentMethod } from './payment';

export { PAYMENT_METHOD_LABELS } from './payment';

export type {
  DateRange,
  AvailabilityCheck,
  AvailabilityResult,
  UnitAvailabilitySummary,
} from './availability';

export type { PriceBreakdown } from './pricing';

export type {
  AdminRole,
  AdminUser,
  AdminNavItem,
  AdminNavGroup,
  DashboardBookingRow,
  DashboardOverview,
} from './admin';

export { ADMIN_ROLE_LABELS } from './admin';
