/**
 * PricingRulesCard — Phase 3.10 Pricing & Promotion.
 *
 * Configurable list of dynamic & seasonal pricing rules with instant toggle switches.
 */

import type { PricingRule } from '@/types/pricing';

interface PricingRulesCardProps {
  rules: PricingRule[];
  onToggle: (ruleId: string, isActive: boolean) => void;
  onOpenAddModal: () => void;
}

export function PricingRulesCard({
  rules,
  onToggle,
  onOpenAddModal,
}: PricingRulesCardProps) {
  return (
    <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-bold text-brand-950 text-base">
            Dynamic & Seasonal Pricing Rules
          </h2>
          <p className="text-xs text-warm-500 mt-0.5">
            Automated rate adjustments applied based on calendar dates, days of week, or stay duration.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddModal}
          className="px-3.5 py-1.5 text-xs font-semibold bg-brand-50 text-brand-700 hover:bg-brand-100 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          New Pricing Rule
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
        {rules.map((rule) => {
          const isPositive = rule.adjustmentValue > 0;
          const badgeColor = isPositive
            ? 'bg-amber-50 text-amber-800 border-amber-200'
            : 'bg-emerald-50 text-emerald-800 border-emerald-200';

          return (
            <div
              key={rule.id}
              className={[
                'p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3',
                rule.isActive
                  ? 'bg-white divide-warm-200 shadow-xs'
                  : 'bg-warm-50/70 divide-warm-200/60 opacity-60',
              ].join(' ')}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-brand-950 text-sm">
                      {rule.name}
                    </span>
                  </div>

                  <span
                    className={[
                      'px-2 py-0.5 rounded-md text-xs font-bold font-mono border shrink-0',
                      badgeColor,
                    ].join(' ')}
                  >
                    {isPositive ? `+${rule.adjustmentValue}%` : `${rule.adjustmentValue}%`}
                  </span>
                </div>

                <p className="text-xs text-warm-600 mt-1 leading-relaxed">
                  {rule.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-warm-100 text-xs">
                <span className="text-warm-400 capitalize">
                  {rule.type.replace(/_/g, ' ')} rule
                </span>

                <button
                  type="button"
                  onClick={() => onToggle(rule.id, !rule.isActive)}
                  className={[
                    'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none',
                    rule.isActive ? 'bg-brand-600' : 'bg-warm-300',
                  ].join(' ')}
                  role="switch"
                  aria-checked={rule.isActive}
                  aria-label={`Toggle ${rule.name}`}
                >
                  <span
                    className={[
                      'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out',
                      rule.isActive ? 'translate-x-4' : 'translate-x-0',
                    ].join(' ')}
                  />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
