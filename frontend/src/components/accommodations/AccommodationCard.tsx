/**
 * AccommodationCard — displays a single accommodation in listing/featured grids.
 * Reused in: HomePage (featured section), AccommodationsPage (listing).
 *
 * Props:
 *   accommodation   — the accommodation data
 *   isAvailable     — whether the unit is available for the selected dates
 *                     (undefined = no dates selected, show normally)
 *   searchParams    — propagated to the detail page link so dates are preserved
 *   availableUnitCount — number of available units (shown when dates are selected)
 */

import { Link } from 'react-router-dom';
import type { Accommodation } from '@/types/accommodation';
import { ACCOMMODATION_TYPE_LABELS } from '@/types/accommodation';
import { formatIDR } from '@/utils/currency';

interface AccommodationCardProps {
  accommodation: Accommodation;
  isAvailable?: boolean;
  availableUnitCount?: number;
  /** Append these params to the detail link (preserves search context) */
  searchParams?: string;
}

export function AccommodationCard({
  accommodation,
  isAvailable,
  availableUnitCount,
  searchParams,
}: AccommodationCardProps) {
  const { id, name, type, location, images, startingPrice, amenities, units } = accommodation;
  const maxCapacity = Math.max(...units.map((u) => u.capacity));
  const displayImage = images[0] ?? '/images/category-private-room.jpg';

  const unavailable = isAvailable === false;
  const hasDateFilter = isAvailable !== undefined;

  const href = searchParams
    ? `/accommodations/${id}?${searchParams}`
    : `/accommodations/${id}`;

  return (
    <Link
      to={href}
      className={[
        'group block bg-white rounded-2xl overflow-hidden transition-all duration-300',
        unavailable
          ? 'divide-warm-200 opacity-70 cursor-default'
          : 'divide-warm-200 shadow-sm hover:shadow-[0_8px_24px_0_rgb(0_0_0/0.12)] hover:-translate-y-1',
      ].join(' ')}
      aria-label={`View ${name}${unavailable ? ' — Not available for selected dates' : ''}`}
      onClick={unavailable ? (e) => e.preventDefault() : undefined}
    >
      {/* Image */}
      <div className="relative aspect-4/3 overflow-hidden bg-warm-100">
        <img
          src={displayImage}
          alt={name}
          className={[
            'w-full h-full! object-cover transition-transform duration-500',
            unavailable ? 'grayscale-30%' : 'group-hover:scale-105',
          ].join(' ')}
          loading="lazy"
        />

        {/* Type badge */}
        <div className="absolute top-3 left-3">
          <span className="inline-flex items-center px-2.5 py-1 bg-white/95 backdrop-blur-sm text-brand-700 text-xs font-semibold rounded-full shadow-sm">
            {ACCOMMODATION_TYPE_LABELS[type]}
          </span>
        </div>

        {/* Availability badge — only when dates are selected */}
        {hasDateFilter && (
          <div className="absolute top-3 right-3">
            {unavailable ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-danger-50/95 backdrop-blur-sm text-danger-700 text-xs font-semibold rounded-full shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-danger-500" aria-hidden="true" />
                Unavailable
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-success-50/95 backdrop-blur-sm text-success-700 text-xs font-semibold rounded-full shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-success-500" aria-hidden="true" />
                Available
              </span>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Location */}
        <div className="flex items-center gap-1 text-xs text-warm-600 mb-1.5">
          <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
          </svg>
          <span>{location}</span>
        </div>

        {/* Name */}
        <h3 className={[
          'font-semibold text-base leading-snug mb-2 line-clamp-2 transition-colors',
          unavailable ? 'text-warm-600' : 'text-brand-950 group-hover:text-brand-500',
        ].join(' ')}>
          {name}
        </h3>

        {/* Amenities (first 3) */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {amenities.slice(0, 3).map((amenity) => (
            <span key={amenity.id} className="inline-flex items-center gap-1 text-xs text-[#6b6b6b] bg-warm-50 px-2 py-0.5 rounded-md">
              <span aria-hidden="true">{amenity.icon}</span>
              {amenity.name}
            </span>
          ))}
        </div>

        {/* Footer row */}
        <div className="flex items-center justify-between pt-3 border-t border-warm-100">
          {/* Capacity or available units info */}
          <div className="flex items-center gap-1 text-xs text-warm-600">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
            {hasDateFilter && !unavailable && availableUnitCount !== undefined ? (
              <span className="text-success-700 font-medium">
                {availableUnitCount} unit{availableUnitCount !== 1 ? 's' : ''} available
              </span>
            ) : (
              <span>Up to {maxCapacity} guests</span>
            )}
          </div>

          {/* Price */}
          <div className="text-right">
            <div className="text-xs text-warm-600">From</div>
            <div className={[
              'font-bold text-base',
              unavailable ? 'text-warm-400' : 'text-brand-500',
            ].join(' ')}>
              {formatIDR(startingPrice)}
              <span className="text-xs font-normal text-warm-600">/night</span>
            </div>
          </div>
        </div>

        {/* Unavailable CTA */}
        {unavailable && (
          <p className="text-xs text-warm-600 mt-3 text-center">
            Try different dates to check availability
          </p>
        )}
      </div>
    </Link>
  );
}
