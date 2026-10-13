/**
 * Admin Booking Service — Phase 3.4 & 4.5
 *
 * Real API integration for Admin Booking Management.
 */

import { apiGet, apiPatch, apiPost } from '@/lib/apiClient';
import type { AdminBookingRow, BookingFilterState } from '@/types/admin';
import type { BookingStatus } from '@/types/booking';

export async function fetchAdminBookings(filters?: Partial<BookingFilterState>): Promise<AdminBookingRow[]> {
  const params = new URLSearchParams();
  if (filters?.status) params.set('status', filters.status);
  if (filters?.paymentStatus) params.set('paymentStatus', filters.paymentStatus);
  if (filters?.search) params.set('search', filters.search);
  if (filters?.dateFrom) params.set('checkInFrom', filters.dateFrom);
  if (filters?.dateTo) params.set('checkInTo', filters.dateTo);

  const queryStr = params.toString() ? `?${params.toString()}` : '';
  return apiGet<AdminBookingRow[]>(`/admin/bookings${queryStr}`);
}

export async function updateAdminBookingStatus(
  bookingId: string,
  status: BookingStatus,
): Promise<AdminBookingRow> {
  return apiPatch<AdminBookingRow>(`/admin/bookings/${bookingId}/status`, { status });
}

export async function cancelAdminBooking(bookingId: string): Promise<void> {
  await apiPost(`/admin/bookings/${bookingId}/cancel`);
}

// ---- Status Transitions ----

export const BOOKING_STATUS_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  pending:     ['confirmed', 'cancelled'],
  confirmed:   ['checked_in', 'cancelled'],
  checked_in:  ['checked_out', 'no_show'],
  checked_out: [],
  cancelled:   [],
  no_show:     [],
};

export const BOOKING_STATUS_ACTION_LABELS: Partial<Record<BookingStatus, string>> = {
  confirmed:   'Confirm Booking',
  checked_in:  'Check In',
  checked_out: 'Check Out',
  cancelled:   'Cancel Booking',
  no_show:     'Mark No-Show',
};

export const BOOKING_STATUS_DANGER_ACTIONS: BookingStatus[] = ['cancelled', 'no_show'];
