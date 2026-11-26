/**
 * CalendarPage — Phase 3.5 Booking Calendar.
 *
 * Displays a Gantt-style resource calendar for the selected month:
 *   - All 14 units grouped by 6 properties (rows)
 *   - All days of the month (columns)
 *   - Color-coded booking blocks
 *   - Month navigation + mini popup on block click
 *
 * URL: /admin/calendar
 */

import { useState, useCallback } from 'react';
import { AdminPageContainer } from '@/components/admin/AdminPageContainer';
import { AdminErrorState } from '@/components/admin/AdminErrorState';
import { CalendarNav } from '@/features/calendar/CalendarNav';
import { CalendarLegend } from '@/features/calendar/CalendarLegend';
import { CalendarGrid } from '@/features/calendar/CalendarGrid';
import { CalendarBookingPopup } from '@/features/calendar/CalendarBookingPopup';
import { useCalendar } from '@/hooks/useCalendar';
import type { CalendarBookingBlock } from '@/types/admin';

// ---- Helpers ----

function getTodayYearMonth(): { year: number; month: number } {
  const s = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Makassar' });
  return {
    year:  parseInt(s.slice(0, 4), 10),
    month: parseInt(s.slice(5, 7), 10),
  };
}

function prevMonth(year: number, month: number): { year: number; month: number } {
  if (month === 1) return { year: year - 1, month: 12 };
  return { year, month: month - 1 };
}

function nextMonth(year: number, month: number): { year: number; month: number } {
  if (month === 12) return { year: year + 1, month: 1 };
  return { year, month: month + 1 };
}

// ---- Component ----

export function CalendarPage() {
  const today = getTodayYearMonth();
  const [year, setYear]   = useState(today.year);
  const [month, setMonth] = useState(today.month);
  const [selectedBlock, setSelectedBlock] = useState<CalendarBookingBlock | null>(null);

  const { data, isLoading, isError, refetch } = useCalendar(year, month);

  function handlePrev() {
    const p = prevMonth(year, month);
    setYear(p.year);
    setMonth(p.month);
    setSelectedBlock(null);
  }

  function handleNext() {
    const n = nextMonth(year, month);
    setYear(n.year);
    setMonth(n.month);
    setSelectedBlock(null);
  }

  function handleToday() {
    setYear(today.year);
    setMonth(today.month);
    setSelectedBlock(null);
  }

  const handleBlockClick = useCallback((block: CalendarBookingBlock) => {
    setSelectedBlock((prev) => (prev?.bookingId === block.bookingId ? null : block));
  }, []);

  const handleClosePopup = useCallback(() => setSelectedBlock(null), []);

  if (isError) {
    return (
      <AdminPageContainer
        title="Calendar"
        subtitle="Visual overview of bookings across all units."
      >
        <AdminErrorState
          title="Failed to load calendar"
          message="An error occurred while building the calendar. Please try again."
          onRetry={() => void refetch()}
        />
      </AdminPageContainer>
    );
  }

  return (
    <>
      <AdminPageContainer
        title="Calendar"
        subtitle="Visual overview of bookings across all units."
      >
        {/* Navigation */}
        <CalendarNav
          year={year}
          month={month}
          onPrev={handlePrev}
          onNext={handleNext}
          onToday={handleToday}
        />

        {/* Legend */}
        <CalendarLegend />

        {/* Grid */}
        <CalendarGrid
          data={data}
          isLoading={isLoading}
          onBlockClick={handleBlockClick}
        />
      </AdminPageContainer>

      {/* Mini popup — rendered outside AdminPageContainer so it can overlay freely */}
      <CalendarBookingPopup
        block={selectedBlock}
        onClose={handleClosePopup}
      />
    </>
  );
}
