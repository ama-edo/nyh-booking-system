/**
 * AccommodationUnitsPage — step 1 of the accommodation flow.
 *
 * Route: /accommodations/:id
 *   - Shows the property header + a list of its rooms/units (UnitSelectionList)
 *   - Selecting a room navigates to /accommodations/:id/units/:unitId (room detail),
 *     preserving search params (checkIn, checkOut, adults, children)
 */

import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useAccommodation, useAccommodationBookedRanges } from '@/hooks/useAccommodations';
import { UnitSelectionList } from '@/components/accommodations/UnitSelectionList';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { ACCOMMODATION_TYPE_LABELS } from '@/types/accommodation';

export function AccommodationUnitsPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const checkIn = searchParams.get('checkIn') ?? '';
  const checkOut = searchParams.get('checkOut') ?? '';

  const { data: accommodation, isLoading, isError, error, refetch } = useAccommodation(id);
  const { data: bookedRangesMap = {} } = useAccommodationBookedRanges(id);

  function handleSelectUnit(unitId: string) {
    const qs = searchParams.toString();
    navigate(`/accommodations/${id}/units/${unitId}${qs ? `?${qs}` : ''}`);
  }

  if (isLoading) {
    return (
      <div className="container-site py-8">
        <div className="skeleton h-4 w-48 rounded mb-6" />
        <div className="space-y-3 mb-8">
          <div className="skeleton h-8 w-2/3 md:w-1/3 rounded-lg" />
          <div className="skeleton h-4 w-1/2 rounded" />
        </div>
        <div className="space-y-4">
          <div className="skeleton h-40 rounded-2xl" />
          <div className="skeleton h-40 rounded-2xl" />
          <div className="skeleton h-40 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container-site py-16 text-center">
        <ErrorMessage
          message={error instanceof Error ? error.message : 'Failed to load accommodation details.'}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (!accommodation) {
    return (
      <div className="container-site py-16">
        <EmptyState
          title="Accommodation Not Found"
          description="The property you are looking for does not exist or has been removed."
          action={{
            label: 'Browse All Accommodations',
            onClick: () => navigate('/accommodations'),
          }}
        />
      </div>
    );
  }

  const { name, type, location, address, units } = accommodation;

  return (
    <div className="bg-warm-50/40 min-h-screen pb-24">
      <div className="container-site py-8">
        <nav aria-label="Breadcrumb" className="text-xs text-warm-600 mb-4">
          <Link to="/" className="hover:text-brand-950 transition-colors">
            Home
          </Link>
          <span className="mx-2 text-warm-300">/</span>
          <Link to="/accommodations" className="hover:text-brand-950 transition-colors">
            Accommodations
          </Link>
          <span className="mx-2 text-warm-300">/</span>
          <span className="text-brand-950 font-medium">{name}</span>
        </nav>

        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-brand-100 text-brand-800">
              {ACCOMMODATION_TYPE_LABELS[type]}
            </span>
            <span className="text-xs font-medium text-warm-600 flex items-center gap-1">
              <svg className="w-3.5 h-3.5 text-warm-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
              </svg>
              {location}
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-brand-950 tracking-tight mb-2">
            {name}
          </h1>

          {address && (
            <p className="text-xs md:text-sm text-warm-600 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-warm-400" />
              <span>{address}</span>
            </p>
          )}

          <p className="text-sm text-warm-700 mt-4">
            Choose a room below to see its details, availability and pricing.
          </p>
        </div>

        <section aria-label="Units Selection">
          {units.length > 0 ? (
            <UnitSelectionList
              accommodation={accommodation}
              checkIn={checkIn}
              checkOut={checkOut}
              onSelectUnit={handleSelectUnit}
              bookedRangesMap={bookedRangesMap}
            />
          ) : (
            <EmptyState
              title="No Rooms Available"
              description="This property has no bookable rooms at the moment."
              action={{
                label: 'Browse All Accommodations',
                onClick: () => navigate('/accommodations'),
              }}
            />
          )}
        </section>
      </div>
    </div>
  );
}
