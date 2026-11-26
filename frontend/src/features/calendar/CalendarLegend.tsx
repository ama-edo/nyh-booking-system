/**
 * CalendarLegend — color key for booking block statuses on the calendar.
 */

const LEGEND_ITEMS = [
  { label: 'Confirmed',   bg: 'bg-brand-500' },
  { label: 'Checked In',  bg: 'bg-success-500' },
  { label: 'Pending',     bg: 'bg-warning-500' },
  { label: 'Checked Out', bg: 'bg-warm-400' },
  { label: 'Cancelled',   bg: 'bg-danger-200' },
] as const;

export function CalendarLegend() {
  return (
    <div className="flex items-center gap-4 flex-wrap">
      {LEGEND_ITEMS.map(({ label, bg }) => (
        <div key={label} className="flex items-center gap-1.5">
          <span className={`w-3 h-3 rounded-sm ${bg} shrink-0`} aria-hidden="true" />
          <span className="text-xs text-warm-600">{label}</span>
        </div>
      ))}
    </div>
  );
}
