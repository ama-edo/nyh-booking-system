/**
 * PromotionDetailPanel — Phase 3.10 Pricing & Promotion.
 *
 * Slide-over panel displaying coupon specifics, minimum spend rules,
 * validity timeframe, redemption metrics, and status control.
 */

import { useEffect, useRef } from 'react';
import { Badge } from '@/components/ui/Badge';
import { formatIDR } from '@/utils/currency';
import type { AdminPromotionRow } from '@/types/admin';
import type { PromotionStatus } from '@/types/pricing';

interface PromotionDetailPanelProps {
  promo: AdminPromotionRow | null;
  onClose: () => void;
  onToggleStatus: (promoId: string, newStatus: PromotionStatus) => void;
}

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

export function PromotionDetailPanel({
  promo,
  onClose,
  onToggleStatus,
}: PromotionDetailPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on Escape
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Focus trap on open
  useEffect(() => {
    if (promo) {
      panelRef.current?.querySelector<HTMLButtonElement>('[data-close-btn]')?.focus();
    }
  }, [promo?.id]);

  const isOpen = promo !== null;

  const percentUsed = promo && promo.usageLimit > 0
    ? Math.min(100, Math.round((promo.usageCount / promo.usageLimit) * 100))
    : 0;

  return (
    <>
      {/* Backdrop */}
      <div
        className={[
          'fixed inset-0 bg-brand-950/40 z-30 transition-opacity duration-300',
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        ].join(' ')}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={promo ? `Coupon ${promo.code}` : 'Promotion details'}
        className={[
          'fixed top-0 right-0 h-full w-full max-w-[520px] bg-white shadow-modal z-40',
          'flex flex-col transition-transform duration-300 ease-in-out',
          isOpen ? 'translate-x-0' : 'translate-x-full',
        ].join(' ')}
      >
        {promo && (
          <>
            {/* Header */}
            <div className="flex items-start justify-between gap-3 px-6 py-4.5 border-b border-warm-100 shrink-0 bg-white">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-mono text-xs font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-md border border-brand-200 uppercase tracking-wider">
                    {promo.code}
                  </span>
                  <PromotionStatusBadge status={promo.status} />
                </div>
                <h2 className="text-lg font-bold text-brand-950 leading-tight">
                  Campaign Details
                </h2>
              </div>

              <button
                data-close-btn
                onClick={onClose}
                className="p-2 rounded-xl text-warm-500 hover:text-brand-950 hover:bg-warm-100 transition-colors"
                aria-label="Close promotion details"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Value Banner */}
              <div className="bg-brand-950 text-white rounded-2xl p-5 text-center shadow-xs">
                <span className="text-xs text-brand-300 font-semibold uppercase tracking-wider block mb-1">
                  Discount Benefit
                </span>
                <div className="text-3xl font-extrabold tracking-tight">
                  {promo.discountType === 'percentage'
                    ? `${promo.discountValue}% OFF`
                    : `${formatIDR(promo.discountValue)} OFF`}
                </div>
                {promo.maxDiscount && (
                  <div className="text-xs text-warm-300 mt-1">
                    Capped at a maximum of {formatIDR(promo.maxDiscount)}
                  </div>
                )}
              </div>

              {/* Status Action */}
              <div className="bg-warm-50/80 rounded-2xl border divide-warm-200/90 p-4 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-warm-700 block">
                    Campaign Availability
                  </span>
                  <span className="text-xs text-warm-500">
                    Currently marked as <strong className="capitalize">{promo.status}</strong>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onToggleStatus(
                      promo.id,
                      promo.status === 'active' ? 'disabled' : 'active',
                    )
                  }
                  className={[
                    'px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer border',
                    promo.status === 'active'
                      ? 'bg-white text-danger-700 border-danger-200 hover:bg-danger-50'
                      : 'bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700',
                  ].join(' ')}
                >
                  {promo.status === 'active' ? 'Disable Campaign' : 'Activate Campaign'}
                </button>
              </div>

              {/* Requirements & Terms */}
              <div>
                <h3 className="text-xs font-semibold text-warm-500 uppercase tracking-wider mb-3">
                  Eligibility & Conditions
                </h3>
                <div className="grid grid-cols-2 gap-3 bg-white border divide-warm-200 rounded-2xl p-4 text-xs">
                  <div>
                    <span className="text-warm-400 block mb-0.5">Minimum Spend</span>
                    <span className="font-semibold text-brand-950 font-mono">
                      {formatIDR(promo.minSpend)}
                    </span>
                  </div>

                  <div>
                    <span className="text-warm-400 block mb-0.5">Validity Start</span>
                    <span className="font-medium text-brand-950">
                      {promo.startDate}
                    </span>
                  </div>

                  <div>
                    <span className="text-warm-400 block mb-0.5">Validity Expiry</span>
                    <span className="font-medium text-brand-950">
                      {promo.endDate}
                    </span>
                  </div>

                  <div>
                    <span className="text-warm-400 block mb-0.5">Discount Type</span>
                    <span className="font-medium text-brand-950 capitalize">
                      {promo.discountType}
                    </span>
                  </div>
                </div>
              </div>

              {/* Usage & Redemptions */}
              <div>
                <h3 className="text-xs font-semibold text-warm-500 uppercase tracking-wider mb-3">
                  Redemption Performance
                </h3>
                <div className="bg-white border divide-warm-200 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-warm-500">Coupon Usage Quota</span>
                    <span className="font-bold text-brand-950">
                      {promo.usageCount} of {promo.usageLimit} redeemed ({percentUsed}%)
                    </span>
                  </div>
                  <div className="w-full bg-warm-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-brand-600 h-full rounded-full transition-all duration-300"
                      style={{ width: `${percentUsed}%` }}
                    />
                  </div>

                  <div className="pt-2 border-t border-warm-100 flex items-center justify-between text-xs">
                    <span className="text-warm-500">Total Savings Given to Guests:</span>
                    <span className="font-mono font-bold text-brand-950">
                      {formatIDR(promo.totalDiscountGiven)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-xs font-semibold text-warm-500 uppercase tracking-wider mb-2">
                  Campaign Description
                </h3>
                <p className="text-xs leading-relaxed text-warm-700 bg-warm-50/60 rounded-2xl p-4 border divide-warm-200/80">
                  {promo.description}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-warm-100 bg-warm-50/50 flex items-center justify-between shrink-0">
              <span className="text-xs text-warm-500">
                Promo ID: <strong className="font-mono text-brand-950">{promo.id}</strong>
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold bg-white hover:bg-warm-100 text-warm-700 border divide-warm-200 rounded-xl transition-colors cursor-pointer"
              >
                Close Panel
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
