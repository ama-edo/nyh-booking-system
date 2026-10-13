/**
 * AccommodationsAdminPage — Phase 3.6 Accommodation Management.
 *
 * Full property management page with portfolio summary statistics,
 * interactive category/status filters, sortable accommodation data table,
 * slide-over detail panel with associated unit metrics, and add-property modal.
 *
 * Route: /admin/accommodations
 * Route: /admin/accommodations/:id — opens slide-over detail panel for specific property
 */

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AdminPageContainer } from '@/components/admin/AdminPageContainer';
import { AdminErrorState } from '@/components/admin/AdminErrorState';
import { Button } from '@/components/ui';
import { useAdminAccommodations } from '@/hooks/useAdminAccommodations';
import { AccommodationStats } from '@/features/accommodations/AccommodationStats';
import { AccommodationFilters } from '@/features/accommodations/AccommodationFilters';
import { AccommodationTable } from '@/features/accommodations/AccommodationTable';
import { AccommodationDetailPanel } from '@/features/accommodations/AccommodationDetailPanel';
import { AddAccommodationModal } from '@/features/accommodations/AddAccommodationModal';
import { EditAccommodationModal } from '@/features/accommodations/EditAccommodationModal';
import type { AdminAccommodationRow, AccommodationFilterState } from '@/types/admin';
import type { AccommodationType, AccommodationStatus } from '@/types/accommodation';

const EMPTY_FILTERS: AccommodationFilterState = {
  search: '',
  type: '',
  status: '',
};

export function AccommodationsAdminPage() {
  const { id: urlAccId } = useParams<{ id?: string }>();
  const navigate = useNavigate();

  const {
    accommodations = [],
    stats,
    isLoading,
    isError,
    refetch,
    mutateStatus,
    addAccommodation,
    updateAccommodation,
    deleteAccommodation,
  } = useAdminAccommodations();

  const [filters, setFilters] = useState<AccommodationFilterState>(EMPTY_FILTERS);
  const [selectedAccommodation, setSelectedAccommodation] = useState<AdminAccommodationRow | null>(null);
  const [editingAccommodation, setEditingAccommodation] = useState<AdminAccommodationRow | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Sync selected accommodation with URL param on mount or URL change
  useEffect(() => {
    if (urlAccId && accommodations.length > 0) {
      const found = accommodations.find((a) => a.id === urlAccId);
      if (found) setSelectedAccommodation(found);
    }
  }, [urlAccId, accommodations]);

  // Keep selectedAccommodation synchronized if data updates (e.g., status mutation)
  useEffect(() => {
    if (selectedAccommodation) {
      const updated = accommodations.find((a) => a.id === selectedAccommodation.id);
      if (updated) setSelectedAccommodation(updated);
    }
  }, [accommodations]);

  // Handle row click
  function handleRowSelect(row: AdminAccommodationRow) {
    if (selectedAccommodation?.id === row.id) {
      handleClose();
    } else {
      setSelectedAccommodation(row);
      navigate(`/admin/accommodations/${row.id}`, { replace: true });
    }
  }

  // Handle close slide-over
  const handleClose = useCallback(() => {
    setSelectedAccommodation(null);
    navigate('/admin/accommodations', { replace: true });
  }, [navigate]);

  // Handle status mutation
  function handleStatusChange(id: string, newStatus: AccommodationStatus) {
    void mutateStatus(id, newStatus);
  }

  // Filtered rows
  const filteredRows = useMemo(() => {
    let rows = accommodations;

    if (filters.type) {
      rows = rows.filter((a) => a.type === filters.type);
    }

    if (filters.status) {
      rows = rows.filter((a) => a.status === filters.status);
    }

    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      rows = rows.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.location.toLowerCase().includes(q) ||
          (a.address && a.address.toLowerCase().includes(q)),
      );
    }

    return rows;
  }, [accommodations, filters]);

  // Type counts for filter pills
  const typeCounts = useMemo(() => {
    const counts: Record<AccommodationType | '', number> = {
      '': accommodations.length,
      private_room: 0,
      villa: 0,
      dormitory: 0,
    };
    for (const a of accommodations) {
      if (a.type in counts) {
        counts[a.type]++;
      }
    }
    return counts;
  }, [accommodations]);

  // Error state
  if (isError) {
    return (
      <AdminPageContainer
        title="Accommodations"
        subtitle="Manage your properties and their details."
      >
        <AdminErrorState
          title="Failed to load accommodations"
          message="An error occurred while fetching your property portfolio."
          onRetry={() => void refetch()}
        />
      </AdminPageContainer>
    );
  }

  return (
    <>
      <AdminPageContainer
        title="Accommodations"
        subtitle="Manage your properties, types, amenities, and view associated units."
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
            Add Property
          </Button>
        }
      >
        {/* 1. Summary Statistics */}
        <AccommodationStats stats={stats} isLoading={isLoading} />

        {/* 2. Search & Category Filters */}
        <AccommodationFilters
          filters={filters}
          onChange={setFilters}
          typeCounts={typeCounts}
        />

        {/* 3. Property Data Table */}
        <AccommodationTable
          rows={filteredRows}
          isLoading={isLoading}
          selectedId={selectedAccommodation?.id ?? null}
          onSelect={handleRowSelect}
        />
      </AdminPageContainer>

      {/* 4. Slide-over Detail Panel */}
      <AccommodationDetailPanel
        accommodation={selectedAccommodation}
        onClose={handleClose}
        onStatusChange={handleStatusChange}
        onEdit={(acc) => setEditingAccommodation(acc)}
        onDelete={async (id) => {
          await deleteAccommodation(id);
          handleClose();
        }}
      />

      {/* 5. Add Property Modal */}
      <AddAccommodationModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={async (data) => {
          const created = await addAccommodation(data);
          setSelectedAccommodation(created);
        }}
      />

      {/* 6. Edit Property Modal */}
      <EditAccommodationModal
        isOpen={Boolean(editingAccommodation)}
        accommodation={editingAccommodation}
        onClose={() => setEditingAccommodation(null)}
        onSubmit={async (id, data) => {
          const updated = await updateAccommodation(id, data);
          setSelectedAccommodation(updated);
        }}
      />
    </>
  );
}
