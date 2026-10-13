/**
 * OccupancyBar — visual occupancy indicator for the admin dashboard.
 *
 * Shows a compact summary of unit occupancy across all properties:
 *   - Occupied count / Total units
 *   - Animated fill bar
 *   - Pending payments alert
 *   - Upcoming check-ins (next 7 days)
 *   - Cancellations this month
 */

import type { DashboardOverview } from '@/types/admin';

// ---- Component ----

interface OccupancyBarProps {
  stats: DashboardOverview['stats'];
}

export function OccupancyBar({ stats }: OccupancyBarProps) {
  const pct = Math.min(stats.occupancyRate, 100);
  const barColor =
    pct >= 80 ? 'bg-success-500' : pct >= 50 ? 'bg-brand-500' : 'bg-warning-500';

  return (
    <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold text-brand-950">Property Snapshot</p>
        <span className="text-xs text-warm-500">Today</span>
      </div>

      {/* Occupancy bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-warm-600">Occupancy</span>
          <span className="text-xs font-semibold text-brand-950">
            {stats.occupiedUnits} / {stats.totalUnits} units
          </span>
        </div>
        <div className="h-2 rounded-full bg-warm-100 overflow-hidden">
          <div
            className={`h-full rounded-full ${barColor} transition-all duration-700`}
            style={{ width: `${pct}%` }}
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Occupancy ${pct}%`}
          />
        </div>
      </div>

      {/* Quick stats row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs text-warm-500">Upcoming (7d)</span>
          <span className="text-lg font-bold text-brand-950 leading-none">
            {stats.upcomingBookings7Days}
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-xs text-warm-500">Pending Pay</span>
          <span className={`text-lg font-bold leading-none ${stats.pendingPaymentsCount > 0 ? 'text-warning-700' : 'text-brand-950'}`}>
            {stats.pendingPaymentsCount}
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-xs text-warm-500">Cancelled</span>
          <span className={`text-lg font-bold leading-none ${stats.cancelledThisMonth > 0 ? 'text-danger-500' : 'text-brand-950'}`}>
            {stats.cancelledThisMonth}
          </span>
        </div>
      </div>
    </div>
  );
}
