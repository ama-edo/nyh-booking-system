/**
 * GuestsPage — Phase 3.8 Guest Management.
 *
 * Full guest management page featuring guest directory summary KPIs,
 * stay status tabs and country filters, sortable guest table,
 * slide-over profile panel with stay timeline and staff notes,
 * and guest registration modal.
 *
 * Route: /admin/guests
 * Route: /admin/guests/:id — opens slide-over profile panel for specific guest
 */

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AdminPageContainer } from '@/components/admin/AdminPageContainer';
import { AdminErrorState } from '@/components/admin/AdminErrorState';
import { Button } from '@/components/ui';
import { useAdminGuests } from '@/hooks/useAdminGuests';
import { GuestStats } from '@/features/guests/GuestStats';
import { GuestFilters } from '@/features/guests/GuestFilters';
import { GuestTable } from '@/features/guests/GuestTable';
import { GuestDetailPanel } from '@/features/guests/GuestDetailPanel';
import { AddGuestModal } from '@/features/guests/AddGuestModal';
import type { AdminGuestRow, GuestFilterState } from '@/types/admin';

const EMPTY_FILTERS: GuestFilterState = {
  search: '',
  country: '',
  stayStatus: 'all',
};

export function GuestsPage() {
  const { id: urlGuestId } = useParams<{ id?: string }>();
  const navigate = useNavigate();

  const {
    guests = [],
    stats,
    isLoading,
    isError,
    refetch,
    mutateNotes,
    addGuest,
  } = useAdminGuests();

  const [filters, setFilters] = useState<GuestFilterState>(EMPTY_FILTERS);
  const [selectedGuest, setSelectedGuest] = useState<AdminGuestRow | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Sync selected guest with URL param on mount or URL change
  useEffect(() => {
    if (urlGuestId && guests.length > 0) {
      const found = guests.find((g) => g.id === urlGuestId);
      if (found) setSelectedGuest(found);
    }
  }, [urlGuestId, guests]);

  // Keep selectedGuest updated if data updates (e.g., notes update)
  useEffect(() => {
    if (selectedGuest) {
      const updated = guests.find((g) => g.id === selectedGuest.id);
      if (updated) setSelectedGuest(updated);
    }
  }, [guests]);

  // Handle row click
  function handleRowSelect(row: AdminGuestRow) {
    if (selectedGuest?.id === row.id) {
      handleClose();
    } else {
      setSelectedGuest(row);
      navigate(`/admin/guests/${row.id}`, { replace: true });
    }
  }

  // Handle close slide-over
  const handleClose = useCallback(() => {
    setSelectedGuest(null);
    navigate('/admin/guests', { replace: true });
  }, [navigate]);

  // Handle notes change
  function handleNotesChange(guestId: string, notes: string) {
    void mutateNotes(guestId, notes);
  }

  // Filtered rows
  const filteredRows = useMemo(() => {
    let rows = guests;

    if (filters.country) {
      rows = rows.filter((g) => g.country === filters.country);
    }

    if (filters.stayStatus !== 'all') {
      rows = rows.filter((g) => g.currentStayStatus === filters.stayStatus);
    }

    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      rows = rows.filter(
        (g) =>
          g.fullName.toLowerCase().includes(q) ||
          g.email.toLowerCase().includes(q) ||
          g.phone.toLowerCase().includes(q) ||
          g.country.toLowerCase().includes(q),
      );
    }

    return rows;
  }, [guests, filters]);

  // Extract unique countries
  const countries = useMemo(() => {
    const set = new Set<string>();
    for (const g of guests) {
      if (g.country) set.add(g.country);
    }
    return Array.from(set).sort();
  }, [guests]);

  // Stay status counts
  const statusCounts = useMemo(() => {
    return {
      all: guests.length,
      in_house: guests.filter((g) => g.currentStayStatus === 'in_house').length,
      upcoming: guests.filter((g) => g.currentStayStatus === 'upcoming').length,
      past: guests.filter((g) => g.currentStayStatus === 'past').length,
    };
  }, [guests]);

  if (isError) {
    return (
      <AdminPageContainer
        title="Guests"
        subtitle="View and manage guest profiles and booking history."
      >
        <AdminErrorState
          title="Failed to load guests"
          message="An error occurred while fetching your guest directory."
          onRetry={() => void refetch()}
        />
      </AdminPageContainer>
    );
  }

  return (
    <>
      <AdminPageContainer
        title="Guests"
        subtitle="View guest profiles, track lifetime value, and manage reservation histories."
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM3 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 019.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
            </svg>
            Add Guest
          </Button>
        }
      >
        {/* 1. Summary Statistics */}
        <GuestStats stats={stats} isLoading={isLoading} />

        {/* 2. Search & Country / Stay Filters */}
        <GuestFilters
          filters={filters}
          onChange={setFilters}
          countries={countries}
          counts={statusCounts}
        />

        {/* 3. Guest Data Table */}
        <GuestTable
          rows={filteredRows}
          isLoading={isLoading}
          selectedId={selectedGuest?.id ?? null}
          onSelect={handleRowSelect}
        />
      </AdminPageContainer>

      {/* 4. Slide-over Profile Panel */}
      <GuestDetailPanel
        guest={selectedGuest}
        onClose={handleClose}
        onNotesChange={handleNotesChange}
      />

      {/* 5. Add Guest Modal */}
      <AddGuestModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={async (data) => {
          const created = await addGuest(data);
          setSelectedGuest(created);
        }}
      />
    </>
  );
}
