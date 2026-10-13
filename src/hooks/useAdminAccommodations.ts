/**
 * useAdminAccommodations — React Query hook for Admin Accommodation Management (Phase 3.6).
 *
 * Provides property list, aggregate metrics, and optimistic mutations for status changes
 * and new property additions.
 */

import { useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchAdminAccommodations,
  calculateAccommodationStats,
  updateAccommodationStatus,
  createAdminAccommodation,
  updateAdminAccommodation,
  deleteAdminAccommodation,
  type CreateAccommodationInput,
} from '@/services/adminAccommodationService';
import type { AdminAccommodationRow } from '@/types/admin';
import type { AccommodationStatus } from '@/types/accommodation';

export const ADMIN_ACCOMMODATIONS_QUERY_KEY = ['admin', 'accommodations'] as const;

export function useAdminAccommodations() {
  const queryClient = useQueryClient();

  const query = useQuery<AdminAccommodationRow[]>({
    queryKey: ADMIN_ACCOMMODATIONS_QUERY_KEY,
    queryFn: () => fetchAdminAccommodations(),
    staleTime: 2 * 60 * 1000,
  });

  const rows = query.data ?? [];

  const stats = useMemo(() => {
    return calculateAccommodationStats(rows);
  }, [rows]);

  /**
   * Optimistically update property status in the query cache and persist in backend.
   */
  async function mutateStatus(id: string, newStatus: AccommodationStatus): Promise<void> {
    queryClient.setQueryData<AdminAccommodationRow[]>(
      ADMIN_ACCOMMODATIONS_QUERY_KEY,
      (prev) =>
        prev?.map((item) => (item.id === id ? { ...item, status: newStatus } : item)) ?? [],
    );

    try {
      await updateAccommodationStatus(id, newStatus);
    } catch {
      // Revert if error
      void queryClient.invalidateQueries({ queryKey: ADMIN_ACCOMMODATIONS_QUERY_KEY });
    }
  }

  /**
   * Optimistically add a new property to the cache.
   */
  async function addAccommodation(input: CreateAccommodationInput): Promise<AdminAccommodationRow> {
    const created = await createAdminAccommodation(input);
    queryClient.setQueryData<AdminAccommodationRow[]>(
      ADMIN_ACCOMMODATIONS_QUERY_KEY,
      (prev) => (prev ? [created, ...prev] : [created]),
    );
    return created;
  }

  /**
   * Update an existing property.
   */
  async function updateAccommodation(
    id: string,
    input: Partial<CreateAccommodationInput>,
  ): Promise<AdminAccommodationRow> {
    const updated = await updateAdminAccommodation(id, input);
    queryClient.setQueryData<AdminAccommodationRow[]>(
      ADMIN_ACCOMMODATIONS_QUERY_KEY,
      (prev) => prev?.map((item) => (item.id === id ? { ...item, ...updated } : item)) ?? [],
    );
    queryClient.invalidateQueries({ queryKey: ADMIN_ACCOMMODATIONS_QUERY_KEY });
    return updated;
  }

  /**
   * Delete an existing property.
   */
  async function deleteAccommodation(id: string): Promise<void> {
    await deleteAdminAccommodation(id);
    queryClient.setQueryData<AdminAccommodationRow[]>(
      ADMIN_ACCOMMODATIONS_QUERY_KEY,
      (prev) => prev?.filter((item) => item.id !== id) ?? [],
    );
    queryClient.invalidateQueries({ queryKey: ADMIN_ACCOMMODATIONS_QUERY_KEY });
  }

  return {
    ...query,
    accommodations: rows,
    stats,
    mutateStatus,
    addAccommodation,
    updateAccommodation,
    deleteAccommodation,
  };
}
