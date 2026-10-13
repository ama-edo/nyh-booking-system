/**
 * PaymentsPage — Phase 3.9 Payment Management.
 *
 * Full payment management page featuring financial summary KPIs,
 * settlement status tabs, payment method filters, sortable transaction table,
 * slide-over detail panel with status transitions, and offline payment recording modal.
 *
 * Route: /admin/payments
 * Route: /admin/payments/:id — opens slide-over panel for specific transaction
 */

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AdminPageContainer } from '@/components/admin/AdminPageContainer';
import { AdminErrorState } from '@/components/admin/AdminErrorState';
import { Button } from '@/components/ui';
import { useAdminPayments } from '@/hooks/useAdminPayments';
import { PaymentStats } from '@/features/payments/PaymentStats';
import { PaymentFilters } from '@/features/payments/PaymentFilters';
import { PaymentTable } from '@/features/payments/PaymentTable';
import { PaymentDetailPanel } from '@/features/payments/PaymentDetailPanel';
import { RecordPaymentModal } from '@/features/payments/RecordPaymentModal';
import type { AdminPaymentRow, PaymentFilterState } from '@/types/admin';
import type { PaymentStatus } from '@/types/booking';

const EMPTY_FILTERS: PaymentFilterState = {
  search: '',
  status: '',
  method: '',
};

export function PaymentsPage() {
  const { id: urlPaymentId } = useParams<{ id?: string }>();
  const navigate = useNavigate();

  const {
    payments = [],
    stats,
    isLoading,
    isError,
    refetch,
    mutateStatus,
    recordPayment,
  } = useAdminPayments();

  const [filters, setFilters] = useState<PaymentFilterState>(EMPTY_FILTERS);
  const [selectedPayment, setSelectedPayment] = useState<AdminPaymentRow | null>(null);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);

  // Sync selected payment with URL param on mount or URL change
  useEffect(() => {
    if (urlPaymentId && payments.length > 0) {
      const found = payments.find((p) => p.id === urlPaymentId);
      if (found) setSelectedPayment(found);
    }
  }, [urlPaymentId, payments]);

  // Keep selectedPayment updated if data updates (e.g. status transition)
  useEffect(() => {
    if (selectedPayment) {
      const updated = payments.find((p) => p.id === selectedPayment.id);
      if (updated) setSelectedPayment(updated);
    }
  }, [payments]);

  // Handle row click
  function handleRowSelect(row: AdminPaymentRow) {
    if (selectedPayment?.id === row.id) {
      handleClose();
    } else {
      setSelectedPayment(row);
      navigate(`/admin/payments/${row.id}`, { replace: true });
    }
  }

  // Handle close slide-over
  const handleClose = useCallback(() => {
    setSelectedPayment(null);
    navigate('/admin/payments', { replace: true });
  }, [navigate]);

  // Handle status transition
  function handleStatusChange(paymentId: string, newStatus: PaymentStatus, bookingId?: string) {
    void mutateStatus(paymentId, newStatus, bookingId);
  }

  // Filtered rows
  const filteredRows = useMemo(() => {
    let rows = payments;

    if (filters.status) {
      rows = rows.filter((p) => p.status === filters.status);
    }

    if (filters.method) {
      rows = rows.filter((p) => p.method === filters.method);
    }

    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      rows = rows.filter(
        (p) =>
          p.transactionId.toLowerCase().includes(q) ||
          p.bookingNumber.toLowerCase().includes(q) ||
          p.guestName.toLowerCase().includes(q),
      );
    }

    return rows;
  }, [payments, filters]);

  // Status counts
  const statusCounts = useMemo(() => {
    const counts: Record<PaymentStatus | '', number> = {
      '': payments.length,
      paid: 0,
      pending: 0,
      unpaid: 0,
      partially_paid: 0,
      refunded: 0,
      failed: 0,
    };
    for (const p of payments) {
      if (p.status in counts) {
        counts[p.status]++;
      }
    }
    return counts;
  }, [payments]);

  if (isError) {
    return (
      <AdminPageContainer
        title="Payments"
        subtitle="View and track all payment records."
      >
        <AdminErrorState
          title="Failed to load payments"
          message="An error occurred while fetching payment records."
          onRetry={() => void refetch()}
        />
      </AdminPageContainer>
    );
  }

  return (
    <>
      <AdminPageContainer
        title="Payments"
        subtitle="Monitor settlement statuses, reconcile receivables, and process refunds."
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsRecordModalOpen(true)}
            className="flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Record Payment
          </Button>
        }
      >
        {/* 1. Summary Statistics */}
        <PaymentStats stats={stats} isLoading={isLoading} />

        {/* 2. Status Tabs & Filters */}
        <PaymentFilters
          filters={filters}
          onChange={setFilters}
          statusCounts={statusCounts}
        />

        {/* 3. Transaction Data Table */}
        <PaymentTable
          rows={filteredRows}
          isLoading={isLoading}
          selectedId={selectedPayment?.id ?? null}
          onSelect={handleRowSelect}
        />
      </AdminPageContainer>

      {/* 4. Slide-over Detail Panel */}
      <PaymentDetailPanel
        payment={selectedPayment}
        onClose={handleClose}
        onStatusChange={handleStatusChange}
      />

      {/* 5. Record Payment Modal */}
      <RecordPaymentModal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
        onSubmit={async (data) => {
          const created = await recordPayment(data);
          setSelectedPayment(created);
        }}
      />
    </>
  );
}
