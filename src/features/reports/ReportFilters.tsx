/**
 * ReportFilters — Phase 3.11.
 *
 * Controls for report period preset selection, date range inputs,
 * property filtering, and triggering CSV export.
 */

import { getPresetDateRange } from '@/services/adminReportService';
import type { ReportFilterState, ReportPeriodPreset } from '@/types/reports';

interface ReportFiltersProps {
  filters: ReportFilterState;
  onChange: (filters: ReportFilterState) => void;
  onExport: () => void;
  accommodations: Array<{ id: string; title: string }>;
  isExporting?: boolean;
}

const PRESET_OPTIONS: Array<{ value: ReportPeriodPreset; label: string }> = [
  { value: 'this_month', label: 'Bulan Ini' },
  { value: 'last_30_days', label: '30 Hari Terakhir' },
  { value: 'last_month', label: 'Bulan Lalu' },
  { value: 'this_quarter', label: 'Kuartal Ini' },
  { value: 'this_year', label: 'Tahun Ini' },
  { value: 'today', label: 'Hari Ini' },
  { value: 'custom', label: 'Kustom' },
];

export function ReportFilters({
  filters,
  onChange,
  onExport,
  accommodations,
  isExporting = false,
}: ReportFiltersProps) {
  const handlePresetSelect = (preset: ReportPeriodPreset) => {
    if (preset === 'custom') {
      onChange({ ...filters, preset: 'custom' });
    } else {
      const range = getPresetDateRange(preset);
      onChange({
        ...filters,
        preset,
        startDate: range.start,
        endDate: range.end,
      });
    }
  };

  return (
    <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-5 space-y-4">
      {/* Top Bar: Presets & Export Button */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Preset Pills */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-warm-100 rounded-xl">
          {PRESET_OPTIONS.map((opt) => {
            const isActive = filters.preset === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handlePresetSelect(opt.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${isActive
                    ? 'bg-white text-brand-950 font-semibold shadow-xs'
                    : 'text-warm-600 hover:text-brand-950 hover:bg-white/60'
                  }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Export Button */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExport}
            disabled={isExporting}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-brand-900 hover:bg-brand-950 rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            <svg
              className="w-4 h-4 text-warm-200"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
              />
            </svg>
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>

      {/* Second Row: Date range pickers & Accommodation selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-warm-100 items-end">
        {/* Start Date */}
        <div>
          <label className="block text-xs font-medium text-warm-700 mb-1">
            Tanggal Awal
          </label>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) =>
              onChange({
                ...filters,
                preset: 'custom',
                startDate: e.target.value,
              })
            }
            className="w-full px-3 py-2 text-xs border divide-warm-200 rounded-xl bg-warm-50 text-brand-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-900/20 focus:border-brand-900 transition-all"
          />
        </div>

        {/* End Date */}
        <div>
          <label className="block text-xs font-medium text-warm-700 mb-1">
            Tanggal Akhir
          </label>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) =>
              onChange({
                ...filters,
                preset: 'custom',
                endDate: e.target.value,
              })
            }
            className="w-full px-3 py-2 text-xs border divide-warm-200 rounded-xl bg-warm-50 text-brand-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-900/20 focus:border-brand-900 transition-all"
          />
        </div>

        {/* Property Filter */}
        <div className="sm:col-span-2 lg:col-span-2">
          <label className="block text-xs font-medium text-warm-700 mb-1">
            Filter Akomodasi
          </label>
          <select
            value={filters.accommodationId}
            onChange={(e) =>
              onChange({
                ...filters,
                accommodationId: e.target.value,
              })
            }
            className="w-full px-3 py-2 text-xs border divide-warm-200 rounded-xl bg-warm-50 text-brand-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-900/20 focus:border-brand-900 transition-all"
          >
            <option value="all">Semua Akomodasi (Seluruh Properti NYH)</option>
            {accommodations.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.title}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
