/**
 * Currency formatting utilities for NYH Booking System.
 * Primary currency: IDR
 * Format: Rp 1.500.000
 */

/**
 * Format an IDR amount for display.
 * @param amount - Amount in IDR as an integer
 * @returns Formatted string, e.g. "Rp 1.500.000"
 */
export function formatIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format an IDR amount in compact form for display in cards.
 * @param amount - Amount in IDR as an integer
 * @returns Formatted string, e.g. "Rp 1,5 jt" or "Rp 500 rb"
 */
export function formatIDRCompact(amount: number): string {
  if (amount >= 1_000_000) {
    const juta = amount / 1_000_000;
    const formatted = juta % 1 === 0 ? juta.toFixed(0) : juta.toFixed(1);
    return `Rp ${formatted} jt`;
  }
  if (amount >= 1_000) {
    const ribu = amount / 1_000;
    const formatted = ribu % 1 === 0 ? ribu.toFixed(0) : ribu.toFixed(1);
    return `Rp ${formatted} rb`;
  }
  return formatIDR(amount);
}
