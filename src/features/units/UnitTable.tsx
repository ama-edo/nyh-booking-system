/**
 * UnitTable — Phase 3.7 Unit Management.
 *
 * Sortable table of bookable units displaying parent property, capacity,
 * nightly rate, real-time occupancy status, operational status, and detail actions.
 */

import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { TableSkeleton } from '@/components/admin/AdminSkeleton';
import { AdminEmptyState } from '@/components/admin/AdminEmptyState';
import { Badge } from '@/components/ui/Badge';
import { formatIDR } from '@/utils/currency';
import type { AdminUnitRow } from '@/types/admin';
import type { AccommodationType, AccommodationStatus } from '@/types/accommodation';

interface UnitTableProps {
  rows: AdminUnitRow[];
  isLoading?: boolean;
  selectedId: string | null;
  onSelect: (row: AdminUnitRow) => void;
}

type SortField = 'name' | 'accommodationName' | 'capacity' | 'pricePerNight' | 'isOccupied' | 'status';
type SortDir = 'asc' | 'desc';

function UnitTypeBadge({ type }: { type: AccommodationType }) {
  const map: Record<AccommodationType, { label: string; className: string }> = {
    private_room: {
      label: 'Studio',
      className: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    },
    villa: {
      label: 'Villa',
      className: 'bg-purple-50 text-purple-700 border border-purple-200',
    },
    dormitory: {
      label: 'Dorm',
      className: 'bg-amber-50 text-amber-700 border border-amber-200',
    },
  };

  const info = map[type] ?? { label: type, className: 'bg-warm-100 text-warm-700' };

  return (
    <span
      className={[
        'inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold',
        info.className,
      ].join(' ')}
    >
      {info.label}
    </span>
  );
}

function UnitStatusBadge({ status }: { status: AccommodationStatus }) {
  if (status === 'active') {
    return <Badge variant="success">Active</Badge>;
  }
  if (status === 'maintenance') {
    return <Badge variant="warning">Maintenance</Badge>;
  }
  return <Badge variant="neutral">Inactive</Badge>;
}

export function UnitTable({ rows, isLoading, selectedId, onSelect }: UnitTableProps) {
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
      } else if (sortField === 'accommodationName') {
        cmp = a.accommodationName.localeCompare(b.accommodationName);
      } else if (sortField === 'capacity') {
        cmp = a.capacity - b.capacity;
      } else if (sortField === 'pricePerNight') {
        cmp = a.pricePerNight - b.pricePerNight;
      } else if (sortField === 'isOccupied') {
        cmp = (a.isOccupied ? 1 : 0) - (b.isOccupied ? 1 : 0);
      } else if (sortField === 'status') {
        cmp = a.status.localeCompare(b.status);
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [rows, sortField, sortDir]);

  if (isLoading) {
    return <TableSkeleton rows={8} cols={7} />;
  }

  if (rows.length === 0) {
    return (
      <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-6">
        <AdminEmptyState
          title="No units found"
          description="Try selecting a different property or adjusting your filter criteria."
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
                Unit Name {renderSortIcon('name')}
              </th>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('accommodationName')}
              >
                Property {renderSortIcon('accommodationName')}
              </th>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('capacity')}
              >
                Capacity {renderSortIcon('capacity')}
              </th>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('pricePerNight')}
              >
                Nightly Rate {renderSortIcon('pricePerNight')}
              </th>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('isOccupied')}
              >
                Live Occupancy {renderSortIcon('isOccupied')}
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
                  {/* Unit Name & Thumbnail */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-xl overflow-hidden bg-warm-100 shrink-0 border divide-warm-200/80 shadow-xs">
                        <img
                          src={thumbnail}
                          alt={row.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-brand-950 text-sm">
                            {row.name}
                          </span>
                          <UnitTypeBadge type={row.type} />
                        </div>
                        <div className="font-mono text-xs text-warm-400 mt-0.5">
                          {row.id}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Parent Property */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-brand-900 text-xs hover:underline">
                      <Link
                        to={`/admin/accommodations/${row.accommodationId}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-brand-700 hover:text-brand-950"
                      >
                        {row.accommodationName}
                      </Link>
                    </div>
                    <div className="text-[11px] text-warm-400 mt-0.5">
                      {row.accommodationLocation}
                    </div>
                  </td>

                  {/* Capacity */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-1.5 text-xs text-warm-700 font-medium">
                      <svg className="w-4 h-4 text-warm-400 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                      </svg>
                      <span>{row.capacity} Guests max</span>
                    </div>
                  </td>

                  {/* Nightly Rate */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-semibold text-brand-950 text-sm font-mono">
                      {formatIDR(row.pricePerNight)}
                    </div>
                    <div className="text-[11px] text-warm-400">per night</div>
                  </td>

                  {/* Live Occupancy */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    {row.isOccupied ? (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                        <span>Occupied ({row.currentBooking?.guestName.split(' ')[0] || 'Guest'})</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>Vacant (Available)</span>
                      </div>
                    )}
                  </td>

                  {/* Operational Status */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <UnitStatusBadge status={row.status} />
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
                        to="/admin/calendar"
                        className="p-1 text-warm-400 hover:text-brand-900 hover:bg-warm-100 rounded-lg transition-colors inline-block"
                        title="View on Booking Calendar"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 9v7.5" />
                        </svg>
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
        <span>Showing {sortedRows.length} bookable units</span>
        <span className="text-warm-400">Click any row to manage pricing, status, and view active bookings</span>
      </div>
    </div>
  );
}
