/**
 * UnitsPage — Phase 3.7 Unit Management.
 *
 * Full unit management view featuring portfolio summary KPIs,
 * parent property and category filters, occupancy state tracker,
 * sortable data table, slide-over detail panel with pricing & status editors,
 * and new unit creation modal.
 *
 * Route: /admin/units
 * Route: /admin/units/:id — opens slide-over detail panel for specific unit
 * Supports URL search param: ?accommodationId=acc-001 (filters to specific property)
 */

import { useState, useMemo, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { AdminPageContainer } from '@/components/admin/AdminPageContainer';
import { AdminErrorState } from '@/components/admin/AdminErrorState';
import { Button } from '@/components/ui';
import { useAdminUnits } from '@/hooks/useAdminUnits';
import { UnitStats } from '@/features/units/UnitStats';
import { UnitFilters } from '@/features/units/UnitFilters';
import { UnitTable } from '@/features/units/UnitTable';
import { UnitDetailPanel } from '@/features/units/UnitDetailPanel';
import { AddUnitModal } from '@/features/units/AddUnitModal';
import { EditUnitModal } from '@/features/units/EditUnitModal';
import type { AdminUnitRow, UnitFilterState } from '@/types/admin';
import type { AccommodationType, AccommodationStatus } from '@/types/accommodation';

export function UnitsPage() {
  const { id: urlUnitId } = useParams<{ id?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const queryAccId = searchParams.get('accommodationId') || '';

  const {
    units = [],
    stats,
    isLoading,
    isError,
    refetch,
    mutateStatus,
    mutatePrice,
    addUnit,
    updateUnit,
    deleteUnit,
  } = useAdminUnits();

  const [filters, setFilters] = useState<UnitFilterState>({
    search: '',
    accommodationId: queryAccId,
    type: '',
    status: '',
    occupancy: 'all',
  });

  const effectiveAccommodationId = queryAccId || filters.accommodationId;
  const effectiveFilters = useMemo(
    () => ({ ...filters, accommodationId: effectiveAccommodationId }),
    [filters, effectiveAccommodationId],
  );

  const selectedUnit = useMemo(() => {
    if (!urlUnitId) return null;
    return units.find((u) => u.id === urlUnitId) ?? null;
  }, [urlUnitId, units]);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<AdminUnitRow | null>(null);

  // Update URL search param when accommodationId filter changes
  function handleFilterChange(newFilters: UnitFilterState) {
    setFilters(newFilters);
    if (newFilters.accommodationId) {
      setSearchParams({ accommodationId: newFilters.accommodationId });
    } else {
      setSearchParams({});
    }
  }

  // Row selection: toggle panel & update URL
  function handleRowSelect(row: AdminUnitRow) {
    if (selectedUnit?.id === row.id) {
      handleClose();
    } else {
      const accParam = effectiveAccommodationId ? `?accommodationId=${effectiveAccommodationId}` : '';
      navigate(`/admin/units/${row.id}${accParam}`, { replace: true });
    }
  }

  // Close panel
  const handleClose = useCallback(() => {
    const accParam = effectiveAccommodationId ? `?accommodationId=${effectiveAccommodationId}` : '';
    navigate(`/admin/units${accParam}`, { replace: true });
  }, [navigate, effectiveAccommodationId]);

  // Status mutation
  function handleStatusChange(unitId: string, newStatus: AccommodationStatus) {
    void mutateStatus(unitId, newStatus);
  }

  // Price mutation
  function handlePriceChange(unitId: string, newPrice: number) {
    void mutatePrice(unitId, newPrice);
  }

  // Filtered rows
  const filteredRows = useMemo(() => {
    let rows = units;

    if (filters.accommodationId) {
      rows = rows.filter((u) => u.accommodationId === filters.accommodationId);
    }

    if (filters.type) {
      rows = rows.filter((u) => u.type === filters.type);
    }

    if (filters.status) {
      rows = rows.filter((u) => u.status === filters.status);
    }

    if (filters.occupancy === 'occupied') {
      rows = rows.filter((u) => u.isOccupied);
    } else if (filters.occupancy === 'vacant') {
      rows = rows.filter((u) => !u.isOccupied);
    }

    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      rows = rows.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.accommodationName.toLowerCase().includes(q) ||
          u.description.toLowerCase().includes(q),
      );
    }

    return rows;
  }, [units, filters]);

  // Category counts
  const typeCounts = useMemo(() => {
    const counts: Record<AccommodationType | '', number> = {
      '': units.length,
      private_room: 0,
      villa: 0,
      dormitory: 0,
    };
    for (const u of units) {
      if (u.type in counts) {
        counts[u.type]++;
      }
    }
    return counts;
  }, [units]);

  if (isError) {
    return (
      <AdminPageContainer title="Units" subtitle="Manage bookable units within each property.">
        <AdminErrorState
          title="Failed to load units"
          message="An error occurred while fetching bookable units."
          onRetry={() => void refetch()}
        />
      </AdminPageContainer>
    );
  }

  return (
    <>
      <AdminPageContainer
        title="Units"
        subtitle="Manage bookable units, monitor live occupancy, and update rates across all properties."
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
            Add Unit
          </Button>
        }
      >
        {/* 1. KPI Statistics */}
        <UnitStats stats={stats} isLoading={isLoading} />

        {/* 2. Search & Property / Category Filters */}
        <UnitFilters
          filters={effectiveFilters}
          onChange={handleFilterChange}
          typeCounts={typeCounts}
        />

        {/* 3. Unit Data Table */}
        <UnitTable
          rows={filteredRows}
          isLoading={isLoading}
          selectedId={selectedUnit?.id ?? null}
          onSelect={handleRowSelect}
        />
      </AdminPageContainer>

      {/* 4. Slide-over Detail Panel */}
      <UnitDetailPanel
        unit={selectedUnit}
        onClose={handleClose}
        onStatusChange={handleStatusChange}
        onPriceChange={handlePriceChange}
        onEdit={(unit) => setEditingUnit(unit)}
        onDelete={async (unitId) => {
          await deleteUnit(unitId);
          handleClose();
        }}
      />

      {/* 5. Add Unit Modal */}
      <AddUnitModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        defaultAccommodationId={effectiveAccommodationId}
        onSubmit={async (data) => {
          const created = await addUnit(data);
          const accParam = effectiveAccommodationId ? `?accommodationId=${effectiveAccommodationId}` : '';
          navigate(`/admin/units/${created.id}${accParam}`);
        }}
      />

      {/* 6. Edit Unit Modal */}
      <EditUnitModal
        isOpen={Boolean(editingUnit)}
        unit={editingUnit}
        onClose={() => setEditingUnit(null)}
        onSubmit={async (unitId, data) => {
          await updateUnit(unitId, data);
        }}
      />
    </>
  );
}
