/**
 * Dashboard Service — Phase 3.3 & 4.5
 *
 * Calls real Laravel API endpoint: GET /api/admin/dashboard
 */

import { apiGet } from '@/lib/apiClient';
import type { DashboardOverview } from '@/types/admin';

export async function fetchDashboardOverview(): Promise<DashboardOverview> {
  return apiGet<DashboardOverview>('/admin/dashboard');
}

export const getAdminDashboardOverview = fetchDashboardOverview;
