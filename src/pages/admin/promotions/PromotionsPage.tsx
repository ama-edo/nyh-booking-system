/**
 * PromotionsPage — Phase 3.10 Pricing & Promotion.
 *
 * Full promotion management view featuring campaign summary KPIs,
 * status tabs, discount type filters, sortable promotions table,
 * slide-over detail panel, and new promotion creation modal.
 *
 * Route: /admin/promotions
 */

import { useState, useMemo } from 'react';
import { AdminPageContainer } from '@/components/admin/AdminPageContainer';
import { AdminErrorState } from '@/components/admin/AdminErrorState';
import { Button } from '@/components/ui';
import { useAdminPromotions } from '@/hooks/useAdminPromotions';
import { PromotionStats } from '@/features/promotions/PromotionStats';
import { PromotionFilters } from '@/features/promotions/PromotionFilters';
import { PromotionTable } from '@/features/promotions/PromotionTable';
import { PromotionDetailPanel } from '@/features/promotions/PromotionDetailPanel';
import { AddPromotionModal } from '@/features/promotions/AddPromotionModal';
import type { AdminPromotionRow, PromotionFilterState } from '@/types/admin';
import type { PromotionStatus } from '@/types/pricing';

const EMPTY_FILTERS: PromotionFilterState = {
  search: '',
  status: '',
  discountType: '',
};

export function PromotionsPage() {
  const {
    promotions = [],
    stats,
    isLoading,
    isError,
    refetch,
    mutateStatus,
    addPromotion,
  } = useAdminPromotions();

  const [filters, setFilters] = useState<PromotionFilterState>(EMPTY_FILTERS);
  const [selectedPromo, setSelectedPromo] = useState<AdminPromotionRow | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Keep selectedPromo updated if data changes
  const activeSelectedPromo = useMemo(() => {
    if (!selectedPromo) return null;
    return promotions.find((p) => p.id === selectedPromo.id) ?? selectedPromo;
  }, [selectedPromo, promotions]);

  // Handle status toggle
  function handleToggleStatus(promoId: string, newStatus: PromotionStatus) {
    void mutateStatus(promoId, newStatus);
  }

  // Filtered rows
  const filteredRows = useMemo(() => {
    let rows = promotions;

    if (filters.status) {
      rows = rows.filter((p) => p.status === filters.status);
    }

    if (filters.discountType) {
      rows = rows.filter((p) => p.discountType === filters.discountType);
    }

    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      rows = rows.filter(
        (p) =>
          p.code.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      );
    }

    return rows;
  }, [promotions, filters]);

  // Status counts
  const statusCounts = useMemo(() => {
    const counts: Record<PromotionStatus | '', number> = {
      '': promotions.length,
      active: 0,
      expired: 0,
      scheduled: 0,
      disabled: 0,
    };
    for (const p of promotions) {
      if (p.status in counts) {
        counts[p.status]++;
      }
    }
    return counts;
  }, [promotions]);

  if (isError) {
    return (
      <AdminPageContainer
        title="Promotions"
        subtitle="Manage discount codes and promotional pricing."
      >
        <AdminErrorState
          title="Failed to load promotions"
          message="An error occurred while fetching promotional campaigns."
          onRetry={() => void refetch()}
        />
      </AdminPageContainer>
    );
  }

  return (
    <>
      <AdminPageContainer
        title="Promotions"
        subtitle="Configure discount coupons, manage redemption limits, and track campaign performance."
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            New Promotion
          </Button>
        }
      >
        {/* 1. Summary Statistics */}
        <PromotionStats stats={stats} isLoading={isLoading} />

        {/* 2. Status Tabs & Filters */}
        <PromotionFilters
          filters={filters}
          onChange={setFilters}
          statusCounts={statusCounts}
        />

        {/* 3. Promotion Data Table */}
        <PromotionTable
          rows={filteredRows}
          isLoading={isLoading}
          selectedId={activeSelectedPromo?.id ?? null}
          onSelect={(promo) => setSelectedPromo(promo)}
          onToggleStatus={handleToggleStatus}
        />
      </AdminPageContainer>

      {/* 4. Slide-over Detail Panel */}
      <PromotionDetailPanel
        promo={activeSelectedPromo}
        onClose={() => setSelectedPromo(null)}
        onToggleStatus={handleToggleStatus}
      />

      {/* 5. Add Promotion Modal */}
      <AddPromotionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={async (data) => {
          const created = await addPromotion(data);
          setSelectedPromo(created);
        }}
      />
    </>
  );
}
