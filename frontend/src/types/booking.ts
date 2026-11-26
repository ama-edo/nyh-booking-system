/**
 * Canonical booking types for NYH Booking System.
 * Booking statuses and flow are defined in docs/BOOKING_LOGIC.md.
 * These types map directly to the Laravel backend API response shape.
 */

// ---- Booking Status ----

/**
 * Standard flow: pending → confirmed → checked_in → checked_out
 * Cancellation:  pending → cancelled | confirmed → cancelled
 * No-show:       confirmed → no_show
 */
export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'cancelled'
  | 'checked_in'
  | 'checked_out'
  | 'no_show';

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
  checked_in: 'Checked In',
  checked_out: 'Checked Out',
  no_show: 'No Show',
};

// ---- Payment Status ----

/**
 * Payment status is separate from booking status.
 * Defined in MASTER_BRIEFING.md §10.
 */
export type PaymentStatus =
  | 'unpaid'
  | 'pending'
  | 'paid'
  | 'partially_paid'
  | 'refunded'
  | 'failed';

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: 'Unpaid',
  pending: 'Payment Pending',
  paid: 'Paid',
  partially_paid: 'Partially Paid',
  refunded: 'Refunded',
  failed: 'Payment Failed',
};

// ---- Search Parameters ----

export interface SearchParams {
  checkIn: string;     // ISO date string: YYYY-MM-DD
  checkOut: string;    // ISO date string: YYYY-MM-DD
  adults: number;
  children: number;
  type?: string;       // AccommodationType filter (optional)
}

// ---- Booking ----

/**
 * A single booking record.
 * One booking = one unit. Cannot book multiple units per booking.
 * Fields correspond to DATA_MODEL.md Booking entity.
 */
export interface Booking {
  id: string;
  bookingNumber: string;
  guestId: string;
  unitId: string;
  accommodationName: string;
  unitName: string;
  checkIn: string;       // ISO date string: YYYY-MM-DD
  checkOut: string;      // ISO date string: YYYY-MM-DD
  nights: number;
  adults: number;
  children: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  subtotal: number;      // in IDR
  tax: number;           // in IDR
  discount: number;      // in IDR
  additionalFees: number; // in IDR
  grandTotal: number;    // in IDR
  notes?: string;
  createdAt: string;     // ISO datetime string
  updatedAt: string;     // ISO datetime string
}

// ---- Booking Form Data ----

/**
 * Data collected from the booking flow before the booking is created.
 * Passed through the booking wizard steps.
 */
export interface BookingFormData {
  unitId: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  guestFullName: string;
  guestEmail: string;
  guestPhone: string;
  guestCountry: string;
  specialRequests?: string;
}
