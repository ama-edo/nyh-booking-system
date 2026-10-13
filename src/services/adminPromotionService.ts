/**
 * Admin Promotion Service — Phase 3.10 Pricing & Promotion.
 *
 * Connected to Laravel backend:
 *   GET    /api/admin/promotions
 *   POST   /api/admin/promotions
 *   PATCH  /api/admin/promotions/:id/status
 */

import { apiGet, apiPost, apiPatch } from '@/lib/apiClient';
import type { AdminPromotionRow, PromotionStatsData } from '@/types/admin';
import type { DiscountType, PromotionStatus } from '@/types/pricing';

/**
 * Fetches all promotions from the backend.
 */
export async function fetchAdminPromotions(): Promise<AdminPromotionRow[]> {
  return apiGet<AdminPromotionRow[]>('/admin/promotions');
}

/**
 * Calculates aggregate summary metrics for promotions.
 */
export function calculatePromotionStats(promos: AdminPromotionRow[]): PromotionStatsData {
  const activePromos = promos.filter((p) => p.status === 'active').length;
  const totalRedemptions = promos.reduce((sum, p) => sum + p.usageCount, 0);
  const totalDiscountValue = promos.reduce((sum, p) => sum + p.totalDiscountGiven, 0);

  // Find top promo by redemption count
  let topPromoCode = 'None';
  let maxCount = -1;
  for (const p of promos) {
    if (p.usageCount > maxCount) {
      maxCount = p.usageCount;
      topPromoCode = p.code;
    }
  }

  return {
    activePromos,
    totalRedemptions,
    totalDiscountValue,
    topPromoCode,
  };
}

/**
 * Updates a promotion's status (active, disabled, etc.).
 */
export async function updatePromotionStatus(
  promoId: string,
  newStatus: PromotionStatus,
): Promise<void> {
  await apiPatch(`/admin/promotions/${promoId}/status`, { status: newStatus });
}

export interface CreatePromotionInput {
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minSpend: number;
  maxDiscount?: number;
  startDate: string;
  endDate: string;
  usageLimit: number;
}

/**
 * Creates a new promo code via API.
 */
export async function createAdminPromotion(
  input: CreatePromotionInput,
): Promise<AdminPromotionRow> {
  return apiPost<AdminPromotionRow>('/admin/promotions', input);
}
