/**
 * Calendar Service — Phase 3.5 & 4.5
 *
 * Calls real Laravel API endpoint: GET /api/admin/calendar?year=...&month=...
 */

import { apiGet } from '@/lib/apiClient';
import type { CalendarMonth } from '@/types/admin';

export async function fetchCalendarMonth(
  year: number,
  month: number,
): Promise<CalendarMonth> {
  return apiGet<CalendarMonth>(`/admin/calendar?year=${year}&month=${month}`);
}
