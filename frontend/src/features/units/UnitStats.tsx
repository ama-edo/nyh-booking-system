/**
 * UnitStats — Phase 3.7 Unit Management.
 *
 * Summary cards showing total units, live occupancy rate, operational status, and average nightly rate.
 */

import { StatCard } from '@/components/admin/StatCard';
import { formatIDRCompact } from '@/utils/currency';
import type { UnitStatsData } from '@/types/admin';

interface UnitStatsProps {
  stats: UnitStatsData;
  isLoading?: boolean;
}

export function UnitStats({ stats, isLoading }: UnitStatsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border divide-warm-200 p-5 animate-pulse h-32"
          />
        ))}
      </div>
    );
  }

  const activeRatio = stats.totalUnits > 0
    ? Math.round((stats.activeUnits / stats.totalUnits) * 100)
    : 100;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Total Units */}
      <StatCard
        label="Total Bookable Units"
        value={String(stats.totalUnits)}
        subLabel="Registered across all properties"
        iconBg="bg-blue-50 text-blue-700 border border-blue-200"
        icon={
          <svg className="w-5 h-5 text-blue-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 21v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21m0 0h4.5V3.545M12.75 21h7.5V10.75M2.25 21h1.5m18 0h-18M2.25 9l4.5-1.636M18.75 3l-1.5.545m0 6.205l3 1.09" />
          </svg>
        }
      />

      {/* 2. Live Occupancy */}
      <StatCard
        label="Live Occupancy"
        value={`${stats.occupancyRate}%`}
        subLabel={`${stats.occupiedUnits} of ${stats.totalUnits} units currently occupied`}
        trend={{ direction: 'neutral', value: `${stats.occupiedUnits} occupied today` }}
        iconBg="bg-amber-50 text-amber-700 border border-amber-200"
        icon={
          <svg className="w-5 h-5 text-amber-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
          </svg>
        }
      />

      {/* 3. Operational Units */}
      <StatCard
        label="Active & Ready"
        value={`${stats.activeUnits} / ${stats.totalUnits}`}
        subLabel={`${stats.maintenanceUnits > 0 ? `${stats.maintenanceUnits} in maintenance` : 'All units online'}`}
        trend={{ direction: 'up', value: `${activeRatio}% operational` }}
        iconBg="bg-emerald-50 text-emerald-700 border border-emerald-200"
        icon={
          <svg className="w-5 h-5 text-emerald-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
      />

      {/* 4. Average Nightly Rate */}
      <StatCard
        label="Avg. Nightly Rate"
        value={formatIDRCompact(stats.averagePricePerNight)}
        subLabel="Across active portfolio"
        iconBg="bg-brand-50 text-brand-700 border border-brand-200"
        icon={
          <svg className="w-5 h-5 text-brand-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
      />
    </div>
  );
}
