/**
 * AddPricingRuleModal — Phase 3.10 Pricing & Promotion.
 *
 * Modal to configure and activate a new dynamic pricing rule.
 */

import { useState } from 'react';
import { Button } from '@/components/ui';
import type { PricingRule, PricingRuleType } from '@/types/pricing';

interface AddPricingRuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (rule: Omit<PricingRule, 'id'>) => Promise<void>;
}

export function AddPricingRuleModal({
  isOpen,
  onClose,
  onSubmit,
}: AddPricingRuleModalProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<PricingRuleType>('seasonal');
  const [adjustmentValue, setAdjustmentValue] = useState('20');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a rule title.');
      return;
    }
    const val = parseInt(adjustmentValue, 10);
    if (isNaN(val) || val === 0) {
      setError('Please enter a non-zero adjustment percentage.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      await onSubmit({
        name: name.trim(),
        type,
        adjustmentType: 'percentage',
        adjustmentValue: val,
        description: description.trim() || 'Dynamic rate adjustment rule.',
        isActive: true,
      });
      setName('');
      setDescription('');
      onClose();
    } catch {
      setError('Failed to create rule. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <div
        className="fixed inset-0 bg-brand-950/40 backdrop-blur-xs z-50 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pricing-rule-modal-title"
          className="bg-white rounded-3xl border divide-warm-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between px-6 py-5 border-b border-warm-100 bg-warm-50/50">
            <div>
              <h2 id="pricing-rule-modal-title" className="text-lg font-bold text-brand-950">
                New Dynamic Pricing Rule
              </h2>
              <p className="text-xs text-warm-500 mt-0.5">
                Configure automated rate surcharges or stay discounts.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-warm-400 hover:text-brand-950 hover:bg-warm-100 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-danger-50 border border-danger-200 text-danger-700 text-xs">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                Rule Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Nyepi Bali Holiday Surcharge"
                className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                  Rule Category *
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as PricingRuleType)}
                  className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
                >
                  <option value="seasonal">Seasonal / Holiday</option>
                  <option value="weekend">Weekend Surge</option>
                  <option value="length_of_stay">Length of Stay Discount</option>
                  <option value="early_bird">Early Bird Discount</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                  Adjustment (% change) *
                </label>
                <input
                  type="number"
                  required
                  step="5"
                  value={adjustmentValue}
                  onChange={(e) => setAdjustmentValue(e.target.value)}
                  placeholder="e.g. 20 for +20% or -15 for -15%"
                  className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                Description & Terms
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain the context and applicability of this pricing rule..."
                className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-warm-100">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-xs font-semibold text-warm-600 hover:text-warm-900 bg-white hover:bg-warm-100 border divide-warm-200 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
                {isSubmitting ? 'Creating...' : 'Create Rule'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
