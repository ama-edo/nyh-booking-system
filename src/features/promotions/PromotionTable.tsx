/**
 * PromotionTable — Phase 3.10 Pricing & Promotion.
 *
 * Sortable table of promotional discount codes featuring coupon code badges,
 * discount value, validity periods, redemption progress bar, and actions.
 */

import { useState, useMemo } from 'react';
import { TableSkeleton } from '@/components/admin/AdminSkeleton';
import { AdminEmptyState } from '@/components/admin/AdminEmptyState';
import { Badge } from '@/components/ui/Badge';
import { formatIDR } from '@/utils/currency';
import type { AdminPromotionRow } from '@/types/admin';
import type { PromotionStatus } from '@/types/pricing';

interface PromotionTableProps {
  rows: AdminPromotionRow[];
  isLoading?: boolean;
  selectedId: string | null;
  onSelect: (row: AdminPromotionRow) => void;
  onToggleStatus: (promoId: string, newStatus: PromotionStatus) => void;
}

type SortField = 'code' | 'discountValue' | 'minSpend' | 'usageCount' | 'status' | 'endDate';
type SortDir = 'asc' | 'desc';

function PromotionStatusBadge({ status }: { status: PromotionStatus }) {
  if (status === 'active') {
    return <Badge variant="success">Active</Badge>;
  }
  if (status === 'expired') {
    return <Badge variant="neutral">Expired</Badge>;
  }
  if (status === 'scheduled') {
    return <Badge variant="info">Scheduled</Badge>;
  }
  return <Badge variant="danger">Disabled</Badge>;
}

export function PromotionTable({
  rows,
  isLoading,
  selectedId,
  onSelect,
  onToggleStatus,
}: PromotionTableProps) {
  const [sortField, setSortField] = useState<SortField>('code');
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
      if (sortField === 'code') {
        cmp = a.code.localeCompare(b.code);
      } else if (sortField === 'discountValue') {
        cmp = a.discountValue - b.discountValue;
      } else if (sortField === 'minSpend') {
        cmp = a.minSpend - b.minSpend;
      } else if (sortField === 'usageCount') {
        cmp = a.usageCount - b.usageCount;
      } else if (sortField === 'status') {
        cmp = a.status.localeCompare(b.status);
      } else if (sortField === 'endDate') {
        cmp = a.endDate.localeCompare(b.endDate);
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
          title="No promotions found"
          description="Try adjusting your status or search filters to see matching coupons."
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
                onClick={() => handleSort('code')}
              >
                Promo Code {renderSortIcon('code')}
              </th>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('discountValue')}
              >
                Discount Value {renderSortIcon('discountValue')}
              </th>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('minSpend')}
              >
                Min Spend {renderSortIcon('minSpend')}
              </th>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('usageCount')}
              >
                Redemptions {renderSortIcon('usageCount')}
              </th>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('endDate')}
              >
                Validity Period {renderSortIcon('endDate')}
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
              const percentUsed = row.usageLimit > 0
                ? Math.min(100, Math.round((row.usageCount / row.usageLimit) * 100))
                : 0;

              return (
                <tr
                  key={row.id}
                  onClick={() => onSelect(row)}
                  className={[
                    'hover:bg-warm-50/70 transition-colors cursor-pointer group',
                    isSelected ? 'bg-brand-50/60 hover:bg-brand-50' : '',
                  ].join(' ')}
                >
                  {/* Promo Code & Description */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-extrabold text-brand-900 bg-brand-50 border border-brand-200 px-2.5 py-1 rounded-lg tracking-wider">
                        {row.code}
                      </span>
                    </div>
                    <div className="text-xs text-warm-500 mt-1 max-w-xs truncate">
                      {row.description}
                    </div>
                  </td>

                  {/* Discount Value */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-bold text-brand-950 text-sm">
                      {row.discountType === 'percentage'
                        ? `${row.discountValue}% OFF`
                        : `${formatIDR(row.discountValue)} OFF`}
                    </div>
                    {row.maxDiscount && (
                      <div className="text-[11px] text-warm-400">
                        Up to {formatIDR(row.maxDiscount)}
                      </div>
                    )}
                  </td>

                  {/* Min Spend */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-mono text-xs text-brand-950">
                      {formatIDR(row.minSpend)}
                    </div>
                  </td>

                  {/* Redemptions Progress */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-xs font-semibold text-brand-950 flex items-center justify-between gap-2 mb-1">
                      <span>{row.usageCount} / {row.usageLimit}</span>
                      <span className="text-[11px] text-warm-400 font-normal">{percentUsed}%</span>
                    </div>
                    <div className="w-28 bg-warm-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-brand-600 h-full rounded-full transition-all duration-300"
                        style={{ width: `${percentUsed}%` }}
                      />
                    </div>
                  </td>

                  {/* Validity */}
                  <td className="px-6 py-4 whitespace-nowrap text-xs text-warm-600">
                    <div>{row.startDate}</div>
                    <div className="text-[11px] text-warm-400">until {row.endDate}</div>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <PromotionStatusBadge status={row.status} />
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
                      <button
                        type="button"
                        onClick={() =>
                          onToggleStatus(
                            row.id,
                            row.status === 'active' ? 'disabled' : 'active',
                          )
                        }
                        className={[
                          'px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer',
                          row.status === 'active'
                            ? 'text-danger-700 bg-danger-50 hover:bg-danger-100'
                            : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100',
                        ].join(' ')}
                      >
                        {row.status === 'active' ? 'Disable' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="px-6 py-3.5 bg-warm-50/50 border-t divide-warm-200 text-xs text-warm-500 flex items-center justify-between">
        <span>Showing {sortedRows.length} promotional campaigns</span>
        <span className="text-warm-400">Click any row to view redemption history and coupon settings</span>
      </div>
    </div>
  );
}
