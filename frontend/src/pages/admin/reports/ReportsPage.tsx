/**
 * ReportsPage — Phase 3.11 Reports & Operational Analytics.
 *
 * Full reporting suite for NYH Booking System:
 * - Date preset & custom range filtering
 * - Property selection
 * - Executive performance KPIs (Gross Revenue, ADR, RevPAR, Occupancy %, Room Nights)
 * - Visual revenue & addon trend chart
 * - Multi-property comparative matrix
 * - Payment channels & booking lead-time distributions
 * - Detailed transaction log with real-time browser CSV export
 */

import { useState } from 'react';
import { AdminPageContainer } from '@/components/admin/AdminPageContainer';
import { AdminErrorState } from '@/components/admin/AdminErrorState';
import {
  ReportFilters,
  ReportExecutiveKPIs,
  RevenueTrendChart,
  AccommodationPerformanceTable,
  OperationalBreakdownCard,
  ReportRawDataTable,
} from '@/components/admin/reports';
import { useAdminReports } from '@/hooks/useAdminReports';
import { useAdminAccommodations } from '@/hooks/useAdminAccommodations';
import { exportReportToCSV } from '@/services/adminReportService';
import type { ReportFilterState } from '@/types/reports';

export function ReportsPage() {
  const [filters, setFilters] = useState<ReportFilterState>({
    preset: 'this_month',
    startDate: '2026-09-01',
    endDate: '2026-09-30',
    accommodationId: 'all',
  });

  const [activeTab, setActiveTab] = useState<'overview' | 'accommodations' | 'operations' | 'raw_data'>('overview');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const { data, isLoading, isError, refetch } = useAdminReports(filters);
  const { accommodations } = useAdminAccommodations();

  const handleExportCSV = () => {
    if (!data?.rawBookings || data.rawBookings.length === 0) return;
    const filename = `nyh-laporan-${filters.preset}-${filters.startDate}-sd-${filters.endDate}.csv`;
    exportReportToCSV(data.rawBookings, filename);

    setExportNotice(`Laporan berhasil diekspor (${data.rawBookings.length} baris data)`);
    setTimeout(() => setExportNotice(null), 4000);
  };

  const accommodationsList = (accommodations ?? []).map((acc) => ({
    id: acc.id,
    title: acc.name,
  }));

  if (isError) {
    return (
      <AdminPageContainer
        title="Laporan & Analitik"
        subtitle="Pantau kinerja operasional, pendapatan, dan okupansi properti."
      >
        <AdminErrorState
          title="Gagal memuat laporan"
          message="Terjadi kendala saat menghitung metrik analitik. Silakan coba lagi."
          onRetry={() => void refetch()}
        />
      </AdminPageContainer>
    );
  }

  return (
    <AdminPageContainer
      title="Laporan & Analitik"
      subtitle="Pantau kinerja operasional, pendapatan, dan okupansi properti NYH."
    >
      {/* Toast Notice when Exporting */}
      {exportNotice && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 bg-brand-950 text-white text-xs rounded-xl shadow-xl border border-warm-700 animate-in fade-in slide-in-from-bottom-2">
          <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
          <span>{exportNotice}</span>
        </div>
      )}

      {/* 1. Date Range & Property Filters */}
      <ReportFilters
        filters={filters}
        onChange={setFilters}
        onExport={handleExportCSV}
        accommodations={accommodationsList}
      />

      {/* 2. Executive Performance KPIs */}
      <ReportExecutiveKPIs summary={data?.summary} isLoading={isLoading} />

      {/* Navigation Tabs for In-depth Views */}
      <div className="flex items-center gap-2 border-b divide-warm-200 pt-2">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`pb-3 text-xs font-semibold px-2 transition-colors border-b-2 -mb-px cursor-pointer ${activeTab === 'overview'
              ? 'border-brand-900 text-brand-950'
              : 'border-transparent text-warm-500 hover:text-brand-900'
            }`}
        >
          Ringkasan & Tren Pendapatan
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('accommodations')}
          className={`pb-3 text-xs font-semibold px-2 transition-colors border-b-2 -mb-px cursor-pointer ${activeTab === 'accommodations'
              ? 'border-brand-900 text-brand-950'
              : 'border-transparent text-warm-500 hover:text-brand-900'
            }`}
        >
          Kinerja Per Properti
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('operations')}
          className={`pb-3 text-xs font-semibold px-2 transition-colors border-b-2 -mb-px cursor-pointer ${activeTab === 'operations'
              ? 'border-brand-900 text-brand-950'
              : 'border-transparent text-warm-500 hover:text-brand-900'
            }`}
        >
          Distribusi & Saluran Pembayaran
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('raw_data')}
          className={`pb-3 text-xs font-semibold px-2 transition-colors border-b-2 -mb-px cursor-pointer ${activeTab === 'raw_data'
              ? 'border-brand-900 text-brand-950'
              : 'border-transparent text-warm-500 hover:text-brand-900'
            }`}
        >
          Data Mentah Transaksi
        </button>
      </div>

      {/* 3. Tab Contents */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <RevenueTrendChart data={data?.revenueTrend ?? []} isLoading={isLoading} />
          <AccommodationPerformanceTable
            rows={data?.accommodationPerformance ?? []}
            isLoading={isLoading}
          />
          <OperationalBreakdownCard
            paymentMethods={data?.paymentMethods ?? []}
            leadTimes={data?.leadTimes ?? []}
            isLoading={isLoading}
          />
        </div>
      )}

      {activeTab === 'accommodations' && (
        <AccommodationPerformanceTable
          rows={data?.accommodationPerformance ?? []}
          isLoading={isLoading}
        />
      )}

      {activeTab === 'operations' && (
        <OperationalBreakdownCard
          paymentMethods={data?.paymentMethods ?? []}
          leadTimes={data?.leadTimes ?? []}
          isLoading={isLoading}
        />
      )}

      {activeTab === 'raw_data' && (
        <ReportRawDataTable
          rows={data?.rawBookings ?? []}
          onExport={handleExportCSV}
          isLoading={isLoading}
        />
      )}
    </AdminPageContainer>
  );
}
