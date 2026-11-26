/**
 * GuestTable — Phase 3.8 Guest Management.
 *
 * Sortable table of registered guests featuring contact info, country,
 * reservation history, lifetime spend (LTV), stay status, and actions.
 */

import { useState, useMemo } from 'react';
import { TableSkeleton } from '@/components/admin/AdminSkeleton';
import { AdminEmptyState } from '@/components/admin/AdminEmptyState';
import { Badge } from '@/components/ui/Badge';
import { formatIDR } from '@/utils/currency';
import type { AdminGuestRow } from '@/types/admin';

interface GuestTableProps {
  rows: AdminGuestRow[];
  isLoading?: boolean;
  selectedId: string | null;
  onSelect: (row: AdminGuestRow) => void;
}

type SortField = 'fullName' | 'country' | 'totalBookings' | 'totalSpent' | 'currentStayStatus';
type SortDir = 'asc' | 'desc';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function GuestStayStatusBadge({ status }: { status: AdminGuestRow['currentStayStatus'] }) {
  if (status === 'in_house') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-medium">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
        In-House
      </span>
    );
  }
  if (status === 'upcoming') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 text-xs font-medium">
        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
        Upcoming
      </span>
    );
  }
  if (status === 'past') {
    return <Badge variant="neutral">Past Guest</Badge>;
  }
  return <Badge variant="neutral">No Stays</Badge>;
}

export function GuestTable({ rows, isLoading, selectedId, onSelect }: GuestTableProps) {
  const [sortField, setSortField] = useState<SortField>('fullName');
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
      if (sortField === 'fullName') {
        cmp = a.fullName.localeCompare(b.fullName);
      } else if (sortField === 'country') {
        cmp = a.country.localeCompare(b.country);
      } else if (sortField === 'totalBookings') {
        cmp = a.totalBookings - b.totalBookings;
      } else if (sortField === 'totalSpent') {
        cmp = a.totalSpent - b.totalSpent;
      } else if (sortField === 'currentStayStatus') {
        cmp = a.currentStayStatus.localeCompare(b.currentStayStatus);
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [rows, sortField, sortDir]);

  if (isLoading) {
    return <TableSkeleton rows={8} cols={6} />;
  }

  if (rows.length === 0) {
    return (
      <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-6">
        <AdminEmptyState
          title="No guests found"
          description="Try adjusting your search terms or filter criteria to see matching guests."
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
                onClick={() => handleSort('fullName')}
              >
                Guest Profile {renderSortIcon('fullName')}
              </th>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('country')}
              >
                Contact & Country {renderSortIcon('country')}
              </th>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('totalBookings')}
              >
                Reservations {renderSortIcon('totalBookings')}
              </th>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('totalSpent')}
              >
                Lifetime Spend (LTV) {renderSortIcon('totalSpent')}
              </th>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('currentStayStatus')}
              >
                Status {renderSortIcon('currentStayStatus')}
              </th>
              <th scope="col" className="px-6 py-4 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-warm-100">
            {sortedRows.map((row) => {
              const isSelected = selectedId === row.id;
              const initials = getInitials(row.fullName);

              return (
                <tr
                  key={row.id}
                  onClick={() => onSelect(row)}
                  className={[
                    'hover:bg-warm-50/70 transition-colors cursor-pointer group',
                    isSelected ? 'bg-brand-50/60 hover:bg-brand-50' : '',
                  ].join(' ')}
                >
                  {/* Avatar & Name */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-800 font-bold flex items-center justify-center text-xs shrink-0 border border-brand-200/80 shadow-xs">
                        {initials}
                      </div>
                      <div>
                        <div className="font-semibold text-brand-950 text-sm">
                          {row.fullName}
                        </div>
                        <div className="text-xs text-warm-500 font-normal">
                          {row.email}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Phone & Country */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-xs font-mono text-brand-950">
                      {row.phone}
                    </div>
                    <div className="text-xs text-warm-500 mt-0.5">
                      {row.country}
                    </div>
                  </td>

                  {/* Bookings */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-semibold text-brand-950 text-sm">
                      {row.totalBookings} {row.totalBookings === 1 ? 'Booking' : 'Bookings'}
                    </div>
                    <div className="text-xs text-warm-400">
                      {row.lastBookingDate ? `Latest: ${row.lastBookingDate}` : 'No bookings yet'}
                    </div>
                  </td>

                  {/* Lifetime Value */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-semibold text-brand-950 text-sm font-mono">
                      {formatIDR(row.totalSpent)}
                    </div>
                    <div className="text-[11px] text-warm-400">cumulative spend</div>
                  </td>

                  {/* Stay Status */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <GuestStayStatusBadge status={row.currentStayStatus} />
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect(row);
                      }}
                      className="px-3 py-1 text-xs font-semibold text-brand-700 hover:text-brand-900 bg-brand-50 hover:bg-brand-100 rounded-lg transition-colors cursor-pointer"
                    >
                      Profile & History
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="px-6 py-3.5 bg-warm-50/50 border-t divide-warm-200 text-xs text-warm-500 flex items-center justify-between">
        <span>Showing {sortedRows.length} registered guests</span>
        <span className="text-warm-400">Click any row to inspect reservation history and record guest notes</span>
      </div>
    </div>
  );
}
