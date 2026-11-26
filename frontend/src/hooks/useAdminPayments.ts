/**
 * useAdminPayments — React Query hook for Payment Management (Phase 3.9).
 *
 * Provides payment transactions list, financial metrics, and optimistic mutations.
 * Also synchronizes payment status transitions to the admin bookings query cache.
 */

import { useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchAdminPayments,
  calculatePaymentStats,
  updatePaymentStatus,
  createAdminPayment,
  type RecordPaymentInput,
} from '@/services/adminPaymentService';
import { ADMIN_BOOKINGS_QUERY_KEY } from '@/hooks/useAdminBookings';
import type { AdminPaymentRow, AdminBookingRow } from '@/types/admin';
import type { PaymentStatus } from '@/types/booking';

export const ADMIN_PAYMENTS_QUERY_KEY = ['admin', 'payments'] as const;

export function useAdminPayments() {
  const queryClient = useQueryClient();

  const query = useQuery<AdminPaymentRow[]>({
    queryKey: ADMIN_PAYMENTS_QUERY_KEY,
    queryFn: () => fetchAdminPayments(),
    staleTime: 2 * 60 * 1000,
  });

  const payments = query.data ?? [];

  const stats = useMemo(() => {
    return calculatePaymentStats(payments);
  }, [payments]);

  /**
   * Optimistically update payment status and sync with bookings cache.
   */
  async function mutateStatus(
    paymentId: string,
    newStatus: PaymentStatus,
    bookingId?: string,
  ): Promise<void> {
    const now = new Date().toISOString();

    // 1. Update payments cache
    queryClient.setQueryData<AdminPaymentRow[]>(
      ADMIN_PAYMENTS_QUERY_KEY,
      (prev) =>
        prev?.map((p) =>
          p.id === paymentId
            ? {
                ...p,
                status: newStatus,
                paidAt: newStatus === 'paid' ? now : p.paidAt,
              }
            : p,
        ) ?? [],
    );

    // 2. Cascade update to bookings cache if bookingId is provided or found
    const targetBookingId =
      bookingId || payments.find((p) => p.id === paymentId)?.bookingId;
    if (targetBookingId) {
      queryClient.setQueryData<AdminBookingRow[]>(
        ADMIN_BOOKINGS_QUERY_KEY,
        (prev) =>
          prev?.map((b) =>
            b.id === targetBookingId ? { ...b, paymentStatus: newStatus } : b,
          ) ?? [],
      );
    }

    try {
      await updatePaymentStatus(paymentId, newStatus);
    } catch {
      void queryClient.invalidateQueries({ queryKey: ADMIN_PAYMENTS_QUERY_KEY });
    }
  }

  /**
   * Optimistically record a manual payment transaction.
   */
  async function recordPayment(input: RecordPaymentInput): Promise<AdminPaymentRow> {
    const created = await createAdminPayment(input);
    queryClient.setQueryData<AdminPaymentRow[]>(
      ADMIN_PAYMENTS_QUERY_KEY,
      (prev) => (prev ? [created, ...prev] : [created]),
    );

    // Also update booking status to 'paid'
    queryClient.setQueryData<AdminBookingRow[]>(
      ADMIN_BOOKINGS_QUERY_KEY,
      (prev) =>
        prev?.map((b) =>
          b.id === input.bookingId ? { ...b, paymentStatus: 'paid' } : b,
        ) ?? [],
    );

    return created;
  }

  return {
    ...query,
    payments,
    stats,
    mutateStatus,
    recordPayment,
  };
}
