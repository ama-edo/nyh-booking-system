/**
 * useDashboard — React Query hook for the admin dashboard overview.
 *
 * Wraps fetchDashboardOverview from the dashboard service.
 * Returns the full DashboardOverview when loaded, or null during loading/error.
 *
 * Usage:
 *   const { data, isLoading, isError } = useDashboard();
 */

import { useQuery } from '@tanstack/react-query';
import { fetchDashboardOverview } from '@/services/dashboardService';
import type { DashboardOverview } from '@/types/admin';

export const DASHBOARD_QUERY_KEY = ['admin', 'dashboard'] as const;

export function useDashboard() {
  return useQuery<DashboardOverview>({
    queryKey: DASHBOARD_QUERY_KEY,
    queryFn: fetchDashboardOverview,
    // Dashboard data is fairly stable — refresh every 5 minutes
    staleTime: 5 * 60 * 1000,
  });
}
