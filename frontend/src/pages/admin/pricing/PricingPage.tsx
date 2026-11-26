/**
 * PricingPage — Phase 3.10 Pricing & Promotion.
 *
 * Full pricing management page featuring rate summary KPIs,
 * unit rate matrix table with inline quick rate editing,
 * and dynamic / seasonal pricing rules with instant toggle switches.
 *
 * Route: /admin/pricing
 */

import { useState } from 'react';
import { AdminPageContainer } from '@/components/admin/AdminPageContainer';
import { AdminErrorState } from '@/components/admin/AdminErrorState';
import { Button } from '@/components/ui';
import { useAdminPricing } from '@/hooks/useAdminPricing';
import { PricingStats } from '@/features/pricing/PricingStats';
import { UnitRateMatrixTable } from '@/features/pricing/UnitRateMatrixTable';
import { PricingRulesCard } from '@/features/pricing/PricingRulesCard';
import { AddPricingRuleModal } from '@/features/pricing/AddPricingRuleModal';

export function PricingPage() {
  const {
    unitRows,
    rules,
    stats,
    isLoading,
    isError,
    refetch,
    mutateRate,
    mutateRuleToggle,
    addRule,
  } = useAdminPricing();

  const [isAddRuleModalOpen, setIsAddRuleModalOpen] = useState(false);

  if (isError) {
    return (
      <AdminPageContainer
        title="Pricing"
        subtitle="Configure pricing rules and rates for each unit."
      >
        <AdminErrorState
          title="Failed to load pricing data"
          message="An error occurred while fetching unit rates and pricing rules."
          onRetry={() => void refetch()}
        />
      </AdminPageContainer>
    );
  }

  return (
    <>
      <AdminPageContainer
        title="Pricing"
        subtitle="Configure unit nightly rates, seasonal multipliers, and dynamic surge pricing."
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsAddRuleModalOpen(true)}
            className="flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Pricing Rule
          </Button>
        }
      >
        {/* 1. Summary Statistics */}
        <PricingStats stats={stats} isLoading={isLoading} />

        {/* 2. Unit Rate Matrix Table */}
        <UnitRateMatrixTable
          rows={unitRows}
          onRateChange={(unitId, newRate) => {
            void mutateRate(unitId, newRate);
          }}
        />

        {/* 3. Dynamic & Seasonal Pricing Rules */}
        <PricingRulesCard
          rules={rules}
          onToggle={(ruleId, isActive) => {
            void mutateRuleToggle(ruleId, isActive);
          }}
          onOpenAddModal={() => setIsAddRuleModalOpen(true)}
        />
      </AdminPageContainer>

      {/* 4. Add Pricing Rule Modal */}
      <AddPricingRuleModal
        isOpen={isAddRuleModalOpen}
        onClose={() => setIsAddRuleModalOpen(false)}
        onSubmit={async (newRule) => {
          await addRule(newRule);
        }}
      />
    </>
  );
}
