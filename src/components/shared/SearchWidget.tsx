/**
 * SearchWidget — Reusable availability search component.
 *
 * Used in:
 *   - HomePage (hero section)
 *   - AccommodationsPage (listing filters) — Phase 2.3
 *   - AccommodationDetailPage (date picker) — Phase 2.4
 *
 * State: persisted in URL search params so users can share/bookmark searches.
 * Validation: uses date utility functions from src/utils/date.ts (never duplicated here).
 */

import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { isValidDateRange, toISODateString } from '@/utils/date';

interface SearchWidgetProps {
  /** Visual variant — 'hero' for homepage overlay, 'inline' for listing page */
  variant?: 'hero' | 'inline';
  /** Called with search params when user submits — optional, defaults to navigate to /accommodations */
  onSearch?: (params: SearchParams) => void;
}

interface SearchParams {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
}

export function SearchWidget({ variant = 'hero', onSearch }: SearchWidgetProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Pre-fill from URL params if available
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') ?? '');
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') ?? '');
  const [adults, setAdults] = useState(parseInt(searchParams.get('adults') ?? '2', 10));
  const [children, setChildren] = useState(parseInt(searchParams.get('children') ?? '0', 10));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const today = toISODateString(new Date());

  function validate(): boolean {
    const newErrors: Record<string, string> = {};
    if (!checkIn) newErrors.checkIn = 'Select check-in date';
    if (!checkOut) newErrors.checkOut = 'Select check-out date';
    if (checkIn && checkOut && !isValidDateRange(checkIn, checkOut)) {
      newErrors.checkOut = 'Check-out must be after check-in';
    }
    if (adults < 1) newErrors.adults = 'At least 1 adult required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const params: SearchParams = { checkIn, checkOut, adults, children };

    if (onSearch) {
      onSearch(params);
    } else {
      const qs = new URLSearchParams({
        checkIn,
        checkOut,
        adults: String(adults),
        children: String(children),
      });
      navigate(`/accommodations?${qs.toString()}`);
    }
  }

  const isHero = variant === 'hero';

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Search accommodation"
      className={[
        'w-full',
        isHero
          ? 'bg-white/95 backdrop-blur-sm rounded-2xl shadow-[0_20px_60px_0_rgb(0_0_0/0.18)] p-4 md:p-5'
          : 'bg-white rounded-2xl border divide-warm-200 shadow-sm p-4',
      ].join(' ')}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-2">

        {/* Check-in */}
        <div className="flex flex-col gap-1">
          <label htmlFor="search-checkin" className="text-xs font-semibold text-warm-600 uppercase tracking-wide">
            Check-in
          </label>
          <div className="relative">
            <input
              id="search-checkin"
              type="date"
              value={checkIn}
              min={today}
              onChange={(e) => {
                setCheckIn(e.target.value);
                // Auto-advance check-out if it's before check-in
                if (checkOut && e.target.value >= checkOut) setCheckOut('');
                setErrors((prev) => ({ ...prev, checkIn: '' }));
              }}
              className={[
                'w-full pl-3 pr-2 py-2.5 rounded-xl border border-slate-400 text-sm text-brand-950 bg-warm-50',
                'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all',
                errors.checkIn ? 'border-danger-500' : 'divide-warm-200',
              ].join(' ')}
            />
          </div>
          {errors.checkIn && (
            <span className="text-xs text-danger-500">{errors.checkIn}</span>
          )}
        </div>

        {/* Check-out */}
        <div className="flex flex-col gap-1">
          <label htmlFor="search-checkout" className="text-xs font-semibold text-warm-600 uppercase tracking-wide">
            Check-out
          </label>
          <div className="relative">
            <input
              id="search-checkout"
              type="date"
              value={checkOut}
              min={checkIn || today}
              onChange={(e) => {
                setCheckOut(e.target.value);
                setErrors((prev) => ({ ...prev, checkOut: '' }));
              }}
              className={[
                'w-full pl-3 pr-2 py-2.5 rounded-xl border border-slate-400 text-sm text-brand-950 bg-warm-50',
                'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all',
                errors.checkOut ? 'border-danger-500' : 'divide-warm-200',
              ].join(' ')}
            />
          </div>
          {errors.checkOut && (
            <span className="text-xs text-danger-500">{errors.checkOut}</span>
          )}
        </div>

        {/* Guests */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-warm-600 uppercase tracking-wide">
            Guests
          </label>
          <div className="flex gap-2">
            {/* Adults */}
            <div className="flex items-center flex-1">
              <div className="text-[10px] text-warm-400 mr-1">
                Adults
              </div>
              <div
                className={[
                  'flex items-center justify-between',
                  'w-full h-10.5 rounded-xl border border-slate-400 bg-warm-50 overflow-hidden',
                  errors.adults ? 'border-danger-500' : 'divide-warm-200',
                ].join(' ')}
              >
                <button
                  type="button"
                  aria-label="Decrease adults"
                  disabled={adults <= 1}
                  onClick={() => {
                    setAdults((prev) => Math.max(1, prev - 1));
                    setErrors((prev) => ({ ...prev, adults: '' }));
                  }}
                  className="flex items-center justify-center w-10 h-full text-lg text-warm-600
                 hover:bg-warm-100 disabled:cursor-not-allowed
                 transition-colors"
                >
                  −
                </button>
                <span className="flex-1 text-center text-sm font-semibold text-brand-950">
                  {adults}
                </span>
                <button
                  type="button"
                  aria-label="Increase adults"
                  disabled={adults >= 20}
                  onClick={() => {
                    setAdults((prev) => Math.min(20, prev + 1));
                    setErrors((prev) => ({ ...prev, adults: '' }));
                  }}
                  className="flex items-center justify-center w-10 h-full text-lg text-warm-600
                 hover:bg-warm-100 disabled:cursor-not-allowed
                 transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* Children */}
            <div className="flex items-center flex-1">
              <div className="text-[10px] text-warm-400 mr-1">
                Children
              </div>
              <div
                className="flex items-center justify-between w-full h-10.5 rounded-xl border border-slate-400 bg-warm-50 overflow-hidden"
              >
                <button
                  type="button"
                  aria-label="Decrease children"
                  disabled={children <= 0}
                  onClick={() => {
                    setChildren((prev) => Math.max(0, prev - 1));
                  }}
                  className="flex items-center justify-center w-10 h-full text-lg text-warm-600
                 hover:bg-warm-100 disabled:cursor-not-allowed
                 transition-colors"
                >
                  −
                </button>
                <span className="flex-1 text-center text-sm font-semibold text-brand-950">
                  {children}
                </span>
                <button
                  type="button"
                  aria-label="Increase children"
                  disabled={children >= 10}
                  onClick={() => {
                    setChildren((prev) => Math.min(10, prev + 1));
                  }}
                  className="flex items-center justify-center w-10 h-full text-lg text-warm-600
                 hover:bg-warm-100 disabled:cursor-not-allowed
                 transition-colors"
                >
                  +
                </button>
              </div>
            </div>
          </div>
          {errors.adults && (<span className="text-xs text-danger-500">
            {errors.adults} </span>
          )}
        </div>


        {/* Search Button */}
        <div className="flex flex-col justify-end">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            className={isHero ? 'py-3!' : ''}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0015.803 15.803z" />
            </svg>
            Search
          </Button>
        </div>
      </div>
    </form>
  );
}
