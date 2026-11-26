/**
 * Admin Payment Service — Phase 3.9 & 4.5
 *
 * Real API integration for Payment Management.
 */

import { apiGet, apiPatch, apiPost } from '@/lib/apiClient';
import type { PaymentMethod } from '@/types/payment';
import type { PaymentStatus } from '@/types/booking';
import type { AdminPaymentRow, PaymentFilterState, PaymentStatsData } from '@/types/admin';

export interface RecordPaymentInput {
  bookingId: string;
  bookingNumber?: string;
  guestName?: string;
  guestEmail?: string;
  accommodationName?: string;
  unitName?: string;
  amount: number;
  method: PaymentMethod;
  notes?: string;
  status?: PaymentStatus;
}

export async function fetchAdminPayments(filters?: Partial<PaymentFilterState>): Promise<AdminPaymentRow[]> {
  const params = new URLSearchParams();
  if (filters?.status) params.set('status', filters.status);
  if (filters?.method) params.set('method', filters.method);
  if (filters?.search) params.set('search', filters.search);

  const query = params.toString() ? `?${params.toString()}` : '';
  return apiGet<AdminPaymentRow[]>(`/admin/payments${query}`);
}

export function calculatePaymentStats(rows: AdminPaymentRow[]): PaymentStatsData {
  let totalCollected = 0;
  let pendingAmount = 0;
  let refundedAmount = 0;
  let paidCount = 0;

  for (const row of rows) {
    if (row.status === 'paid') {
      totalCollected += row.amount;
      paidCount++;
    } else if (row.status === 'pending' || row.status === 'unpaid' || row.status === 'partially_paid') {
      pendingAmount += row.amount;
    } else if (row.status === 'refunded') {
      refundedAmount += row.amount;
    }
  }

  const successRate = rows.length > 0 ? Math.round((paidCount / rows.length) * 100) : 0;

  return {
    totalCollected,
    pendingAmount,
    refundedAmount,
    successRate,
  };
}

export async function updatePaymentStatus(
  paymentId: string,
  newStatus: PaymentStatus,
): Promise<void> {
  await apiPatch(`/admin/payments/${paymentId}/status`, { status: newStatus });
}

export async function createAdminPayment(input: RecordPaymentInput): Promise<AdminPaymentRow> {
  const payload = {
    bookingId: input.bookingId,
    amount: input.amount,
    method: input.method,
    status: input.status || 'paid',
    notes: input.notes,
  };
  return apiPost<AdminPaymentRow>('/admin/payments', payload);
}
