/**
 * Hook: useAdminReports — Phase 3.11.
 *
 * Provides cached, reactive reporting data using TanStack React Query.
 */

import { useQuery } from '@tanstack/react-query';
import { fetchAdminReports } from '@/services/adminReportService';
import type { ReportFilterState, AdminReportsData } from '@/types/reports';

export function useAdminReports(filters: ReportFilterState) {
  return useQuery<AdminReportsData>({
    queryKey: ['admin', 'reports', filters],
    queryFn: () => fetchAdminReports(filters),
    staleTime: 1000 * 60 * 2, // 2 minutes
    refetchOnWindowFocus: false,
  });
}
