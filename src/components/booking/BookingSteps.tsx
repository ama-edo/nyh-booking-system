/**
 * BookingSteps — Progress wizard indicator for the booking flow.
 *
 * Steps:
 *   1. Guest Details (Phase 2.6)
 *   2. Review Summary (Phase 2.7)
 *   3. Payment (Phase 2.8)
 */

interface BookingStepsProps {
  currentStep: 1 | 2 | 3;
}

const STEPS = [
  { step: 1, label: 'Guest Details' },
  { step: 2, label: 'Review Summary' },
  { step: 3, label: 'Payment' },
] as const;

export function BookingSteps({ currentStep }: BookingStepsProps) {
  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      <div className="flex items-center justify-between relative">
        {/* Background connecting bar */}
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-warm-200 -translate-y-1/2 z-0" />

        {/* Active connecting bar */}
        <div
          className="absolute top-1/2 left-0 h-0.5 bg-brand-500 -translate-y-1/2 z-0 transition-all duration-300"
          style={{
            width:
              currentStep === 1
                ? '0%'
                : currentStep === 2
                ? '50%'
                : '100%',
          }}
        />

        {STEPS.map(({ step, label }) => {
          const isCompleted = currentStep > step;
          const isCurrent = currentStep === step;

          return (
            <div key={step} className="relative z-10 flex flex-col items-center">
              <div
                className={[
                  'w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300',
                  isCompleted
                    ? 'bg-brand-500 text-white shadow-xs'
                    : isCurrent
                    ? 'bg-brand-950 text-white ring-4 ring-brand-100 shadow-sm'
                    : 'bg-white border-2 border-warm-300 text-warm-500',
                ].join(' ')}
              >
                {isCompleted ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                ) : (
                  step
                )}
              </div>
              <span
                className={[
                  'text-xs font-semibold mt-2 whitespace-nowrap transition-colors',
                  isCurrent ? 'text-brand-950' : isCompleted ? 'text-brand-700' : 'text-warm-500',
                ].join(' ')}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
