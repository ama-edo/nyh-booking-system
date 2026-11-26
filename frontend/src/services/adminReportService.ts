/**
 * Admin Report Service — Phase 3.11.
 *
 * Computes executive operational and financial reports from reservation data.
 * Connected to Laravel backend:
 *   GET /api/admin/reports?start_date=...&end_date=...&accommodation_id=...
 */

import { apiGet } from '@/lib/apiClient';
import type {
  AdminReportsData,
  ReportFilterState,
  ReportPeriodPreset,
  RawReportRow,
} from '@/types/reports';

/**
 * Returns date range strings (YYYY-MM-DD) for a given preset relative to current calendar date.
 */
export function getPresetDateRange(preset: ReportPeriodPreset): { start: string; end: string } {
  const now = new Date();
  const formatYMD = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  switch (preset) {
    case 'today': {
      const s = formatYMD(now);
      return { start: s, end: s };
    }
    case 'last_7_days': {
      const past = new Date(now);
      past.setDate(past.getDate() - 7);
      return { start: formatYMD(past), end: formatYMD(now) };
    }
    case 'last_30_days': {
      const past = new Date(now);
      past.setDate(past.getDate() - 30);
      return { start: formatYMD(past), end: formatYMD(now) };
    }
    case 'this_month': {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return { start: formatYMD(start), end: formatYMD(end) };
    }
    case 'last_month': {
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const end = new Date(now.getFullYear(), now.getMonth(), 0);
      return { start: formatYMD(start), end: formatYMD(end) };
    }
    case 'this_quarter': {
      const currentQuarter = Math.floor(now.getMonth() / 3);
      const start = new Date(now.getFullYear(), currentQuarter * 3, 1);
      const end = new Date(now.getFullYear(), (currentQuarter + 1) * 3, 0);
      return { start: formatYMD(start), end: formatYMD(end) };
    }
    case 'this_year': {
      const start = new Date(now.getFullYear(), 0, 1);
      const end = new Date(now.getFullYear(), 11, 31);
      return { start: formatYMD(start), end: formatYMD(end) };
    }
    case 'custom':
    default: {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return { start: formatYMD(start), end: formatYMD(end) };
    }
  }
}

/**
 * Fetches comprehensive operational reports from backend.
 */
export async function fetchAdminReports(filters: ReportFilterState): Promise<AdminReportsData> {
  return apiGet<AdminReportsData>('/admin/reports', {
    params: {
      start_date: filters.startDate,
      end_date: filters.endDate,
      accommodation_id: filters.accommodationId,
    },
  });
}

/**
 * Triggers client-side browser download of raw report rows formatted as CSV.
 */
export function exportReportToCSV(rows: RawReportRow[], filename = 'nyh-operational-report.csv'): void {
  const headers = [
    'No. Reservasi',
    'Nama Tamu',
    'Akomodasi',
    'Tipe Unit',
    'Check In',
    'Check Out',
    'Malam',
    'Total (IDR)',
    'Status Pembayaran',
    'Status Reservasi',
    'Tanggal Dibuat',
  ];

  const escapeCSV = (str: string | number) => {
    const val = String(str ?? '').replace(/"/g, '""');
    return `"${val}"`;
  };

  const csvRows: string[] = [];
  csvRows.push(headers.map(escapeCSV).join(','));

  rows.forEach((r) => {
    csvRows.push(
      [
        r.bookingNumber,
        r.guestName,
        r.accommodationName,
        r.unitName,
        r.checkIn,
        r.checkOut,
        r.nights,
        r.grandTotal,
        r.paymentStatus,
        r.status,
        r.createdAt.slice(0, 10),
      ]
        .map(escapeCSV)
        .join(',')
    );
  });

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + encodeURIComponent(csvRows.join('\n'));
  const link = document.createElement('a');
  link.setAttribute('href', csvContent);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
