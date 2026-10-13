/**
 * DashboardStats — 4-card KPI grid for the admin dashboard.
 *
 * Displays:
 *   1. Today's Check-ins
 *   2. Today's Check-outs
 *   3. Occupancy Rate
 *   4. Revenue This Month
 *
 * Uses StatCard and StatCardSkeleton from the admin component library.
 */

import { StatCard } from '@/components/admin/StatCard';
import { StatCardSkeleton } from '@/components/admin/AdminSkeleton';
import { formatIDRCompact } from '@/utils/currency';
import type { DashboardOverview } from '@/types/admin';

// ---- Icons ----

function CheckInIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
    </svg>
  );
}

function CheckOutIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 9V5.25A2.25 2.25 0 0110.5 3h6a2.25 2.25 0 012.25 2.25v13.5A2.25 2.25 0 0116.5 21h-6a2.25 2.25 0 01-2.25-2.25V15m-3 0l-3-3m0 0l3-3m-3 3H15" />
    </svg>
  );
}

function OccupancyIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
    </svg>
  );
}

function RevenueIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

// ---- Component ----

interface DashboardStatsProps {
  stats: DashboardOverview['stats'] | undefined;
  isLoading: boolean;
}

export function DashboardStats({ stats, isLoading }: DashboardStatsProps) {
  if (isLoading || !stats) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      <StatCard
        label="Today's Check-ins"
        value={String(stats.todayCheckIns)}
        subLabel="Confirmed arrivals"
        icon={<CheckInIcon />}
        iconBg="bg-brand-500"
        iconColor="text-white"
      />
      <StatCard
        label="Today's Check-outs"
        value={String(stats.todayCheckOuts)}
        subLabel="Expected departures"
        icon={<CheckOutIcon />}
        iconBg="bg-gold-500"
        iconColor="text-white"
      />
      <StatCard
        label="Occupancy Rate"
        value={`${stats.occupancyRate}%`}
        subLabel={`${stats.occupiedUnits} of ${stats.totalUnits} units occupied`}
        trend={
          stats.occupancyRate >= 70
            ? { direction: 'up', value: `${stats.occupancyRate}%`, label: 'occupancy' }
            : stats.occupancyRate >= 40
            ? { direction: 'neutral', value: `${stats.occupancyRate}%`, label: 'occupancy' }
            : { direction: 'down', value: `${stats.occupancyRate}%`, label: 'occupancy' }
        }
        icon={<OccupancyIcon />}
        iconBg="bg-success-500"
        iconColor="text-white"
      />
      <StatCard
        label="Revenue This Month"
        value={formatIDRCompact(stats.revenueThisMonth)}
        subLabel="Paid bookings only"
        icon={<RevenueIcon />}
        iconBg="bg-brand-700"
        iconColor="text-white"
      />
    </div>
  );
}
