/**
 * GuestStats — Phase 3.8 Guest Management.
 *
 * Summary cards showing total registered guests, in-house guests, returning guest rate,
 * and cumulative customer lifetime value.
 */

import { StatCard } from '@/components/admin/StatCard';
import { formatIDRCompact } from '@/utils/currency';
import type { GuestStatsData } from '@/types/admin';

interface GuestStatsProps {
  stats: GuestStatsData;
  isLoading?: boolean;
}

export function GuestStats({ stats, isLoading }: GuestStatsProps) {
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

  const returningRate = stats.totalGuests > 0
    ? Math.round((stats.returningGuests / stats.totalGuests) * 100)
    : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Total Registered Guests */}
      <StatCard
        label="Total Guests"
        value={String(stats.totalGuests)}
        subLabel="Registered guest profiles"
        iconBg="bg-blue-50 text-blue-700 border border-blue-200"
        icon={
          <svg className="w-5 h-5 text-blue-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
          </svg>
        }
      />

      {/* 2. Currently In-House */}
      <StatCard
        label="Currently In-House"
        value={String(stats.inHouseGuests)}
        subLabel="Guests checked in today"
        trend={{ direction: 'up', value: `${stats.inHouseGuests} active stays` }}
        iconBg="bg-amber-50 text-amber-700 border border-amber-200"
        icon={
          <svg className="w-5 h-5 text-amber-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
        }
      />

      {/* 3. Returning Guests Rate */}
      <StatCard
        label="Repeat Guests"
        value={`${returningRate}%`}
        subLabel={`${stats.returningGuests} of ${stats.totalGuests} guests with >1 booking`}
        trend={{ direction: 'up', value: `${stats.returningGuests} loyal guests` }}
        iconBg="bg-purple-50 text-purple-700 border border-purple-200"
        icon={
          <svg className="w-5 h-5 text-purple-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 00-3.7-3.7 48.678 48.678 0 00-7.324 0 4.006 4.006 0 00-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3l-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 003.7 3.7 48.656 48.656 0 007.324 0 4.006 4.006 0 003.7-3.7c.017-.22.032-.441.046-.662M4.5 12l3 3m-3-3l-3 3" />
          </svg>
        }
      />

      {/* 4. Total Guest LTV */}
      <StatCard
        label="Cumulative Guest LTV"
        value={formatIDRCompact(stats.totalGuestRevenue)}
        subLabel="Total revenue from all guest reservations"
        iconBg="bg-emerald-50 text-emerald-700 border border-emerald-200"
        icon={
          <svg className="w-5 h-5 text-emerald-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
      />
    </div>
  );
}
