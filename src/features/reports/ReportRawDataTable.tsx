/**
 * ReportRawDataTable — Phase 3.11.
 *
 * Detailed transaction log for the active report period.
 * Includes inline searching, status badges, and quick export.
 */

import { useState, useMemo } from 'react';
import { formatIDR } from '@/utils/currency';
import type { RawReportRow } from '@/types/reports';

interface ReportRawDataTableProps {
  rows: RawReportRow[];
  onExport: () => void;
  isLoading?: boolean;
}

export function ReportRawDataTable({
  rows,
  onExport,
  isLoading,
}: ReportRawDataTableProps) {
  const [search, setSearch] = useState('');

  const filteredRows = useMemo(() => {
    if (!search.trim()) return rows;
    const q = search.toLowerCase();
    return rows.filter(
      (r) =>
        r.bookingNumber.toLowerCase().includes(q) ||
        r.guestName.toLowerCase().includes(q) ||
        r.accommodationName.toLowerCase().includes(q) ||
        r.unitName.toLowerCase().includes(q)
    );
  }, [rows, search]);

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-6 h-64 animate-pulse" />
    );
  }

  return (
    <div className="bg-white rounded-2xl border divide-warm-200 shadow-card overflow-hidden">
      {/* Header with Search & Quick Export */}
      <div className="p-5 border-b border-warm-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-brand-950">
            Log Data Reservasi & Transaksi
          </h3>
          <p className="text-xs text-warm-500 mt-0.5">
            Daftar reservasi tercatat dalam periode laporan aktif ({filteredRows.length} data)
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Search Input */}
          <div className="relative min-w-[220px]">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari reservasi / tamu..."
              className="w-full pl-9 pr-3 py-1.5 text-xs border divide-warm-200 rounded-xl bg-warm-50 text-brand-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-900/20 focus:border-brand-900 transition-all"
            />
            <svg
              className="w-4 h-4 text-warm-400 absolute left-2.5 top-1/2 -translate-y-1/2"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
          </div>

          {/* Quick Export */}
          <button
            type="button"
            onClick={onExport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-warm-700 bg-warm-100 hover:bg-warm-200 rounded-xl transition-colors cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            <span>Unduh CSV</span>
          </button>
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-warm-50 text-warm-600 font-semibold uppercase tracking-wider border-b border-warm-100">
              <th className="py-3 px-4">No. Reservasi</th>
              <th className="py-3 px-4">Tamu</th>
              <th className="py-3 px-4">Akomodasi & Unit</th>
              <th className="py-3 px-4 text-center">Durasi</th>
              <th className="py-3 px-4 text-right">Total Transaksi</th>
              <th className="py-3 px-4 text-center">Pembayaran</th>
              <th className="py-3 px-4 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-warm-100 text-brand-950">
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-warm-400">
                  Tidak ada data reservasi yang sesuai kriteria pencarian.
                </td>
              </tr>
            ) : (
              filteredRows.map((row) => {
                const payStatusBadge =
                  row.paymentStatus === 'paid'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : row.paymentStatus === 'pending'
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : row.paymentStatus === 'refunded'
                        ? 'bg-purple-50 text-purple-700 border-purple-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200';

                const bookStatusBadge =
                  row.status === 'confirmed'
                    ? 'bg-blue-50 text-blue-700'
                    : row.status === 'checked_in'
                      ? 'bg-emerald-50 text-emerald-700'
                      : row.status === 'cancelled'
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-warm-100 text-warm-700';

                return (
                  <tr key={row.id} className="hover:bg-warm-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-brand-900">
                      {row.bookingNumber}
                    </td>
                    <td className="py-3 px-4 font-semibold text-brand-950">
                      {row.guestName}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-brand-950">{row.accommodationName}</div>
                      <div className="text-[11px] text-warm-500">{row.unitName}</div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="font-medium text-warm-800">
                        {row.checkIn} — {row.checkOut}
                      </div>
                      <div className="text-[11px] text-warm-500">
                        {row.nights} malam
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-brand-950">
                      {formatIDR(row.grandTotal)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${payStatusBadge}`}>
                        {row.paymentStatus.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize ${bookStatusBadge}`}>
                        {row.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
