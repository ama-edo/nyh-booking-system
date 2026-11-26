/**
 * Pricing utilities for NYH Booking System.
 *
 * Initial pricing model (MASTER_BRIEFING.md §12):
 *   Base Price Per Night × Number of Nights = Subtotal
 *
 * Taxes, fees, and discounts are [TO BE DEFINED].
 * This utility is structured to support future pricing extensions.
 *
 * IMPORTANT: All pricing logic lives here — never in UI components.
 */

import type { PriceBreakdown } from '@/types/pricing';
import { calculateNights } from './date';

// ---- Price Calculation ----

/**
 * Calculate the full price breakdown for a booking.
 * Tax and fees default to 0 until configured by Admin (TBD).
 *
 * @param pricePerNight - Room rate per night in IDR
 * @param checkIn       - ISO date string: YYYY-MM-DD
 * @param checkOut      - ISO date string: YYYY-MM-DD
 * @param discount      - Optional discount amount in IDR (default: 0)
 * @param taxRate       - Optional tax rate as decimal (e.g. 0.11 for 11%) — [TO BE DEFINED]
 * @param additionalFees - Optional additional fees in IDR (default: 0)
 */
export function calculatePriceBreakdown(
  pricePerNight: number,
  checkIn: string,
  checkOut: string,
  discount = 0,
  taxRate = 0,     // [TO BE DEFINED] — defaults to 0
  additionalFees = 0,
): PriceBreakdown {
  const nights = calculateNights(checkIn, checkOut);
  const subtotal = pricePerNight * nights;
  const tax = Math.round(subtotal * taxRate);
  const grandTotal = subtotal - discount + tax + additionalFees;

  return {
    pricePerNight,
    nights,
    subtotal,
    discount,
    tax,
    additionalFees,
    grandTotal,
  };
}
