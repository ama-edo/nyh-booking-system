/**
 * AccommodationDetailPage — Phase 2.4, 2.5 & 4.5
 *
 * Route: /accommodations/:id/units/:unitId
 *   Step 2 of the accommodation flow — shows the detail of the room/unit the
 *   user selected on AccommodationUnitsPage (/accommodations/:id).
 */

import { useMemo } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useAccommodation, useAccommodationBookedRanges } from '@/hooks/useAccommodations';
import { AccommodationGallery } from '@/components/accommodations/AccommodationGallery';
import { AvailabilityCalendar } from '@/components/accommodations/AvailabilityCalendar';
import { BookingSidebar } from '@/components/accommodations/BookingSidebar';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { ACCOMMODATION_TYPE_LABELS } from '@/types/accommodation';
import { isRangeAvailable } from '@/utils/availability';
import { formatIDR } from '@/utils/currency';

export function AccommodationDetailPage() {
  const { id, unitId } = useParams<{ id: string; unitId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // URL search params state
  const checkIn = searchParams.get('checkIn') ?? '';
  const checkOut = searchParams.get('checkOut') ?? '';
  const adults = parseInt(searchParams.get('adults') ?? '1', 10);
  const children = parseInt(searchParams.get('children') ?? '0', 10);

  // Fetch accommodation data + booked ranges from API
  const { data: accommodation, isLoading, isError, error, refetch } = useAccommodation(id);
  const { data: bookedRangesMap = {} } = useAccommodationBookedRanges(id);

  // Selected unit comes from the route param
  const selectedUnit = useMemo(
    () => accommodation?.units.find((u) => u.id === unitId),
    [accommodation, unitId],
  );

  const queryString = searchParams.toString();
  const unitsListHref = `/accommodations/${id}${queryString ? `?${queryString}` : ''}`;

  function handleSwitchUnit(newUnitId: string) {
    if (newUnitId === unitId) return;
    navigate(`/accommodations/${id}/units/${newUnitId}${queryString ? `?${queryString}` : ''}`, {
      replace: true,
    });
  }

  function handleDateChange(newCheckIn: string, newCheckOut: string) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (newCheckIn) next.set('checkIn', newCheckIn);
      else next.delete('checkIn');
      if (newCheckOut) next.set('checkOut', newCheckOut);
      else next.delete('checkOut');
      return next;
    });
  }

  function handleGuestsChange(newAdults: number, newChildren: number) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (newAdults > 1) next.set('adults', String(newAdults));
      else next.delete('adults');
      if (newChildren > 0) next.set('children', String(newChildren));
      else next.delete('children');
      return next;
    });
  }

  const isSelectedUnitAvailable = useMemo(() => {
    if (!selectedUnit) return false;
    if (!checkIn || !checkOut) return true;
    return isRangeAvailable(bookedRangesMap[selectedUnit.id], checkIn, checkOut);
  }, [selectedUnit, checkIn, checkOut, bookedRangesMap]);

  if (isLoading) {
    return (
      <div className="container-site py-8">
        <div className="skeleton h-4 w-48 rounded mb-6" />
        <div className="space-y-3 mb-6">
          <div className="skeleton h-8 w-2/3 md:w-1/3 rounded-lg" />
          <div className="skeleton h-4 w-1/2 rounded" />
        </div>
        <div className="aspect-video md:aspect-21/9 skeleton rounded-3xl mb-10" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-6">
            <div className="skeleton h-24 rounded-2xl" />
            <div className="skeleton h-40 rounded-2xl" />
            <div className="skeleton h-60 rounded-2xl" />
          </div>
          <div className="skeleton h-96 rounded-3xl" />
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

  if (!selectedUnit) {
    return (
      <div className="container-site py-16">
        <EmptyState
          title="Room Not Found"
          description="The room you are looking for does not exist in this property."
          action={{
            label: 'Choose Another Room',
            onClick: () => navigate(unitsListHref),
          }}
        />
      </div>
    );
  }

  const { name, location, address, description, amenities, images } = accommodation;
  const unitImages = selectedUnit.images.length > 0 ? selectedUnit.images : images;

  // Merge unit amenities with property amenities (unit first, no duplicates)
  const allAmenities = [
    ...selectedUnit.amenities,
    ...amenities.filter((a) => !selectedUnit.amenities.some((ua) => ua.id === a.id)),
  ];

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
          <Link to={unitsListHref} className="hover:text-brand-950 transition-colors">
            {name}
          </Link>
          <span className="mx-2 text-warm-300">/</span>
          <span className="text-brand-950 font-medium">{selectedUnit.name}</span>
        </nav>

        <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-brand-100 text-brand-800">
                {ACCOMMODATION_TYPE_LABELS[selectedUnit.type]}
              </span>
              <span className="text-xs font-medium text-warm-600 flex items-center gap-1">
                <svg className="w-3.5 h-3.5 text-warm-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                </svg>
                {location}
              </span>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-brand-950 tracking-tight mb-1">
              {selectedUnit.name}
            </h1>
            <p className="text-sm md:text-base text-warm-700 font-medium mb-1">{name}</p>

            {address && (
              <p className="text-xs md:text-sm text-warm-600 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-warm-400" />
                <span>{address}</span>
              </p>
            )}
          </div>

          <Link
            to={unitsListHref}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-800 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
            Change room
          </Link>
        </div>

        <section aria-label="Photo Gallery" className="mb-10">
          <AccommodationGallery key={selectedUnit.id} name={selectedUnit.name} images={unitImages} />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
          <div className="lg:col-span-2 space-y-10">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 bg-white rounded-2xl border divide-warm-200 shadow-xs text-center">
              <div>
                <div className="text-xs text-warm-500 mb-0.5">Room Type</div>
                <div className="text-sm font-bold text-brand-950">{ACCOMMODATION_TYPE_LABELS[selectedUnit.type]}</div>
              </div>
              <div>
                <div className="text-xs text-warm-500 mb-0.5">Max Guests</div>
                <div className="text-sm font-bold text-brand-950">
                  Up to {selectedUnit.capacity} Guest{selectedUnit.capacity !== 1 ? 's' : ''}
                </div>
              </div>
              <div>
                <div className="text-xs text-warm-500 mb-0.5">Rate per Night</div>
                <div className="text-sm font-bold text-brand-950">{formatIDR(selectedUnit.pricePerNight)}</div>
              </div>
              <div>
                <div className="text-xs text-warm-500 mb-0.5">Timezone</div>
                <div className="text-sm font-bold text-brand-950">WITA (UTC+8)</div>
              </div>
            </div>

            {selectedUnit.description && (
              <section aria-labelledby="unit-desc-heading" className="bg-white p-6 rounded-2xl border divide-warm-200 shadow-xs">
                <h2 id="unit-desc-heading" className="text-xl font-bold text-brand-950 mb-3">
                  About this room
                </h2>
                <p className="text-warm-700 text-sm md:text-base leading-relaxed whitespace-pre-line">
                  {selectedUnit.description}
                </p>
              </section>
            )}

            <section aria-labelledby="desc-heading" className="bg-white p-6 rounded-2xl border divide-warm-200 shadow-xs">
              <h2 id="desc-heading" className="text-xl font-bold text-brand-950 mb-3">
                About {name}
              </h2>
              <p className="text-warm-700 text-sm md:text-base leading-relaxed whitespace-pre-line">
                {description}
              </p>
            </section>

            {allAmenities.length > 0 && (
              <section aria-labelledby="amenities-heading" className="bg-white p-6 rounded-2xl border divide-warm-200 shadow-xs">
                <h2 id="amenities-heading" className="text-xl font-bold text-brand-950 mb-4">
                  Amenities &amp; Features
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {allAmenities.map((amenity) => (
                    <div
                      key={amenity.id}
                      className="flex items-center gap-2.5 p-3 rounded-xl bg-warm-50/70 border border-warm-100"
                    >
                      <span className="text-lg" aria-hidden="true">
                        {amenity.icon}
                      </span>
                      <span className="text-sm font-medium text-brand-950">{amenity.name}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section id="availability-calendar" aria-label="Availability Calendar">
              <AvailabilityCalendar
                accommodation={accommodation}
                selectedUnitId={selectedUnit.id}
                onSelectUnit={handleSwitchUnit}
                checkIn={checkIn}
                checkOut={checkOut}
                onSelectRange={(newIn, newOut) => handleDateChange(newIn, newOut)}
                bookedRangesMap={bookedRangesMap}
              />
            </section>

            <section aria-labelledby="policies-heading" className="bg-white p-6 rounded-2xl border divide-warm-200 shadow-xs">
              <h2 id="policies-heading" className="text-xl font-bold text-brand-950 mb-4">
                Stay Policies &amp; Important Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-xl bg-warm-50/60 border border-warm-100 space-y-1">
                  <div className="font-semibold text-brand-950 flex items-center gap-2">
                    <span>🕒</span> Check-In / Check-Out
                  </div>
                  <p className="text-xs text-warm-600">
                    Check-in: <strong>from 14:00 WITA</strong>
                    <br />
                    Check-out: <strong>before 12:00 WITA</strong>
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-warm-50/60 border border-warm-100 space-y-1">
                  <div className="font-semibold text-brand-950 flex items-center gap-2">
                    <span>🛡️</span> Booking &amp; Cancellation
                  </div>
                  <p className="text-xs text-warm-600">
                    Flexible cancellation policy. Confirmed bookings can be managed or cancelled
                    via the My Booking portal.
                  </p>
                </div>
              </div>
            </section>
          </div>

          <aside aria-label="Reservation Summary" className="lg:col-span-1">
            <BookingSidebar
              accommodation={accommodation}
              selectedUnit={selectedUnit}
              checkIn={checkIn}
              checkOut={checkOut}
              adults={adults}
              children={children}
              onDateChange={handleDateChange}
              onGuestsChange={handleGuestsChange}
              isAvailable={isSelectedUnitAvailable}
              bookedRangesMap={bookedRangesMap}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
