/**
 * PromotionStats — Phase 3.10 Pricing & Promotion.
 *
 * Summary cards showing active promo codes count, total coupon redemptions,
 * cumulative discount savings given to guests, and top performing promotion.
 */

import { StatCard } from '@/components/admin/StatCard';
import { formatIDRCompact } from '@/utils/currency';
import type { PromotionStatsData } from '@/types/admin';

interface PromotionStatsProps {
  stats: PromotionStatsData;
  isLoading?: boolean;
}

export function PromotionStats({ stats, isLoading }: PromotionStatsProps) {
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
      {/* 1. Active Promotions */}
      <StatCard
        label="Active Campaigns"
        value={`${stats.activePromos} Promos`}
        subLabel="Currently valid discount codes"
        iconBg="bg-blue-50 text-blue-700 border border-blue-200"
        icon={
          <svg className="w-5 h-5 text-blue-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L9.568 3z M6 6h.008v.008H6V6z" />
          </svg>
        }
      />

      {/* 2. Total Redemptions */}
      <StatCard
        label="Total Redemptions"
        value={String(stats.totalRedemptions)}
        subLabel="Used by guests during booking"
        trend={{ direction: 'up', value: 'Coupon usage count' }}
        iconBg="bg-emerald-50 text-emerald-700 border border-emerald-200"
        icon={
          <svg className="w-5 h-5 text-emerald-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
      />

      {/* 3. Total Discounts Value */}
      <StatCard
        label="Discounts Granted"
        value={formatIDRCompact(stats.totalDiscountValue)}
        subLabel="Cumulative promotional savings"
        iconBg="bg-amber-50 text-amber-700 border border-amber-200"
        icon={
          <svg className="w-5 h-5 text-amber-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
      />

      {/* 4. Top Performing Coupon */}
      <StatCard
        label="Top Promotion"
        value={stats.topPromoCode}
        subLabel="Most redeemed coupon code"
        trend={{ direction: 'up', value: 'High engagement' }}
        iconBg="bg-purple-50 text-purple-700 border border-purple-200"
        icon={
          <svg className="w-5 h-5 text-purple-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.496m5.007 0V5.625A2.625 2.625 0 0011.878 3h-.756a2.625 2.625 0 00-2.625 2.625v8.625" />
          </svg>
        }
      />
    </div>
  );
}
