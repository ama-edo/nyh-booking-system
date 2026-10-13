/**
 * CalendarGrid — the main Gantt-style resource calendar grid.
 *
 * Layout:
 *   - Sticky left column: property group headers + unit name rows
 *   - Scrollable day columns: day number headers + booking block cells
 *   - Booking blocks are absolutely positioned within each unit row
 *
 * Each day cell has a fixed width (DAY_W px). Today's column is highlighted.
 * Booking blocks span from dayStart to dayStart + spanDays using CSS `left` + `width`.
 *
 * Unit rows are grouped under property header rows for visual clarity.
 */

import type { CalendarMonth, CalendarBookingBlock, CalendarUnit } from '@/types/admin';
import type { BookingStatus } from '@/types/booking';

// ---- Constants ----

/** Width of each day column in pixels */
const DAY_W = 36;

/** Height of each unit row in pixels */
const ROW_H = 40;

/** Width of the sticky left column */
const LEFT_W = 192;

// ---- Status → block style ----

const blockStyles: Record<BookingStatus, { bg: string; text: string; extra?: string }> = {
  confirmed: { bg: 'bg-brand-500', text: 'text-white' },
  checked_in: { bg: 'bg-success-500', text: 'text-white' },
  pending: { bg: 'bg-warning-500', text: 'text-white' },
  checked_out: { bg: 'bg-warm-400', text: 'text-white' },
  cancelled: { bg: 'bg-danger-100', text: 'text-danger-500', extra: 'line-through opacity-70' },
  no_show: { bg: 'bg-warm-200', text: 'text-warm-500', extra: 'line-through opacity-60' },
};

// ---- Day-of-week abbreviations (Monday=0) ----

const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getDayOfWeek(year: number, month: number, day: number): string {
  // getDay(): 0=Sun, 1=Mon … 6=Sat
  const jsDay = new Date(year, month - 1, day).getDay();
  // Convert to Mon-first: (jsDay + 6) % 7
  return DOW[(jsDay + 6) % 7];
}

// ---- Sub-components ----

function PropertyGroupHeader({ name, daysInMonth }: { name: string; daysInMonth: number }) {
  return (
    <div className="flex" style={{ height: ROW_H }}>
      {/* Sticky left part */}
      <div
        className="sticky left-0 z-10 flex items-center px-3 bg-brand-950 text-brand-100 text-xs font-semibold uppercase tracking-wide border-b border-brand-800 shrink-0"
        style={{ width: LEFT_W, minWidth: LEFT_W }}
      >
        <svg className="w-3 h-3 mr-1.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
        </svg>
        {name}
      </div>
      {/* Day cells — shaded */}
      <div
        className="flex bg-brand-950/80 border-b border-brand-800"
        style={{ width: DAY_W * daysInMonth, minWidth: DAY_W * daysInMonth }}
      />
    </div>
  );
}

interface UnitRowProps {
  unit: CalendarUnit;
  blocks: CalendarBookingBlock[];
  daysInMonth: number;
  todayDay: number;
  year: number;
  month: number;
  onBlockClick: (block: CalendarBookingBlock) => void;
  isLast: boolean;
}

function UnitRow({ unit, blocks, daysInMonth, todayDay, year, month, onBlockClick, isLast }: UnitRowProps) {
  return (
    <div className="flex" style={{ height: ROW_H }}>
      {/* Sticky unit name */}
      <div
        className={`sticky left-0 z-10 flex items-center px-3 bg-white border-r divide-warm-200 shrink-0 ${!isLast ? 'border-b border-warm-100' : ''}`}
        style={{ width: LEFT_W, minWidth: LEFT_W }}
      >
        <span className="text-xs font-medium text-brand-950 truncate">{unit.unitName}</span>
      </div>

      {/* Day cells + booking blocks */}
      <div
        className={`relative flex ${!isLast ? 'border-b border-warm-100' : ''}`}
        style={{ width: DAY_W * daysInMonth, minWidth: DAY_W * daysInMonth }}
      >
        {/* Day column backgrounds */}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const dayNum = i + 1;
          const isToday = dayNum === todayDay;
          const isWeekend = ['Sat', 'Sun'].includes(getDayOfWeek(year, month, dayNum));
          return (
            <div
              key={dayNum}
              className={[
                'absolute top-0 bottom-0 border-r border-warm-100',
                isToday ? 'bg-brand-50' : isWeekend ? 'bg-warm-50/60' : 'bg-white',
              ].join(' ')}
              style={{ left: (dayNum - 1) * DAY_W, width: DAY_W }}
              aria-hidden="true"
            />
          );
        })}

        {/* Booking blocks */}
        {blocks.map((block) => {
          const style = blockStyles[block.status];
          const left = (block.dayStart - 1) * DAY_W + 2;
          const width = block.spanDays * DAY_W - 4;
          return (
            <button
              key={block.bookingId}
              onClick={() => onBlockClick(block)}
              title={`${block.bookingNumber} · ${block.guestName}`}
              aria-label={`${block.bookingNumber} – ${block.guestName}, ${block.checkIn} to ${block.checkOut}`}
              className={[
                'absolute top-1.5 rounded-md text-xs font-semibold truncate px-1.5',
                'cursor-pointer z-20 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-500',
                style.bg, style.text, style.extra ?? '',
              ].join(' ')}
              style={{ left, width, height: ROW_H - 12 }}
            >
              {block.guestName}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ---- Loading skeleton ----

function CalendarGridSkeleton({ daysInMonth }: { daysInMonth: number }) {
  return (
    <div className="bg-white rounded-2xl border divide-warm-200 shadow-card overflow-hidden">
      <div className="flex">
        <div className="sticky left-0 z-10 bg-white border-r divide-warm-200 shrink-0" style={{ width: LEFT_W }} />
        <div className="flex bg-warm-50 border-b divide-warm-200" style={{ width: DAY_W * daysInMonth }}>
          {Array.from({ length: daysInMonth }, (_, i) => (
            <div key={i} className="shrink-0 border-r divide-warm-200" style={{ width: DAY_W }}>
              <div className="skeleton h-3 w-5 mx-auto mt-2 rounded" />
            </div>
          ))}
        </div>
      </div>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="flex border-b border-warm-100" style={{ height: ROW_H }}>
          <div className="sticky left-0 z-10 bg-white border-r divide-warm-200 shrink-0 flex items-center px-3" style={{ width: LEFT_W }}>
            <div className="skeleton h-3 w-28 rounded" />
          </div>
          <div style={{ width: DAY_W * daysInMonth }} />
        </div>
      ))}
    </div>
  );
}

// ---- Props ----

interface CalendarGridProps {
  data: CalendarMonth | undefined;
  isLoading: boolean;
  onBlockClick: (block: CalendarBookingBlock) => void;
}

// ---- Main Component ----

export function CalendarGrid({ data, isLoading, onBlockClick }: CalendarGridProps) {
  if (isLoading || !data) {
    return <CalendarGridSkeleton daysInMonth={30} />;
  }

  const { year, month, daysInMonth, todayDay, units, blocks } = data;

  // Group units by accommodationId, preserving sort order
  const groupOrder: string[] = [];
  const groupMap: Record<string, { name: string; units: CalendarUnit[] }> = {};
  for (const unit of units) {
    if (!groupMap[unit.accommodationId]) {
      groupOrder.push(unit.accommodationId);
      groupMap[unit.accommodationId] = { name: unit.accommodationName, units: [] };
    }
    groupMap[unit.accommodationId].units.push(unit);
  }

  // Build flat list of rendered rows with property headers interspersed
  const rows: React.ReactNode[] = [];
  for (const accId of groupOrder) {
    const group = groupMap[accId];
    rows.push(
      <PropertyGroupHeader
        key={`grp-${accId}`}
        name={group.name}
        daysInMonth={daysInMonth}
      />,
    );
    group.units.forEach((unit, idx) => {
      const unitBlocks = blocks[unit.unitId] ?? [];
      const isLastInGroup = idx === group.units.length - 1;
      rows.push(
        <UnitRow
          key={unit.unitId}
          unit={unit}
          blocks={unitBlocks}
          daysInMonth={daysInMonth}
          todayDay={todayDay}
          year={year}
          month={month}
          onBlockClick={onBlockClick}
          isLast={isLastInGroup}
        />,
      );
    });
  }

  return (
    <div
      className="bg-white rounded-2xl border divide-warm-200 shadow-card overflow-hidden"
      role="grid"
      aria-label="Booking calendar"
    >
      <div className="overflow-x-auto admin-table-wrapper">
        <div style={{ minWidth: LEFT_W + DAY_W * daysInMonth }}>

          {/* ---- Day header row ---- */}
          <div className="flex border-b divide-warm-200" style={{ height: 48 }}>
            {/* Left corner */}
            <div
              className="sticky left-0 z-20 bg-warm-50 border-r divide-warm-200 shrink-0 flex items-end px-3 pb-2"
              style={{ width: LEFT_W, minWidth: LEFT_W }}
            >
              <span className="text-xs font-semibold text-warm-500 uppercase tracking-wide">Unit</span>
            </div>

            {/* Day columns */}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const dayNum = i + 1;
              const isToday = dayNum === todayDay;
              const dow = getDayOfWeek(year, month, dayNum);
              const isWeekend = dow === 'Sat' || dow === 'Sun';
              return (
                <div
                  key={dayNum}
                  className={[
                    'shrink-0 border-r divide-warm-200 flex flex-col items-center justify-end pb-1 gap-0',
                    isToday ? 'bg-brand-500' : isWeekend ? 'bg-warm-100' : 'bg-warm-50',
                  ].join(' ')}
                  style={{ width: DAY_W, minWidth: DAY_W }}
                  aria-label={`${dow} ${dayNum}`}
                >
                  <span className={`text-[10px] font-medium leading-none ${isToday ? 'text-white/70' : 'text-warm-400'}`}>
                    {dow.slice(0, 1)}
                  </span>
                  <span className={`text-xs font-bold leading-tight ${isToday ? 'text-white' : isWeekend ? 'text-warm-600' : 'text-brand-950'}`}>
                    {dayNum}
                  </span>
                </div>
              );
            })}
          </div>

          {/* ---- Unit rows (with property group headers) ---- */}
          {rows}
        </div>
      </div>
    </div>
  );
}
