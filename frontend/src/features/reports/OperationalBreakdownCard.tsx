/**
 * OperationalBreakdownCard — Phase 3.11.
 *
 * Visualizes operational characteristics:
 * - Payment method distribution
 * - Booking lead times (how far in advance guests book)
 */

import { formatIDR } from '@/utils/currency';
import type {
  PaymentMethodDistribution,
  BookingLeadTimeDistribution,
} from '@/types/reports';

interface OperationalBreakdownCardProps {
  paymentMethods: PaymentMethodDistribution[];
  leadTimes: BookingLeadTimeDistribution[];
  isLoading?: boolean;
}

export function OperationalBreakdownCard({
  paymentMethods,
  leadTimes,
  isLoading,
}: OperationalBreakdownCardProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-6 h-64 animate-pulse" />
        <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-6 h-64 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* 1. Metode Pembayaran */}
      <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-brand-950">
              Distribusi Metode Pembayaran
            </h3>
            <p className="text-xs text-warm-500 mt-0.5">
              Proporsi penyelesaian transaksi tamu berdasarkan channel pembayaran
            </p>
          </div>
          <span className="p-2 rounded-xl bg-warm-100 text-warm-700">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
            </svg>
          </span>
        </div>

        <div className="space-y-4">
          {paymentMethods.map((pm) => (
            <div key={pm.method} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-brand-950">{pm.label}</span>
                <span className="font-bold text-warm-900">
                  {formatIDR(pm.totalAmount)}{' '}
                  <span className="text-warm-500 font-normal">({pm.percentage}%)</span>
                </span>
              </div>
              <div className="w-full bg-warm-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-brand-900 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${pm.percentage}%` }}
                />
              </div>
              <div className="text-[10px] text-warm-400 text-right">
                {pm.transactionCount} transaksi
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Jendela Pemesanan (Lead Time) */}
      <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-brand-950">
              Jendela Pemesanan (Lead Time)
            </h3>
            <p className="text-xs text-warm-500 mt-0.5">
              Rata-rata selisih hari antara reservasi dibuat dan waktu check-in
            </p>
          </div>
          <span className="p-2 rounded-xl bg-warm-100 text-warm-700">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </span>
        </div>

        <div className="space-y-4">
          {leadTimes.map((lt) => (
            <div key={lt.bucket} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-brand-950">{lt.bucket}</span>
                <span className="font-bold text-warm-900">
                  {lt.count} Reservasi{' '}
                  <span className="text-warm-500 font-normal">({lt.percentage}%)</span>
                </span>
              </div>
              <div className="w-full bg-warm-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-amber-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${lt.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
