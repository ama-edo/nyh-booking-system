/**
 * useAdminBookings — React Query hook for the admin booking management list.
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchAdminBookings, updateAdminBookingStatus } from '@/services/adminBookingService';
import type { AdminBookingRow } from '@/types/admin';
import type { BookingStatus } from '@/types/booking';

export const ADMIN_BOOKINGS_QUERY_KEY = ['admin', 'bookings'] as const;

export function useAdminBookings() {
  const queryClient = useQueryClient();

  const query = useQuery<AdminBookingRow[]>({
    queryKey: ADMIN_BOOKINGS_QUERY_KEY,
    queryFn: () => fetchAdminBookings(),
    staleTime: 2 * 60 * 1000,
  });

  async function mutateStatus(bookingId: string, newStatus: BookingStatus): Promise<void> {
    // Optimistic update
    queryClient.setQueryData<AdminBookingRow[]>(
      ADMIN_BOOKINGS_QUERY_KEY,
      (prev) =>
        prev?.map((b) =>
          b.id === bookingId ? { ...b, status: newStatus } : b,
        ) ?? [],
    );

    try {
      await updateAdminBookingStatus(bookingId, newStatus);
      queryClient.invalidateQueries({ queryKey: ADMIN_BOOKINGS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'calendar'] });
    } catch {
      queryClient.invalidateQueries({ queryKey: ADMIN_BOOKINGS_QUERY_KEY });
    }
  }

  return {
    ...query,
    bookings: query.data ?? [],
    mutateStatus,
  };
}
