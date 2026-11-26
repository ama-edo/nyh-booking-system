/**
 * TodayActivityPanel — combined check-in/check-out activity panel.
 *
 * Shows today's arrivals and departures side-by-side in a two-column layout.
 * On mobile, stacks vertically.
 *
 * Each section uses DashboardBookingTable for consistent formatting.
 */

import { DashboardBookingTable } from './DashboardBookingTable';
import { TableSkeleton } from '@/components/admin/AdminSkeleton';
import type { DashboardOverview } from '@/types/admin';

// ---- Props ----

interface TodayActivityPanelProps {
  data: Pick<DashboardOverview, 'todayCheckInList' | 'todayCheckOutList'> | undefined;
  isLoading: boolean;
}

// ---- Component ----

export function TodayActivityPanel({ data, isLoading }: TodayActivityPanelProps) {
  if (isLoading || !data) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <TableSkeleton rows={3} cols={4} />
        <TableSkeleton rows={3} cols={4} />
      </div>
    );
  }

  return (
    <div>
      {/* Section header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="admin-status-dot bg-success-500" />
        <h2 className="text-sm font-semibold text-brand-950 uppercase tracking-wide">
          Today's Activity
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <DashboardBookingTable
          title="Checking In Today"
          rows={data.todayCheckInList}
          emptyMessage="No check-ins scheduled for today."
        />
        <DashboardBookingTable
          title="Checking Out Today"
          rows={data.todayCheckOutList}
          emptyMessage="No check-outs scheduled for today."
        />
      </div>
    </div>
  );
}
