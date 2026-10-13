/**
 * Canonical pricing types for NYH Booking System.
 *
 * Initial pricing model (MASTER_BRIEFING.md §12):
 *   Base Price Per Night × Number of Nights = Subtotal
 *
 * Architecture note:
 *   Pricing logic must NOT be hard-coded into UI components.
 *   Use src/utils/pricing.ts for all calculations.
 *   This structure allows future support for:
 *     - Promotional pricing
 *     - Seasonal pricing
 *     - Admin-configured discounts
 *     - Extra guest fees
 *     - Additional services
 *
 * Currency: IDR (all amounts as integers)
 */

// ---- Price Breakdown ----

/**
 * The full price breakdown shown to the customer before payment.
 * Maps to the Booking entity financial fields.
 */
export interface PriceBreakdown {
  pricePerNight: number;    // in IDR
  nights: number;
  subtotal: number;         // pricePerNight × nights
  discount: number;         // in IDR (0 if no discount)
  tax: number;              // in IDR (0 if no tax configured — [TO BE DEFINED])
  additionalFees: number;   // in IDR (0 if no fees — [TO BE DEFINED])
  grandTotal: number;       // subtotal - discount + tax + additionalFees
  /** Optional: label for discount if applicable */
  discountLabel?: string;
}

// ---- Dynamic & Seasonal Pricing Rules ----

export type PricingRuleType =
  | 'seasonal'
  | 'weekend'
  | 'length_of_stay'
  | 'early_bird';

export interface PricingRule {
  id: string;
  name: string;
  description: string;
  type: PricingRuleType;
  adjustmentType: 'percentage' | 'fixed';
  /** Positive for surcharge (e.g. +15), negative for discount (e.g. -10) */
  adjustmentValue: number;
  startDate?: string;
  endDate?: string;
  daysOfWeek?: number[]; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  minNights?: number;
  isActive: boolean;
}

// ---- Promotions & Coupons ----

export type DiscountType = 'percentage' | 'fixed';

export type PromotionStatus = 'active' | 'expired' | 'scheduled' | 'disabled';

export interface Promotion {
  id: string;
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minSpend: number;
  maxDiscount?: number;
  startDate: string;
  endDate: string;
  usageLimit: number;
  usageCount: number;
  status: PromotionStatus;
  createdAt: string;
}
