/**
 * PricingStats — Phase 3.10 Pricing & Promotion.
 *
 * Summary cards showing average base rate, active seasonal rules count,
 * highest unit rate, and lowest budget rate.
 */

import { StatCard } from '@/components/admin/StatCard';
import { formatIDR, formatIDRCompact } from '@/utils/currency';
import type { PricingStatsData } from '@/types/admin';

interface PricingStatsProps {
  stats: PricingStatsData;
  isLoading?: boolean;
}

export function PricingStats({ stats, isLoading }: PricingStatsProps) {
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

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Average Base Rate */}
      <StatCard
        label="Average Base Rate"
        value={formatIDRCompact(stats.averageBaseRate)}
        subLabel="Standard rate per night"
        iconBg="bg-blue-50 text-blue-700 border border-blue-200"
        icon={
          <svg className="w-5 h-5 text-blue-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
      />

      {/* 2. Active Pricing Rules */}
      <StatCard
        label="Active Rate Rules"
        value={`${stats.activeRulesCount} Rules`}
        subLabel="Seasonal, weekend, and stay rules"
        trend={{ direction: 'up', value: `${stats.activeRulesCount} active in system` }}
        iconBg="bg-amber-50 text-amber-700 border border-amber-200"
        icon={
          <svg className="w-5 h-5 text-amber-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z" />
          </svg>
        }
      />

      {/* 3. Highest Unit Rate */}
      <StatCard
        label="Premium Peak Tier"
        value={formatIDR(stats.highestUnitRate)}
        subLabel="Highest base rate across villas"
        iconBg="bg-purple-50 text-purple-700 border border-purple-200"
        icon={
          <svg className="w-5 h-5 text-purple-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
          </svg>
        }
      />

      {/* 4. Entry Budget Rate */}
      <StatCard
        label="Budget Entry Tier"
        value={formatIDR(stats.lowestUnitRate)}
        subLabel="Most accessible room/dorm rate"
        iconBg="bg-emerald-50 text-emerald-700 border border-emerald-200"
        icon={
          <svg className="w-5 h-5 text-emerald-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
      />
    </div>
  );
}
