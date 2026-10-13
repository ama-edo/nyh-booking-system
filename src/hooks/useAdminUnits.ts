/**
 * useAdminUnits — React Query hook for Unit Management (Phase 3.7).
 *
 * Handles unit fetching, aggregate statistics, and optimistic cache mutations
 * for unit status, pricing, and unit registration.
 */

import { useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchAdminUnits,
  calculateUnitStats,
  updateUnitStatus,
  updateUnitPrice,
  createAdminUnit,
  updateAdminUnit,
  deleteAdminUnit,
  type CreateUnitInput,
} from '@/services/adminUnitService';
import type { AdminUnitRow } from '@/types/admin';
import type { AccommodationStatus } from '@/types/accommodation';

export const ADMIN_UNITS_QUERY_KEY = ['admin', 'units'] as const;

export function useAdminUnits() {
  const queryClient = useQueryClient();

  const query = useQuery<AdminUnitRow[]>({
    queryKey: ADMIN_UNITS_QUERY_KEY,
    queryFn: () => fetchAdminUnits(),
    staleTime: 2 * 60 * 1000,
  });

  const units = query.data ?? [];

  const stats = useMemo(() => {
    return calculateUnitStats(units);
  }, [units]);

  /**
   * Optimistically update unit status in query cache and backend store.
   */
  async function mutateStatus(unitId: string, newStatus: AccommodationStatus): Promise<void> {
    queryClient.setQueryData<AdminUnitRow[]>(
      ADMIN_UNITS_QUERY_KEY,
      (prev) =>
        prev?.map((unit) => (unit.id === unitId ? { ...unit, status: newStatus } : unit)) ?? [],
    );

    try {
      await updateUnitStatus(unitId, newStatus);
    } catch {
      void queryClient.invalidateQueries({ queryKey: ADMIN_UNITS_QUERY_KEY });
    }
  }

  /**
   * Optimistically update unit price in query cache and backend store.
   */
  async function mutatePrice(unitId: string, newPrice: number): Promise<void> {
    queryClient.setQueryData<AdminUnitRow[]>(
      ADMIN_UNITS_QUERY_KEY,
      (prev) =>
        prev?.map((unit) => (unit.id === unitId ? { ...unit, pricePerNight: newPrice } : unit)) ??
        [],
    );

    try {
      await updateUnitPrice(unitId, newPrice);
    } catch {
      void queryClient.invalidateQueries({ queryKey: ADMIN_UNITS_QUERY_KEY });
    }
  }

  /**
   * Optimistically add a newly created unit to the cache.
   */
  async function addUnit(input: CreateUnitInput): Promise<AdminUnitRow> {
    const created = await createAdminUnit(input);
    queryClient.setQueryData<AdminUnitRow[]>(
      ADMIN_UNITS_QUERY_KEY,
      (prev) => (prev ? [created, ...prev] : [created]),
    );
    return created;
  }

  /**
   * Update an existing unit.
   */
  async function updateUnit(
    unitId: string,
    input: Partial<CreateUnitInput>,
  ): Promise<AdminUnitRow> {
    const updated = await updateAdminUnit(unitId, input);
    queryClient.setQueryData<AdminUnitRow[]>(
      ADMIN_UNITS_QUERY_KEY,
      (prev) => prev?.map((u) => (u.id === unitId ? { ...u, ...updated } : u)) ?? [],
    );
    queryClient.invalidateQueries({ queryKey: ADMIN_UNITS_QUERY_KEY });
    return updated;
  }

  /**
   * Delete an existing unit.
   */
  async function deleteUnit(unitId: string): Promise<void> {
    await deleteAdminUnit(unitId);
    queryClient.setQueryData<AdminUnitRow[]>(
      ADMIN_UNITS_QUERY_KEY,
      (prev) => prev?.filter((u) => u.id !== unitId) ?? [],
    );
    queryClient.invalidateQueries({ queryKey: ADMIN_UNITS_QUERY_KEY });
  }

  return {
    ...query,
    units,
    stats,
    mutateStatus,
    mutatePrice,
    addUnit,
    updateUnit,
    deleteUnit,
  };
}
