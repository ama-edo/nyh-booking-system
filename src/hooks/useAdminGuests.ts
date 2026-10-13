/**
 * useAdminGuests — React Query hook for Guest Management (Phase 3.8).
 *
 * Provides guest list, aggregate statistics, and optimistic mutations
 * for guest profiles, internal notes, and new guest registration.
 */

import { useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchAdminGuests,
  calculateGuestStats,
  updateGuestNotes,
  updateGuestProfile,
  createAdminGuest,
  type CreateGuestInput,
} from '@/services/adminGuestService';
import type { AdminGuestRow } from '@/types/admin';
import type { Guest } from '@/types/guest';

export const ADMIN_GUESTS_QUERY_KEY = ['admin', 'guests'] as const;

export function useAdminGuests() {
  const queryClient = useQueryClient();

  const query = useQuery<AdminGuestRow[]>({
    queryKey: ADMIN_GUESTS_QUERY_KEY,
    queryFn: () => fetchAdminGuests(),
    staleTime: 2 * 60 * 1000,
  });

  const guests = query.data ?? [];

  const stats = useMemo(() => {
    return calculateGuestStats(guests);
  }, [guests]);

  /**
   * Optimistically update a guest's internal staff notes.
   */
  async function mutateNotes(guestId: string, notes: string): Promise<void> {
    queryClient.setQueryData<AdminGuestRow[]>(
      ADMIN_GUESTS_QUERY_KEY,
      (prev) =>
        prev?.map((g) => (g.id === guestId ? { ...g, notes, updatedAt: new Date().toISOString() } : g)) ??
        [],
    );

    try {
      await updateGuestNotes(guestId, notes);
    } catch {
      void queryClient.invalidateQueries({ queryKey: ADMIN_GUESTS_QUERY_KEY });
    }
  }

  /**
   * Optimistically update a guest's profile info.
   */
  async function mutateProfile(guestId: string, profile: Partial<Guest>): Promise<void> {
    queryClient.setQueryData<AdminGuestRow[]>(
      ADMIN_GUESTS_QUERY_KEY,
      (prev) =>
        prev?.map((g) =>
          g.id === guestId ? { ...g, ...profile, updatedAt: new Date().toISOString() } : g,
        ) ?? [],
    );

    try {
      await updateGuestProfile(guestId, profile);
    } catch {
      void queryClient.invalidateQueries({ queryKey: ADMIN_GUESTS_QUERY_KEY });
    }
  }

  /**
   * Optimistically register a new guest.
   */
  async function addGuest(input: CreateGuestInput): Promise<AdminGuestRow> {
    const created = await createAdminGuest(input);
    queryClient.setQueryData<AdminGuestRow[]>(
      ADMIN_GUESTS_QUERY_KEY,
      (prev) => (prev ? [created, ...prev] : [created]),
    );
    return created;
  }

  return {
    ...query,
    guests,
    stats,
    mutateNotes,
    mutateProfile,
    addGuest,
  };
}
