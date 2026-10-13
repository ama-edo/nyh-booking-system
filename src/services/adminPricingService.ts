/**
 * Admin Pricing Service — Phase 3.10 & 4.5
 *
 * Real API integration for Pricing and Dynamic Pricing Rules.
 */

import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from '@/lib/apiClient';
import type { PricingRule } from '@/types/pricing';
import type { UnitPricingRow, PricingStatsData } from '@/types/admin';
import type { AccommodationType } from '@/types/accommodation';

interface PricingApiResponse {
  stats: {
    avgNightlyRate: number;
    activeRulesCount: number;
    totalUnits: number;
    weekendSurge: number;
  };
  units: {
    unitId: string;
    unitName: string;
    accommodationName: string;
    type: AccommodationType;
    baseRate: number;
    weekendRate: number;
    peakRate: number;
  }[];
  rules: PricingRule[];
}

export async function fetchPricingOverview(): Promise<{
  rows: UnitPricingRow[];
  rules: PricingRule[];
}> {
  const data = await apiGet<PricingApiResponse>('/admin/pricing');

  const rows: UnitPricingRow[] = data.units.map((u) => ({
    unitId: u.unitId,
    unitName: u.unitName,
    accommodationId: '',
    accommodationName: u.accommodationName,
    type: u.type,
    baseRate: u.baseRate,
    weekendRate: u.weekendRate,
    peakRate: u.peakRate,
    effectiveRateToday: u.baseRate,
  }));

  const rules: PricingRule[] = data.rules.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    type: r.type,
    adjustmentType: r.adjustmentType,
    adjustmentValue: r.adjustmentValue,
    daysOfWeek: r.daysOfWeek,
    startDate: r.startDate,
    endDate: r.endDate,
    minNights: r.minNights,
    isActive: Boolean(r.isActive),
  }));

  return { rows, rules };
}

export async function fetchUnitPricingRows(): Promise<UnitPricingRow[]> {
  const { rows } = await fetchPricingOverview();
  return rows;
}

export async function fetchPricingRules(): Promise<PricingRule[]> {
  const { rules } = await fetchPricingOverview();
  return rules;
}

export function calculatePricingStats(
  rows: UnitPricingRow[],
  rules: PricingRule[],
): PricingStatsData {
  const activeRulesCount = rules.filter((r) => r.isActive).length;
  const rates = rows.map((r) => r.baseRate);
  const total = rates.reduce((sum, r) => sum + r, 0);
  const averageBaseRate = rates.length > 0 ? Math.round(total / rates.length) : 0;
  const highestUnitRate = rates.length > 0 ? Math.max(...rates) : 0;
  const lowestUnitRate = rates.length > 0 ? Math.min(...rates) : 0;

  return {
    averageBaseRate,
    activeRulesCount,
    highestUnitRate,
    lowestUnitRate,
  };
}

export async function updateUnitBaseRate(unitId: string, newRate: number): Promise<void> {
  await apiPatch(`/admin/units/${unitId}/price`, { pricePerNight: newRate });
}

export async function togglePricingRule(ruleId: string, isActive: boolean): Promise<void> {
  await apiPut(`/admin/pricing/rules/${ruleId}`, { isActive });
}

export async function createPricingRule(
  input: Omit<PricingRule, 'id'>,
): Promise<PricingRule> {
  return apiPost<PricingRule>('/admin/pricing/rules', input);
}

export async function deletePricingRule(ruleId: string): Promise<void> {
  await apiDelete(`/admin/pricing/rules/${ruleId}`);
}
