/**
 * CalendarNav — month/year navigation controls for the booking calendar.
 *
 * Displays: ← Prev | Month Year | Today | Next →
 */

// ---- Constants ----

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// ---- Props ----

interface CalendarNavProps {
  year: number;
  month: number; // 1–12
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}

// ---- Component ----

export function CalendarNav({ year, month, onPrev, onNext, onToday }: CalendarNavProps) {
  return (
    <div className="flex items-center justify-between gap-4 flex-wrap">
      {/* Month / Year heading */}
      <h2 className="text-xl font-bold text-brand-950">
        {MONTH_NAMES[month - 1]}{' '}
        <span className="text-warm-500 font-medium">{year}</span>
      </h2>

      {/* Controls */}
      <div className="flex items-center gap-2">
        {/* Today */}
        <button
          onClick={onToday}
          className="px-3 py-1.5 rounded-xl text-sm font-medium text-brand-700 bg-brand-50 hover:bg-brand-100 transition-colors duration-150"
          aria-label="Go to current month"
        >
          Today
        </button>

        {/* Prev */}
        <button
          onClick={onPrev}
          className="w-8 h-8 rounded-xl flex items-center justify-center text-warm-600 hover:bg-warm-100 hover:text-brand-950 transition-colors duration-150"
          aria-label="Previous month"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
        </button>

        {/* Next */}
        <button
          onClick={onNext}
          className="w-8 h-8 rounded-xl flex items-center justify-center text-warm-600 hover:bg-warm-100 hover:text-brand-950 transition-colors duration-150"
          aria-label="Next month"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </svg>
        </button>
      </div>
    </div>
  );
}
