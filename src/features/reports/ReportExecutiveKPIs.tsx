/**
 * ReportExecutiveKPIs — Phase 3.11.
 *
 * Displays 5 executive performance KPI cards for revenue, occupancy,
 * ADR, RevPAR, and room nights sold.
 */

import { formatIDR, formatIDRCompact } from '@/utils/currency';
import type { ReportExecutiveSummary } from '@/types/reports';

interface ReportExecutiveKPIsProps {
  summary?: ReportExecutiveSummary;
  isLoading?: boolean;
}

export function ReportExecutiveKPIs({ summary, isLoading }: ReportExecutiveKPIsProps) {
  if (isLoading || !summary) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border divide-warm-200 shadow-card p-5 h-28 animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
      {/* 1. Pendapatan Kotor (Gross Revenue) */}
      <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-5 hover:shadow-card-hover transition-shadow">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-warm-500 uppercase tracking-wider">
            Pendapatan Kotor
          </span>
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700">
            <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
            </svg>
            +{summary.revenueChangePct}%
          </span>
        </div>
        <div className="text-xl font-bold text-brand-950">
          {formatIDRCompact(summary.grossRevenue)}
        </div>
        <div className="text-[11px] text-warm-500 mt-1">
          {formatIDR(summary.grossRevenue)}
        </div>
      </div>

      {/* 2. Tingkat Okupansi (Occupancy Rate) */}
      <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-5 hover:shadow-card-hover transition-shadow">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-warm-500 uppercase tracking-wider">
            Tingkat Okupansi
          </span>
          <span className="text-xs font-semibold text-brand-800">
            {summary.occupancyRate}%
          </span>
        </div>
        <div className="text-xl font-bold text-brand-950">
          {summary.occupancyRate}%
        </div>
        <div className="mt-2 w-full bg-warm-100 rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-brand-800 h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, summary.occupancyRate)}%` }}
          />
        </div>
        <div className="text-[11px] text-warm-500 mt-1.5">
          Rata-rata 14 unit beroperasi
        </div>
      </div>

      {/* 3. Average Daily Rate (ADR) */}
      <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-5 hover:shadow-card-hover transition-shadow">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-warm-500 uppercase tracking-wider">
            ADR (Rata-rata Harian)
          </span>
          <span className="w-2 h-2 rounded-full bg-blue-500" />
        </div>
        <div className="text-xl font-bold text-brand-950">
          {formatIDR(summary.averageDailyRate)}
        </div>
        <div className="text-[11px] text-warm-500 mt-1">
          Pendapatan / malam terjual
        </div>
      </div>

      {/* 4. RevPAR */}
      <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-5 hover:shadow-card-hover transition-shadow">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-warm-500 uppercase tracking-wider">
            RevPAR (Per Kamar)
          </span>
          <span className="w-2 h-2 rounded-full bg-amber-500" />
        </div>
        <div className="text-xl font-bold text-brand-950">
          {formatIDR(summary.revPar)}
        </div>
        <div className="text-[11px] text-warm-500 mt-1">
          Pendapatan / kapasitas unit
        </div>
      </div>

      {/* 5. Total Malam & Reservasi */}
      <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-5 hover:shadow-card-hover transition-shadow">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-warm-500 uppercase tracking-wider">
            Malam Terjual
          </span>
          <span className="text-xs font-semibold text-warm-600">
            {summary.totalBookings} Booking
          </span>
        </div>
        <div className="text-xl font-bold text-brand-950">
          {summary.totalNightsSold} <span className="text-xs font-normal text-warm-500">malam</span>
        </div>
        <div className="text-[11px] text-warm-500 mt-1">
          Batal: {summary.cancellationCount} ({summary.cancellationRate}%)
        </div>
      </div>
    </div>
  );
}
