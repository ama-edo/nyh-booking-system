/**
 * useCalendar — React Query hook for the admin booking calendar.
 *
 * Fetches the CalendarMonth data for the given year and month.
 * Data is keyed per-month so navigating back to a viewed month hits the cache.
 *
 * Usage:
 *   const { data, isLoading, isError } = useCalendar(2026, 9);
 */

import { useQuery } from '@tanstack/react-query';
import { fetchCalendarMonth } from '@/services/calendarService';
import type { CalendarMonth } from '@/types/admin';

export function calendarQueryKey(year: number, month: number) {
  return ['admin', 'calendar', year, month] as const;
}

export function useCalendar(year: number, month: number) {
  return useQuery<CalendarMonth>({
    queryKey: calendarQueryKey(year, month),
    queryFn: () => fetchCalendarMonth(year, month),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}
