/**
 * AccommodationTable — Phase 3.6 Accommodation Management.
 *
 * Sortable table of properties with image thumbnail, unit count, capacity,
 * starting price, status badge, and detail panel actions.
 */

import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { TableSkeleton } from '@/components/admin/AdminSkeleton';
import { AdminEmptyState } from '@/components/admin/AdminEmptyState';
import { Badge } from '@/components/ui/Badge';
import { formatIDR } from '@/utils/currency';
import type { AdminAccommodationRow } from '@/types/admin';
import type { AccommodationType, AccommodationStatus } from '@/types/accommodation';

interface AccommodationTableProps {
  rows: AdminAccommodationRow[];
  isLoading?: boolean;
  selectedId: string | null;
  onSelect: (row: AdminAccommodationRow) => void;
}

type SortField = 'name' | 'type' | 'unitCount' | 'startingPrice' | 'status';
type SortDir = 'asc' | 'desc';

// Helper for type badges
function AccommodationTypeBadge({ type }: { type: AccommodationType }) {
  const map: Record<AccommodationType, { label: string; className: string }> = {
    private_room: {
      label: 'Studio / Room',
      className: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    },
    villa: {
      label: 'Private Villa',
      className: 'bg-purple-50 text-purple-700 border border-purple-200',
    },
    dormitory: {
      label: 'Dormitory',
      className: 'bg-amber-50 text-amber-700 border border-amber-200',
    },
  };

  const info = map[type] ?? { label: type, className: 'bg-warm-100 text-warm-700' };

  return (
    <span
      className={[
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        info.className,
      ].join(' ')}
    >
      {info.label}
    </span>
  );
}

// Helper for status badges
function AccommodationStatusBadge({ status }: { status: AccommodationStatus }) {
  if (status === 'active') {
    return <Badge variant="success">Active</Badge>;
  }
  if (status === 'maintenance') {
    return <Badge variant="warning">Maintenance</Badge>;
  }
  return <Badge variant="neutral">Inactive</Badge>;
}

export function AccommodationTable({
  rows,
  isLoading,
  selectedId,
  onSelect,
}: AccommodationTableProps) {
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  }

  const sortedRows = useMemo(() => {
    return [...rows].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'name') {
        cmp = a.name.localeCompare(b.name);
      } else if (sortField === 'type') {
        cmp = a.type.localeCompare(b.type);
      } else if (sortField === 'unitCount') {
        cmp = a.unitCount - b.unitCount;
      } else if (sortField === 'startingPrice') {
        cmp = a.startingPrice - b.startingPrice;
      } else if (sortField === 'status') {
        cmp = a.status.localeCompare(b.status);
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [rows, sortField, sortDir]);

  if (isLoading) {
    return <TableSkeleton rows={6} cols={6} />;
  }

  if (rows.length === 0) {
    return (
      <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-6">
        <AdminEmptyState
          title="No accommodations found"
          description="Try adjusting your search criteria or filters to see matching properties."
        />
      </div>
    );
  }

  function renderSortIcon(field: SortField) {
    const active = sortField === field;
    return (
      <span className={`inline-block ml-1 transition-opacity ${active ? 'opacity-100' : 'opacity-30'}`}>
        {active && sortDir === 'desc' ? '▼' : '▲'}
      </span>
    );
  }

  return (
    <div className="bg-white rounded-2xl border divide-warm-200 shadow-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-warm-700">
          <thead className="bg-warm-50 text-warm-600 text-xs font-medium uppercase tracking-wider border-b divide-warm-200 select-none">
            <tr>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('name')}
              >
                Property {renderSortIcon('name')}
              </th>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('type')}
              >
                Category {renderSortIcon('type')}
              </th>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('unitCount')}
              >
                Units & Capacity {renderSortIcon('unitCount')}
              </th>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('startingPrice')}
              >
                Starting From {renderSortIcon('startingPrice')}
              </th>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('status')}
              >
                Status {renderSortIcon('status')}
              </th>
              <th scope="col" className="px-6 py-4 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-warm-100">
            {sortedRows.map((row) => {
              const isSelected = selectedId === row.id;
              const thumbnail = row.images?.[0] || '/images/category-private-room.jpg';

              return (
                <tr
                  key={row.id}
                  onClick={() => onSelect(row)}
                  className={[
                    'hover:bg-warm-50/70 transition-colors cursor-pointer group',
                    isSelected ? 'bg-brand-50/60 hover:bg-brand-50' : '',
                  ].join(' ')}
                >
                  {/* Property Name & Thumbnail */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-warm-100 shrink-0 border divide-warm-200/80 shadow-xs">
                        <img
                          src={thumbnail}
                          alt={row.name}
                          className="w-full h-full! object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div>
                        <div className="font-semibold text-brand-950 text-sm leading-snug">
                          {row.name}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-warm-500 mt-0.5">
                          <svg className="w-3.5 h-3.5 text-warm-400 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                          </svg>
                          <span>{row.location}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <AccommodationTypeBadge type={row.type} />
                  </td>

                  {/* Units & Capacity */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-semibold text-brand-950 text-sm">
                      {row.unitCount} {row.unitCount === 1 ? 'Unit' : 'Units'}
                    </div>
                    <div className="text-xs text-warm-500">
                      {row.totalCapacity > 0 ? `Max ${row.totalCapacity} guests` : 'No units yet'}
                    </div>
                  </td>

                  {/* Starting Price */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-semibold text-brand-950 text-sm">
                      {formatIDR(row.startingPrice)}
                    </div>
                    <div className="text-xs text-warm-400">/ night</div>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <AccommodationStatusBadge status={row.status} />
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                    <div
                      className="inline-flex items-center gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onSelect(row)}
                        className="px-2.5 py-1 text-xs font-semibold text-brand-700 hover:text-brand-900 bg-brand-50 hover:bg-brand-100 rounded-lg transition-colors cursor-pointer"
                      >
                        Details
                      </button>
                      <Link
                        to={`/admin/units?accommodationId=${row.id}`}
                        className="px-2.5 py-1 text-xs font-semibold text-warm-600 hover:text-warm-900 bg-warm-100 hover:bg-warm-200 rounded-lg transition-colors inline-block"
                        title="View and manage units for this property"
                      >
                        Units ({row.unitCount})
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="px-6 py-3.5 bg-warm-50/50 border-t divide-warm-200 text-xs text-warm-500 flex items-center justify-between">
        <span>Showing {sortedRows.length} accommodations</span>
        <span className="text-warm-400">Click any row to view property details and units</span>
      </div>
    </div>
  );
}
