/**
 * Canonical payment types for NYH Booking System.
 * Payment status is separate from booking status per MASTER_BRIEFING.md §10.
 * Payment provider is [TO BE DEFINED] — mock flow used during Phase 2.
 */

import type { PaymentStatus } from './booking';
export type { PaymentStatus };

// ---- Payment Method ----

/**
 * Payment methods are [TO BE DEFINED].
 * These are placeholder values for the mock payment flow.
 */
export type PaymentMethod =
  | 'bank_transfer'
  | 'credit_card'
  | 'debit_card'
  | 'e_wallet'
  | 'cash'
  | 'other';

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  bank_transfer: 'Bank Transfer',
  credit_card: 'Credit Card',
  debit_card: 'Debit Card',
  e_wallet: 'E-Wallet',
  cash: 'Cash',
  other: 'Other',
};

// ---- Payment ----

/**
 * A payment record linked to a booking.
 * Corresponds to DATA_MODEL.md Payment entity.
 * Currency: IDR.
 */
export interface Payment {
  id: string;
  bookingId: string;
  amount: number;        // in IDR
  method: PaymentMethod;
  status: PaymentStatus;
  transactionId?: string;
  paidAt?: string;       // ISO datetime string
  createdAt: string;     // ISO datetime string
}
