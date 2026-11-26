/**
 * Booking Service — Phase 4.5
 *
 * Real API integration for user-facing booking reservations, confirmation lookup,
 * cancellation, and promo validation using the Laravel backend.
 */

import { apiGet, apiPost } from '@/lib/apiClient';
import type { Booking } from '@/types/booking';
import type { Payment, PaymentMethod } from '@/types/payment';
import type { Guest } from '@/types/guest';
import type { Accommodation, AccommodationUnit } from '@/types/accommodation';
import type { BookingGuestDetails } from '@/components/booking/GuestInformationForm';

export interface CreateBookingParams {
  accommodation: Accommodation;
  unit: AccommodationUnit;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  guestDetails: BookingGuestDetails;
  paymentMethod: PaymentMethod;
  promoCode?: string;
}

export interface ConfirmedBookingRecord extends Booking {
  accommodationAddress?: string;
  accommodationLocation?: string;
  guestFullName?: string;
  guestEmail?: string;
  guestPhone?: string;
  guestCountry?: string;
  estimatedArrivalTime?: string;
}

export interface CreateBookingResult {
  booking: ConfirmedBookingRecord;
  payment: Payment;
  guest: Guest;
}

export interface ValidatePromoResult {
  valid: boolean;
  code: string;
  discountType: 'percentage' | 'fixed_amount';
  discountValue: number;
  discountAmount: number;
  message?: string;
}

/**
 * Validate promo code via backend.
 */
export async function validatePromoCode(
  code: string,
  subtotal: number,
): Promise<ValidatePromoResult> {
  return apiPost<ValidatePromoResult>('/promotions/validate', {
    code,
    subtotal,
  });
}

/**
 * Create a new booking reservation atomically via Laravel POST /api/bookings.
 */
export async function createBooking(
  params: CreateBookingParams,
): Promise<CreateBookingResult> {
  const {
    unit,
    checkIn,
    checkOut,
    adults,
    children,
    guestDetails,
    paymentMethod,
    promoCode,
  } = params;

  return apiPost<CreateBookingResult>('/bookings', {
    unitId: unit.id,
    checkIn,
    checkOut,
    adults,
    children,
    guestDetails: {
      fullName: guestDetails.fullName,
      email: guestDetails.email,
      phone: guestDetails.phone,
      country: guestDetails.country || 'Indonesia',
      specialRequests: guestDetails.specialRequests || undefined,
      estimatedArrival: guestDetails.estimatedArrival || undefined,
    },
    paymentMethod,
    promoCode: promoCode || undefined,
  });
}

/**
 * Retrieve a booking by its reference or ID via GET /api/bookings/{ref}.
 */
export async function getBookingByNumber(
  bookingNumber: string,
): Promise<ConfirmedBookingRecord | null> {
  if (!bookingNumber.trim()) return null;
  try {
    return await apiGet<ConfirmedBookingRecord>(`/bookings/${encodeURIComponent(bookingNumber.trim())}`);
  } catch {
    return null;
  }
}

/**
 * Cancel a booking via POST /api/bookings/{ref}/cancel.
 */
export async function cancelBooking(
  bookingNumber: string,
  reason?: string,
): Promise<{ success: boolean; message?: string }> {
  try {
    await apiPost<{ message: string; status: string }>(
      `/bookings/${encodeURIComponent(bookingNumber.trim())}/cancel`,
      { reason },
    );
    return { success: true };
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Failed to cancel booking.';
    return { success: false, message: msg };
  }
}
