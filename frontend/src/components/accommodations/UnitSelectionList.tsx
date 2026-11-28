/**
 * UnitSelectionList — Phase 2.4 & 4.5
 *
 * Lists all rooms/units of an accommodation. Used on the AccommodationUnitsPage
 * (step 1: choose a room). Selecting a room calls `onSelectUnit`, which the page
 * uses to navigate to the room detail page.
 */

import type { Accommodation } from '@/types/accommodation';
import type { UnitBookedRanges } from '@/utils/availability';
import { isRangeAvailable } from '@/utils/availability';
import { formatIDR } from '@/utils/currency';
import { Button } from '@/components/ui/Button';

interface UnitSelectionListProps {
  accommodation: Accommodation;
  checkIn: string;
  checkOut: string;
  selectedUnitId?: string | null;
  onSelectUnit: (unitId: string) => void;
  bookedRangesMap?: UnitBookedRanges;
}

export function UnitSelectionList({
  accommodation,
  checkIn,
  checkOut,
  selectedUnitId = null,
  onSelectUnit,
  bookedRangesMap = {},
}: UnitSelectionListProps) {
  const hasDates = Boolean(checkIn && checkOut);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-brand-950">Available Units / Rooms</h2>
        <span className="text-xs text-warm-600">
          {accommodation.units.length} unit{accommodation.units.length !== 1 ? 's' : ''} total
        </span>
      </div>

      <div className="flex flex-col gap-4">
        {accommodation.units.map((unit) => {
          const isSelected = selectedUnitId === unit.id;
          const ranges = bookedRangesMap[unit.id];
          const isAvailable = hasDates
            ? isRangeAvailable(ranges, checkIn, checkOut)
            : unit.status === 'active';
          const canSelect = isAvailable || !hasDates;
          const thumbnail =
            unit.images[0] ?? accommodation.images[0] ?? '/images/category-private-room.jpg';

          return (
            <div
              key={unit.id}
              className={[
                'rounded-2xl p-4 border transition-all duration-200 bg-white',
                isSelected
                  ? 'border-brand-500 ring-2 ring-brand-500/20 shadow-md'
                  : 'divide-warm-200 hover:border-warm-300 hover:shadow-md shadow-xs',
                !isAvailable && hasDates ? 'opacity-65 bg-warm-50/60' : '',
              ].join(' ')}
            >
              <div className="flex flex-col md:flex-row gap-4">
                {/* Thumbnail */}
                <button
                  type="button"
                  disabled={!canSelect}
                  onClick={() => onSelectUnit(unit.id)}
                  className="shrink-0 w-full md:w-48 aspect-4/3 rounded-xl overflow-hidden bg-warm-100 cursor-pointer disabled:cursor-default"
                  aria-label={`View ${unit.name}`}
                >
                  <img
                    src={thumbnail}
                    alt={unit.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </button>

                <div className="flex-1 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <h3 className="text-base font-bold text-brand-950">{unit.name}</h3>

                      {hasDates ? (
                        isAvailable ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-success-50 text-success-700 border border-success-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-success-500" />
                            Available
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-danger-50 text-danger-700 border border-danger-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-danger-500" />
                            Unavailable
                          </span>
                        )
                      ) : (
                        <span className="text-xs text-warm-500 italic">
                          Select dates to check availability
                        </span>
                      )}

                      {isSelected && (
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-brand-500 text-white">
                          Selected
                        </span>
                      )}
                    </div>

                    {unit.description && (
                      <p className="text-sm text-warm-600 mb-3 line-clamp-2">
                        {unit.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-xs text-warm-600">
                      <span className="inline-flex items-center gap-1">
                        <svg className="w-4 h-4 text-warm-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                        </svg>
                        Up to {unit.capacity} guest{unit.capacity !== 1 ? 's' : ''}
                      </span>

                      {unit.amenities.slice(0, 4).map((am) => (
                        <span
                          key={am.id}
                          className="inline-flex items-center gap-1 bg-warm-100/70 text-warm-700 px-2 py-0.5 rounded-md"
                        >
                          <span>{am.icon}</span>
                          <span>{am.name}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-warm-100">
                    <div className="text-left sm:text-right">
                      <div className="text-xs text-warm-500">Rate per night</div>
                      <div className="text-lg font-bold text-brand-950">
                        {formatIDR(unit.pricePerNight)}
                        <span className="text-xs font-normal text-warm-500">/night</span>
                      </div>
                    </div>

                    <Button
                      variant={isSelected ? 'primary' : 'outline'}
                      size="sm"
                      disabled={!canSelect}
                      onClick={() => onSelectUnit(unit.id)}
                      className="min-w-28"
                    >
                      {isSelected ? 'Selected ✓' : canSelect ? 'Select Room' : 'Unavailable'}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
