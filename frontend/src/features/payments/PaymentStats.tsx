/**
 * PaymentStats — Phase 3.9 Payment Management.
 *
 * Summary cards showing total collected revenue, pending/unpaid receivables,
 * processed refunds, and overall transaction success rate.
 */

import { StatCard } from '@/components/admin/StatCard';
import { formatIDRCompact } from '@/utils/currency';
import type { PaymentStatsData } from '@/types/admin';

interface PaymentStatsProps {
  stats: PaymentStatsData;
  isLoading?: boolean;
}

export function PaymentStats({ stats, isLoading }: PaymentStatsProps) {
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
      {/* 1. Total Revenue Collected */}
      <StatCard
        label="Collected Revenue"
        value={formatIDRCompact(stats.totalCollected)}
        subLabel="Fully cleared payments"
        trend={{ direction: 'up', value: 'Cleared in full' }}
        iconBg="bg-emerald-50 text-emerald-700 border border-emerald-200"
        icon={
          <svg className="w-5 h-5 text-emerald-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
      />

      {/* 2. Outstanding Receivables */}
      <StatCard
        label="Pending Receivables"
        value={formatIDRCompact(stats.pendingAmount)}
        subLabel="Awaiting transfer or pay on arrival"
        trend={{ direction: 'neutral', value: 'Pending collection' }}
        iconBg="bg-amber-50 text-amber-700 border border-amber-200"
        icon={
          <svg className="w-5 h-5 text-amber-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
      />

      {/* 3. Total Refunded */}
      <StatCard
        label="Total Refunds"
        value={formatIDRCompact(stats.refundedAmount)}
        subLabel="Refunded for cancelled bookings"
        iconBg="bg-blue-50 text-blue-700 border border-blue-200"
        icon={
          <svg className="w-5 h-5 text-blue-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
          </svg>
        }
      />

      {/* 4. Payment Success Rate */}
      <StatCard
        label="Settlement Rate"
        value={`${stats.successRate}%`}
        subLabel="Transactions settled successfully"
        trend={{ direction: 'up', value: `${stats.successRate}% settled` }}
        iconBg="bg-purple-50 text-purple-700 border border-purple-200"
        icon={
          <svg className="w-5 h-5 text-purple-700" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
      />
    </div>
  );
}
