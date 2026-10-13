/**
 * PaymentTable — Phase 3.9 Payment Management.
 *
 * Sortable table of payment records featuring transaction ID, booking reference,
 * guest details, payment method, amount in IDR, settlement status, and detail actions.
 */

import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { TableSkeleton } from '@/components/admin/AdminSkeleton';
import { AdminEmptyState } from '@/components/admin/AdminEmptyState';
import { PaymentStatusBadge } from '@/components/ui/Badge';
import { formatIDR } from '@/utils/currency';
import type { AdminPaymentRow } from '@/types/admin';
import type { PaymentMethod } from '@/types/payment';

interface PaymentTableProps {
  rows: AdminPaymentRow[];
  isLoading?: boolean;
  selectedId: string | null;
  onSelect: (row: AdminPaymentRow) => void;
}

type SortField = 'transactionId' | 'bookingNumber' | 'guestName' | 'amount' | 'status' | 'createdAt';
type SortDir = 'asc' | 'desc';

function PaymentMethodBadge({ method }: { method: PaymentMethod }) {
  const map: Record<PaymentMethod, { label: string; icon: string; className: string }> = {
    bank_transfer: {
      label: 'Bank Transfer (VA)',
      icon: '🏦',
      className: 'bg-blue-50 text-blue-700 border border-blue-200',
    },
    credit_card: {
      label: 'Credit Card',
      icon: '💳',
      className: 'bg-purple-50 text-purple-700 border border-purple-200',
    },
    debit_card: {
      label: 'Debit Card',
      icon: '💳',
      className: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
    },
    e_wallet: {
      label: 'QRIS / E-Wallet',
      icon: '📱',
      className: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    },
    cash: {
      label: 'Cash on Arrival',
      icon: '💵',
      className: 'bg-amber-50 text-amber-700 border border-amber-200',
    },
    other: {
      label: 'Other',
      icon: '🧾',
      className: 'bg-warm-100 text-warm-700 border divide-warm-200',
    },
  };

  const info = map[method] ?? { label: method, icon: '💳', className: 'bg-warm-100 text-warm-700' };

  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium',
        info.className,
      ].join(' ')}
    >
      <span>{info.icon}</span>
      <span>{info.label}</span>
    </span>
  );
}

export function PaymentTable({
  rows,
  isLoading,
  selectedId,
  onSelect,
}: PaymentTableProps) {
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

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
      if (sortField === 'transactionId') {
        cmp = a.transactionId.localeCompare(b.transactionId);
      } else if (sortField === 'bookingNumber') {
        cmp = a.bookingNumber.localeCompare(b.bookingNumber);
      } else if (sortField === 'guestName') {
        cmp = a.guestName.localeCompare(b.guestName);
      } else if (sortField === 'amount') {
        cmp = a.amount - b.amount;
      } else if (sortField === 'status') {
        cmp = a.status.localeCompare(b.status);
      } else if (sortField === 'createdAt') {
        cmp = a.createdAt.localeCompare(b.createdAt);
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
          title="No payment records found"
          description="Try adjusting your status or search filters to see matching transactions."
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
                onClick={() => handleSort('transactionId')}
              >
                Transaction {renderSortIcon('transactionId')}
              </th>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('bookingNumber')}
              >
                Reservation {renderSortIcon('bookingNumber')}
              </th>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('guestName')}
              >
                Guest {renderSortIcon('guestName')}
              </th>
              <th scope="col" className="px-6 py-4">
                Method
              </th>
              <th
                scope="col"
                className="px-6 py-4 cursor-pointer hover:text-brand-950 transition-colors"
                onClick={() => handleSort('amount')}
              >
                Amount {renderSortIcon('amount')}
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

              return (
                <tr
                  key={row.id}
                  onClick={() => onSelect(row)}
                  className={[
                    'hover:bg-warm-50/70 transition-colors cursor-pointer group',
                    isSelected ? 'bg-brand-50/60 hover:bg-brand-50' : '',
                  ].join(' ')}
                >
                  {/* Transaction ID & Date */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-mono text-xs font-bold text-brand-950">
                      {row.transactionId}
                    </div>
                    <div className="text-[11px] text-warm-400 mt-0.5">
                      {row.createdAt ? new Date(row.createdAt).toLocaleDateString('en-GB') : '-'}
                    </div>
                  </td>

                  {/* Reservation */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link
                      to={`/admin/bookings/${row.bookingId}`}
                      onClick={(e) => e.stopPropagation()}
                      className="font-mono text-xs font-semibold text-brand-600 hover:underline block"
                    >
                      {row.bookingNumber}
                    </Link>
                    <div className="text-[11px] text-warm-500 mt-0.5">
                      {row.accommodationName}
                    </div>
                  </td>

                  {/* Guest */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-semibold text-brand-950 text-sm">
                      {row.guestName}
                    </div>
                    <div className="text-xs text-warm-400 font-normal">
                      {row.guestEmail}
                    </div>
                  </td>

                  {/* Method */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <PaymentMethodBadge method={row.method} />
                  </td>

                  {/* Amount */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-semibold text-brand-950 text-sm font-mono">
                      {formatIDR(row.amount)}
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <PaymentStatusBadge status={row.status} />
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect(row);
                      }}
                      className="px-2.5 py-1 text-xs font-semibold text-brand-700 hover:text-brand-900 bg-brand-50 hover:bg-brand-100 rounded-lg transition-colors cursor-pointer"
                    >
                      Details
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="px-6 py-3.5 bg-warm-50/50 border-t divide-warm-200 text-xs text-warm-500 flex items-center justify-between">
        <span>Showing {sortedRows.length} payment records</span>
        <span className="text-warm-400">Click any row to view transaction details and update status</span>
      </div>
    </div>
  );
}
