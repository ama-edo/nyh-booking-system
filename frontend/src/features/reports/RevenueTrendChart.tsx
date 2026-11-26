/**
 * RevenueTrendChart — Phase 3.11.
 *
 * Visual interactive trend chart for revenue and booking volume over time.
 * Built with native SVG/CSS and Tailwind v4 for maximum responsiveness,
 * luxury aesthetic, and zero heavy third-party bundle bloat.
 */

import { useState } from 'react';
import { formatIDR, formatIDRCompact } from '@/utils/currency';
import type { RevenueTrendPoint } from '@/types/reports';

interface RevenueTrendChartProps {
  data: RevenueTrendPoint[];
  isLoading?: boolean;
}

export function RevenueTrendChart({ data, isLoading }: RevenueTrendChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (isLoading || !data || data.length === 0) {
    return (
      <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-6 h-80 animate-pulse" />
    );
  }

  const maxRevenue = Math.max(...data.map((d) => d.netRevenue), 1);
  const totalNet = data.reduce((acc, d) => acc + d.netRevenue, 0);
  const totalRoom = data.reduce((acc, d) => acc + d.roomRevenue, 0);
  const totalFees = data.reduce((acc, d) => acc + d.extraFees, 0);
  const totalBookings = data.reduce((acc, d) => acc + d.bookingCount, 0);

  const activePoint = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-6">
      {/* Header & Legend */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-base font-bold text-brand-950">
            Tren Pendapatan & Pertumbuhan
          </h3>
          <p className="text-xs text-warm-500 mt-0.5">
            Komposisi penerimaan kamar vs layanan tambahan per periode
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-brand-900" />
            <span className="text-warm-700">Pendapatan Kamar</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-amber-500" />
            <span className="text-warm-700">Layanan & Addon</span>
          </div>
        </div>
      </div>

      {/* Main Chart Canvas */}
      <div className="relative pt-6 pb-2">
        {/* Active Tooltip Callout */}
        {activePoint && (
          <div className="absolute top-0 right-4 z-10 px-3 py-1.5 bg-brand-950 text-white rounded-xl text-xs shadow-lg flex items-center gap-3">
            <span className="font-semibold text-amber-300">{activePoint.dateLabel}</span>
            <span>Total: {formatIDR(activePoint.netRevenue)}</span>
            <span className="text-warm-300">({activePoint.bookingCount} Booking)</span>
          </div>
        )}

        {/* Chart Bars */}
        <div className="h-48 flex items-end justify-between gap-2 sm:gap-4 px-2">
          {data.map((point, idx) => {
            const heightPct = Math.round((point.netRevenue / maxRevenue) * 100);
            const roomPct = Math.round((point.roomRevenue / point.netRevenue) * 100);
            const feesPct = 100 - roomPct;
            const isHovered = hoveredIdx === idx;

            return (
              <div
                key={point.dateLabel}
                className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {/* Bar Stack */}
                <div
                  className={`w-full max-w-[48px] rounded-t-lg overflow-hidden flex flex-col justify-end transition-all duration-200 ${isHovered ? 'ring-2 ring-brand-700 ring-offset-2 scale-105' : 'opacity-90 hover:opacity-100'
                    }`}
                  style={{ height: `${Math.max(12, heightPct)}%` }}
                >
                  {/* Extra Fees Bar (top segment) */}
                  <div
                    className="bg-amber-500 w-full transition-all"
                    style={{ height: `${feesPct}%` }}
                    title={`Layanan: ${formatIDR(point.extraFees)}`}
                  />
                  {/* Room Revenue Bar (bottom segment) */}
                  <div
                    className="bg-brand-900 w-full transition-all"
                    style={{ height: `${roomPct}%` }}
                    title={`Kamar: ${formatIDR(point.roomRevenue)}`}
                  />
                </div>

                {/* X-axis Label */}
                <span
                  className={`text-[11px] mt-2 transition-colors text-center whitespace-nowrap ${isHovered ? 'font-bold text-brand-950' : 'text-warm-500'
                    }`}
                >
                  {point.dateLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary Footer Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-warm-100">
        <div>
          <span className="text-[11px] font-medium text-warm-500 uppercase tracking-wider block">
            Net Revenue Terkumpul
          </span>
          <span className="text-base font-bold text-brand-950">
            {formatIDRCompact(totalNet)}
          </span>
        </div>
        <div>
          <span className="text-[11px] font-medium text-warm-500 uppercase tracking-wider block">
            Porsi Tarif Kamar
          </span>
          <span className="text-base font-bold text-brand-900">
            {formatIDRCompact(totalRoom)}
          </span>
        </div>
        <div>
          <span className="text-[11px] font-medium text-warm-500 uppercase tracking-wider block">
            Porsi Tambahan / Tax
          </span>
          <span className="text-base font-bold text-amber-600">
            {formatIDRCompact(totalFees)}
          </span>
        </div>
        <div>
          <span className="text-[11px] font-medium text-warm-500 uppercase tracking-wider block">
            Total Transaksi
          </span>
          <span className="text-base font-bold text-warm-700">
            {totalBookings} Reservasi
          </span>
        </div>
      </div>
    </div>
  );
}
