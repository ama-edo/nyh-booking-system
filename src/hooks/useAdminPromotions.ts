/**
 * useAdminPromotions — React Query hook for Promotion Management (Phase 3.10).
 *
 * Provides promotional coupons list, redemption statistics, and optimistic mutations.
 */

import { useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchAdminPromotions,
  calculatePromotionStats,
  updatePromotionStatus,
  createAdminPromotion,
  type CreatePromotionInput,
} from '@/services/adminPromotionService';
import type { AdminPromotionRow } from '@/types/admin';
import type { PromotionStatus } from '@/types/pricing';

export const ADMIN_PROMOTIONS_QUERY_KEY = ['admin', 'promotions'] as const;

export function useAdminPromotions() {
  const queryClient = useQueryClient();

  const query = useQuery<AdminPromotionRow[]>({
    queryKey: ADMIN_PROMOTIONS_QUERY_KEY,
    queryFn: fetchAdminPromotions,
    staleTime: 2 * 60 * 1000,
  });

  const promotions = query.data ?? [];

  const stats = useMemo(() => {
    return calculatePromotionStats(promotions);
  }, [promotions]);

  /**
   * Optimistically update promotion status.
   */
  async function mutateStatus(promoId: string, newStatus: PromotionStatus): Promise<void> {
    queryClient.setQueryData<AdminPromotionRow[]>(
      ADMIN_PROMOTIONS_QUERY_KEY,
      (prev) =>
        prev?.map((p) => (p.id === promoId ? { ...p, status: newStatus } : p)) ?? [],
    );

    try {
      await updatePromotionStatus(promoId, newStatus);
    } catch {
      void queryClient.invalidateQueries({ queryKey: ADMIN_PROMOTIONS_QUERY_KEY });
    }
  }

  /**
   * Optimistically add a new promotion.
   */
  async function addPromotion(input: CreatePromotionInput): Promise<AdminPromotionRow> {
    const created = await createAdminPromotion(input);
    queryClient.setQueryData<AdminPromotionRow[]>(
      ADMIN_PROMOTIONS_QUERY_KEY,
      (prev) => (prev ? [created, ...prev] : [created]),
    );
    return created;
  }

  return {
    ...query,
    promotions,
    stats,
    mutateStatus,
    addPromotion,
  };
}
