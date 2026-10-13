/**
 * BookingsPage — Phase 3.4 Admin Booking Management.
 *
 * Full booking list with status tabs, search/filter bar, sortable data table,
 * and a right-side slide-over detail panel.
 *
 * URL: /admin/bookings
 * URL: /admin/bookings/:id  — opens the detail panel for that booking on mount
 */

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AdminPageContainer } from '@/components/admin/AdminPageContainer';
import { AdminErrorState } from '@/components/admin/AdminErrorState';
import { useAdminBookings } from '@/hooks/useAdminBookings';
import { BookingStatusTabs } from '@/features/bookings/BookingStatusTabs';
import { BookingFilters } from '@/features/bookings/BookingFilters';
import { BookingTable } from '@/features/bookings/BookingTable';
import { BookingDetailPanel } from '@/features/bookings/BookingDetailPanel';
import type { AdminBookingRow, BookingFilterState } from '@/types/admin';
import type { BookingStatus } from '@/types/booking';

// ---- Empty filter state ----

const EMPTY_FILTERS: BookingFilterState = {
  search: '',
  status: '',
  paymentStatus: '',
  dateFrom: '',
  dateTo: '',
};

// ---- Component ----

export function BookingsPage() {
  const { id: urlBookingId } = useParams<{ id?: string }>();
  const navigate = useNavigate();

  const { data: allBookings = [], isLoading, isError, refetch, mutateStatus } = useAdminBookings();

  const [filters, setFilters] = useState<BookingFilterState>(EMPTY_FILTERS);
  const [selectedBooking, setSelectedBooking] = useState<AdminBookingRow | null>(null);

  // If navigated to /admin/bookings/:id, open that booking's panel
  useEffect(() => {
    if (urlBookingId && allBookings.length > 0) {
      const found = allBookings.find((b) => b.id === urlBookingId);
      if (found) setSelectedBooking(found);
    }
  }, [urlBookingId, allBookings]);

  // Update the panel whenever the selected booking's data changes (e.g. after status mutation)
  useEffect(() => {
    if (selectedBooking) {
      const updated = allBookings.find((b) => b.id === selectedBooking.id);
      if (updated) setSelectedBooking(updated);
    }
  }, [allBookings]);

  // Sync status filter from tab to filters state
  function handleTabSelect(status: BookingStatus | '') {
    setFilters((prev) => ({ ...prev, status }));
  }

  // Row click: toggle panel
  function handleRowSelect(row: AdminBookingRow) {
    if (selectedBooking?.id === row.id) {
      handleClose();
    } else {
      setSelectedBooking(row);
      navigate(`/admin/bookings/${row.id}`, { replace: true });
    }
  }

  // Close panel
  const handleClose = useCallback(() => {
    setSelectedBooking(null);
    navigate('/admin/bookings', { replace: true });
  }, [navigate]);

  // Status change: optimistic update via cache mutation
  function handleStatusChange(bookingId: string, newStatus: BookingStatus) {
    mutateStatus(bookingId, newStatus);
  }

  // ---- Filtering ----

  const filteredRows = useMemo(() => {
    let rows = allBookings;

    if (filters.status) {
      rows = rows.filter((b) => b.status === filters.status);
    }
    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      rows = rows.filter(
        (b) =>
          b.bookingNumber.toLowerCase().includes(q) ||
          b.guestName.toLowerCase().includes(q),
      );
    }
    if (filters.paymentStatus) {
      rows = rows.filter((b) => b.paymentStatus === filters.paymentStatus);
    }
    if (filters.dateFrom) {
      rows = rows.filter((b) => b.checkIn >= filters.dateFrom);
    }
    if (filters.dateTo) {
      rows = rows.filter((b) => b.checkIn <= filters.dateTo);
    }

    return rows;
  }, [allBookings, filters]);

  // ---- Tab counts ----

  const tabCounts = useMemo(() => {
    const statusList: Array<BookingStatus | ''> = [
      '', 'pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled', 'no_show',
    ];
    const result = {} as Record<BookingStatus | '', number>;
    for (const s of statusList) {
      result[s] = s === ''
        ? allBookings.length
        : allBookings.filter((b) => b.status === s).length;
    }
    return result;
  }, [allBookings]);

  // ---- Error state ----

  if (isError) {
    return (
      <AdminPageContainer title="Bookings" subtitle="Manage all guest reservations.">
        <AdminErrorState
          title="Failed to load bookings"
          message="An error occurred while fetching the booking list."
          onRetry={() => void refetch()}
        />
      </AdminPageContainer>
    );
  }

  return (
    <>
      <AdminPageContainer
        title="Bookings"
        subtitle="Manage all guest reservations."
      >
        {/* Status tabs */}
        <BookingStatusTabs
          activeStatus={filters.status}
          counts={tabCounts}
          onSelect={handleTabSelect}
        />

        {/* Search + filter bar */}
        <BookingFilters filters={filters} onChange={setFilters} />

        {/* Booking table */}
        <BookingTable
          rows={filteredRows}
          isLoading={isLoading}
          selectedId={selectedBooking?.id ?? null}
          onSelect={handleRowSelect}
        />
      </AdminPageContainer>

      {/* Detail panel (rendered outside the container so it overlays correctly) */}
      <BookingDetailPanel
        booking={selectedBooking}
        onClose={handleClose}
        onStatusChange={handleStatusChange}
      />
    </>
  );
}
