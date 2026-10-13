/**
 * useAdminPricing — React Query hook for Pricing Management (Phase 3.10).
 *
 * Provides unit rates matrix, seasonal pricing rules, and optimistic mutations.
 */

import { useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchUnitPricingRows,
  fetchPricingRules,
  calculatePricingStats,
  updateUnitBaseRate,
  togglePricingRule,
  createPricingRule,
} from '@/services/adminPricingService';
import type { UnitPricingRow } from '@/types/admin';
import type { PricingRule } from '@/types/pricing';

export const ADMIN_PRICING_UNITS_QUERY_KEY = ['admin', 'pricing', 'units'] as const;
export const ADMIN_PRICING_RULES_QUERY_KEY = ['admin', 'pricing', 'rules'] as const;

export function useAdminPricing() {
  const queryClient = useQueryClient();

  const unitsQuery = useQuery<UnitPricingRow[]>({
    queryKey: ADMIN_PRICING_UNITS_QUERY_KEY,
    queryFn: fetchUnitPricingRows,
    staleTime: 2 * 60 * 1000,
  });

  const rulesQuery = useQuery<PricingRule[]>({
    queryKey: ADMIN_PRICING_RULES_QUERY_KEY,
    queryFn: fetchPricingRules,
    staleTime: 2 * 60 * 1000,
  });

  const unitRows = unitsQuery.data ?? [];
  const rules = rulesQuery.data ?? [];

  const stats = useMemo(() => {
    return calculatePricingStats(unitRows, rules);
  }, [unitRows, rules]);

  /**
   * Optimistically update unit base rate.
   */
  async function mutateRate(unitId: string, newRate: number): Promise<void> {
    queryClient.setQueryData<UnitPricingRow[]>(
      ADMIN_PRICING_UNITS_QUERY_KEY,
      (prev) =>
        prev?.map((u) =>
          u.unitId === unitId
            ? {
                ...u,
                baseRate: newRate,
                weekendRate: Math.round(newRate * 1.15),
                peakRate: Math.round(newRate * 1.25),
                effectiveRateToday: newRate,
              }
            : u,
        ) ?? [],
    );

    try {
      await updateUnitBaseRate(unitId, newRate);
    } catch {
      void queryClient.invalidateQueries({ queryKey: ADMIN_PRICING_UNITS_QUERY_KEY });
    }
  }

  /**
   * Optimistically toggle a pricing rule.
   */
  async function mutateRuleToggle(ruleId: string, isActive: boolean): Promise<void> {
    queryClient.setQueryData<PricingRule[]>(
      ADMIN_PRICING_RULES_QUERY_KEY,
      (prev) =>
        prev?.map((r) => (r.id === ruleId ? { ...r, isActive } : r)) ?? [],
    );

    try {
      await togglePricingRule(ruleId, isActive);
    } catch {
      void queryClient.invalidateQueries({ queryKey: ADMIN_PRICING_RULES_QUERY_KEY });
    }
  }

  /**
   * Optimistically add a new pricing rule.
   */
  async function addRule(rule: Omit<PricingRule, 'id'>): Promise<PricingRule> {
    const created = await createPricingRule(rule);
    queryClient.setQueryData<PricingRule[]>(
      ADMIN_PRICING_RULES_QUERY_KEY,
      (prev) => (prev ? [created, ...prev] : [created]),
    );
    return created;
  }

  return {
    isLoading: unitsQuery.isLoading || rulesQuery.isLoading,
    isError: unitsQuery.isError || rulesQuery.isError,
    refetch: () => {
      void unitsQuery.refetch();
      void rulesQuery.refetch();
    },
    unitRows,
    rules,
    stats,
    mutateRate,
    mutateRuleToggle,
    addRule,
  };
}
