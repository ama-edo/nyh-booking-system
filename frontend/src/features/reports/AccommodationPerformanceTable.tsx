/**
 * AccommodationPerformanceTable — Phase 3.11.
 *
 * Compares property-level operational and financial KPIs:
 * Units, Nights Sold, Occupancy %, Gross Revenue, ADR, and RevPAR.
 */

import { formatIDR } from '@/utils/currency';
import type { AccommodationPerformanceRow } from '@/types/reports';

interface AccommodationPerformanceTableProps {
  rows: AccommodationPerformanceRow[];
  isLoading?: boolean;
}

export function AccommodationPerformanceTable({
  rows,
  isLoading,
}: AccommodationPerformanceTableProps) {
  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-6 h-64 animate-pulse" />
    );
  }

  return (
    <div className="bg-white rounded-2xl border divide-warm-200 shadow-card overflow-hidden">
      <div className="p-5 border-b border-warm-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-brand-950">
            Performa Per Properti & Akomodasi
          </h3>
          <p className="text-xs text-warm-500 mt-0.5">
            Komparasi tingkat okupansi, ADR, dan RevPAR antar unit properti
          </p>
        </div>
        <span className="text-xs font-medium text-warm-600 bg-warm-100 px-2.5 py-1 rounded-lg self-start sm:self-auto">
          {rows.length} Properti Terdaftar
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-warm-50 text-warm-600 font-semibold uppercase tracking-wider border-b border-warm-100">
              <th className="py-3.5 px-4">Akomodasi</th>
              <th className="py-3.5 px-4 text-center">Unit</th>
              <th className="py-3.5 px-4 text-center">Malam Terjual</th>
              <th className="py-3.5 px-4">Tingkat Okupansi</th>
              <th className="py-3.5 px-4 text-right">Pendapatan</th>
              <th className="py-3.5 px-4 text-right">ADR</th>
              <th className="py-3.5 px-4 text-right">RevPAR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-warm-100 text-brand-950">
            {rows.map((row) => {
              // Occupancy color badge
              const occBadgeClass =
                row.occupancyRate >= 75
                  ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                  : row.occupancyRate >= 50
                    ? 'text-amber-700 bg-amber-50 border-amber-200'
                    : 'text-rose-700 bg-rose-50 border-rose-200';

              return (
                <tr key={row.id} className="hover:bg-warm-50/70 transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-brand-950">
                    {row.accommodationName}
                  </td>
                  <td className="py-3.5 px-4 text-center text-warm-600">
                    {row.totalUnits} unit
                  </td>
                  <td className="py-3.5 px-4 text-center font-medium text-warm-700">
                    {row.nightsSold}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5 min-w-[120px]">
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold border ${occBadgeClass}`}
                      >
                        {row.occupancyRate}%
                      </span>
                      <div className="flex-1 bg-warm-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-brand-800 h-1.5 rounded-full"
                          style={{ width: `${Math.min(100, row.occupancyRate)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-brand-950">
                    {formatIDR(row.revenue)}
                  </td>
                  <td className="py-3.5 px-4 text-right text-warm-700">
                    {formatIDR(row.adr)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-medium text-brand-900">
                    {formatIDR(row.revPar)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
