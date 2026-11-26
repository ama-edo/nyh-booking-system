/**
 * AvailabilityCalendar — Phase 2.5 & 4.5
 *
 * Interactive visual availability calendar:
 *   - Multi-month view (2 months on desktop, 1 on mobile)
 *   - Unit switcher tabs for multi-unit properties
 *   - Visual indicator for Booked / Occupied nights vs Available nights
 *   - Real backend booked-ranges via API
 */

import { useState, useMemo } from 'react';
import {
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  format,
  isBefore,
  isSameDay,
  isAfter,
  startOfDay,
  parseISO,
} from 'date-fns';
import type { Accommodation } from '@/types/accommodation';
import type { UnitBookedRanges } from '@/utils/availability';
import { isNightBooked, isRangeAvailable } from '@/utils/availability';
import { calculateNights, formatShortDate, toISODateString } from '@/utils/date';

interface AvailabilityCalendarProps {
  accommodation: Accommodation;
  selectedUnitId: string | null;
  onSelectUnit?: (unitId: string) => void;
  checkIn: string;
  checkOut: string;
  onSelectRange: (checkIn: string, checkOut: string) => void;
  bookedRangesMap?: UnitBookedRanges;
}

export function AvailabilityCalendar({
  accommodation,
  selectedUnitId,
  onSelectUnit,
  checkIn,
  checkOut,
  onSelectRange,
  bookedRangesMap = {},
}: AvailabilityCalendarProps) {
  const initialMonth = checkIn ? parseISO(checkIn) : new Date();
  const [viewDate, setViewDate] = useState<Date>(startOfMonth(initialMonth));
  const [selectionError, setSelectionError] = useState<string | null>(null);

  const activeUnit = useMemo(() => {
    if (selectedUnitId) {
      const found = accommodation.units.find((u) => u.id === selectedUnitId);
      if (found) return found;
    }
    return accommodation.units[0];
  }, [accommodation, selectedUnitId]);

  const activeUnitRanges = activeUnit ? bookedRangesMap[activeUnit.id] ?? [] : [];

  const today = startOfDay(new Date());

  const month1 = viewDate;
  const month2 = addMonths(viewDate, 1);

  function handlePrevMonth() {
    setViewDate((prev) => subMonths(prev, 1));
  }

  function handleNextMonth() {
    setViewDate((prev) => addMonths(prev, 1));
  }

  function handleDayClick(dayDate: Date) {
    if (!activeUnit) return;
    const dateStr = toISODateString(dayDate);
    setSelectionError(null);

    if (isBefore(dayDate, today)) return;

    const isBooked = isNightBooked(activeUnitRanges, dateStr);

    if (!checkIn || (checkIn && checkOut)) {
      if (isBooked) {
        setSelectionError(`${formatShortDate(dateStr)} is already booked. Please choose an available check-in date.`);
        return;
      }
      onSelectRange(dateStr, '');
      return;
    }

    const checkInDate = parseISO(checkIn);

    if (isSameDay(dayDate, checkInDate)) {
      return;
    }

    if (isBefore(dayDate, checkInDate)) {
      if (isBooked) {
        setSelectionError(`${formatShortDate(dateStr)} is already booked.`);
        return;
      }
      onSelectRange(dateStr, '');
      return;
    }

    if (isAfter(dayDate, checkInDate)) {
      const isValid = isRangeAvailable(activeUnitRanges, checkIn, dateStr);
      if (!isValid) {
        setSelectionError(
          `The selected interval includes booked dates for ${activeUnit.name}. Please select dates within an open period.`,
        );
        return;
      }
      onSelectRange(checkIn, dateStr);
    }
  }

  function handleClearSelection() {
    setSelectionError(null);
    onSelectRange('', '');
  }

  const nights = checkIn && checkOut ? calculateNights(checkIn, checkOut) : 0;

  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 border divide-warm-200 shadow-xs">
      {/* Calendar Header & Unit Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-warm-100">
        <div>
          <h2 className="text-xl font-bold text-brand-950">Availability & Date Selection</h2>
          <p className="text-xs text-warm-600 mt-1">
            Select check-in and check-out dates. Days marked in red are already booked.
          </p>
        </div>

        {accommodation.units.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-warm-50 rounded-xl border divide-warm-200">
            <span className="text-2xs font-semibold text-warm-500 uppercase px-2">Unit:</span>
            {accommodation.units.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => onSelectUnit?.(u.id)}
                className={[
                  'text-xs px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer',
                  activeUnit?.id === u.id
                    ? 'bg-brand-500 text-white shadow-xs'
                    : 'text-warm-700 hover:bg-warm-200/50',
                ].join(' ')}
              >
                {u.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected Range Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 mb-6 rounded-2xl bg-warm-50/80 border divide-warm-200">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-gold-500 animate-pulse" />
          {checkIn && checkOut ? (
            <span className="text-xs md:text-sm font-semibold text-brand-950">
              {formatShortDate(checkIn)} → {formatShortDate(checkOut)}{' '}
              <span className="text-gold-600">({nights} night{nights > 1 ? 's' : ''})</span>
            </span>
          ) : checkIn ? (
            <span className="text-xs md:text-sm font-medium text-brand-950">
              Check-in: <strong>{formatShortDate(checkIn)}</strong>. Now click your check-out date.
            </span>
          ) : (
            <span className="text-xs md:text-sm text-warm-600">
              Click on a date to choose your check-in.
            </span>
          )}
        </div>

        {(checkIn || checkOut) && (
          <button
            type="button"
            onClick={handleClearSelection}
            className="text-xs text-brand-600 hover:text-brand-900 font-semibold underline cursor-pointer"
          >
            Clear dates
          </button>
        )}
      </div>

      {/* Error alert if user tries to select across booked dates */}
      {selectionError && (
        <div className="mb-6 p-3 rounded-xl bg-danger-50 border border-danger-200 text-danger-800 text-xs flex items-center gap-2">
          <svg className="w-4 h-4 shrink-0 text-danger-600" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          <span>{selectionError}</span>
        </div>
      )}

      {/* Calendar Navigation & Month Views */}
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="p-2 rounded-xl border divide-warm-200 hover:bg-warm-100 text-brand-950 transition-colors cursor-pointer"
            aria-label="Previous month"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>

          <button
            type="button"
            onClick={handleNextMonth}
            className="p-2 rounded-xl border divide-warm-200 hover:bg-warm-100 text-brand-950 transition-colors cursor-pointer"
            aria-label="Next month"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <MonthGrid
            monthDate={month1}
            ranges={activeUnitRanges}
            today={today}
            checkIn={checkIn}
            checkOut={checkOut}
            onDayClick={handleDayClick}
          />
          <div className="hidden lg:block">
            <MonthGrid
              monthDate={month2}
              ranges={activeUnitRanges}
              today={today}
              checkIn={checkIn}
              checkOut={checkOut}
              onDayClick={handleDayClick}
            />
          </div>
        </div>
      </div>

      {/* Calendar Legend */}
      <div className="flex flex-wrap items-center gap-6 mt-8 pt-6 border-t border-warm-100 text-xs text-warm-600">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-md border divide-warm-200 bg-white" />
          <span>Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-md bg-danger-100 border border-danger-200 relative flex items-center justify-center">
            <span className="w-2 h-0.5 bg-danger-500 rotate-45 absolute" />
          </div>
          <span className="text-danger-700 font-medium">Booked / Occupied</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-md bg-brand-500 text-white text-2xs flex items-center justify-center font-bold">
            ✓
          </div>
          <span>Selected Check-in / out</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-md bg-brand-100 border border-brand-200" />
          <span>Selected stay range</span>
        </div>
      </div>
    </div>
  );
}

interface MonthGridProps {
  monthDate: Date;
  ranges: { checkIn: string; checkOut: string }[];
  today: Date;
  checkIn: string;
  checkOut: string;
  onDayClick: (d: Date) => void;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function MonthGrid({
  monthDate,
  ranges,
  today,
  checkIn,
  checkOut,
  onDayClick,
}: MonthGridProps) {
  const monthStart = startOfMonth(monthDate);
  const monthEnd = endOfMonth(monthDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const startDayOfWeek = monthStart.getDay();
  const leadingBlanks = Array.from({ length: startDayOfWeek });

  const checkInDate = checkIn ? parseISO(checkIn) : null;
  const checkOutDate = checkOut ? parseISO(checkOut) : null;

  return (
    <div>
      <h3 className="text-center font-bold text-brand-950 text-sm mb-3">
        {format(monthDate, 'MMMM yyyy')}
      </h3>

      <div className="grid grid-cols-7 gap-1 text-center text-2xs font-semibold text-warm-500 uppercase tracking-wider mb-2">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {leadingBlanks.map((_, i) => (
          <div key={`blank-${i}`} className="aspect-square" />
        ))}

        {daysInMonth.map((day) => {
          const dateStr = toISODateString(day);
          const isPast = isBefore(day, today);
          const isBookedNight = isNightBooked(ranges, dateStr);

          const isCheckInDay = checkInDate && isSameDay(day, checkInDate);
          const isCheckOutDay = checkOutDate && isSameDay(day, checkOutDate);
          const isInRange =
            checkInDate &&
            checkOutDate &&
            isAfter(day, checkInDate) &&
            isBefore(day, checkOutDate);

          return (
            <button
              key={dateStr}
              type="button"
              disabled={isPast}
              onClick={() => onDayClick(day)}
              className={[
                'relative aspect-square flex flex-col items-center justify-center text-xs transition-all font-medium',
                isPast ? 'text-warm-300 cursor-not-allowed' : '',
                !isPast && isBookedNight && !isCheckInDay && !isCheckOutDay
                  ? 'bg-danger-50/80 text-danger-700 hover:bg-danger-100 cursor-pointer line-through'
                  : '',
                !isPast && !isBookedNight && !isCheckInDay && !isCheckOutDay && !isInRange
                  ? 'hover:bg-brand-50 hover:text-brand-900 rounded-xl text-brand-950 cursor-pointer'
                  : '',
                isCheckInDay
                  ? 'bg-brand-500 text-white font-bold rounded-l-xl z-10 shadow-xs'
                  : '',
                isCheckOutDay
                  ? 'bg-brand-500 text-white font-bold rounded-r-xl z-10 shadow-xs'
                  : '',
                isInRange ? 'bg-brand-100 text-brand-900 rounded-none' : '',
              ].join(' ')}
              title={
                isPast
                  ? 'Past date'
                  : isBookedNight
                    ? 'Booked night'
                    : 'Available'
              }
            >
              <span>{format(day, 'd')}</span>
              {!isPast && isBookedNight && !isCheckInDay && !isCheckOutDay && (
                <span className="w-1 h-1 rounded-full bg-danger-500 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
