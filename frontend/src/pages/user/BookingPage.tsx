/**
 * BookingPage — Phase 2.6 (Booking Form) & 2.7 (Summary) & 2.8 (Payment)
 *
 * The unified booking reservation flow:
 *   - Receives accommodationId, unitId, checkIn, checkOut, adults, children from query params
 *   - Step 1: Guest Details (Phase 2.6) with full validation
 *   - Step 2: Review & Summary (Phase 2.7)
 *   - Step 3: Payment (Phase 2.8)
 *   - Sticky BookingSummaryCard with live pricing breakdown
 */

import { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useAccommodation } from '@/hooks/useAccommodations';
import { BookingSteps } from '@/components/booking/BookingSteps';
import {
  GuestInformationForm,
  type BookingGuestDetails,
} from '@/components/booking/GuestInformationForm';
import { BookingReviewSummary } from '@/components/booking/BookingReviewSummary';
import { BookingSummaryCard } from '@/components/booking/BookingSummaryCard';
import { PaymentGateway } from '@/components/booking/PaymentGateway';
import { createBooking } from '@/services/bookingService';
import { EmptyState } from '@/components/ui/EmptyState';

export function BookingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Extract query parameters
  const accommodationId = searchParams.get('accommodationId') ?? '';
  const unitId = searchParams.get('unitId') ?? '';
  const checkIn = searchParams.get('checkIn') ?? '';
  const checkOut = searchParams.get('checkOut') ?? '';
  const adults = parseInt(searchParams.get('adults') ?? '1', 10);
  const children = parseInt(searchParams.get('children') ?? '0', 10);

  // Fetch accommodation data
  const { data: accommodation, isLoading } = useAccommodation(accommodationId);

  // Find requested unit
  const unit = accommodation?.units.find((u) => u.id === unitId);

  // Booking Flow Steps State
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [guestDetails, setGuestDetails] = useState<BookingGuestDetails | null>(null);

  // Fallback state if critical booking parameters are missing
  const hasRequiredParams = Boolean(accommodationId && unitId && checkIn && checkOut);

  if (!isLoading && (!hasRequiredParams || !accommodation || !unit)) {
    return (
      <div className="container-site py-20">
        <EmptyState
          title="No Room Selected"
          description="Please choose an accommodation, room unit, and your stay dates before proceeding to booking."
          action={{
            label: 'Browse Accommodations',
            onClick: () => navigate('/accommodations'),
          }}
        />
      </div>
    );
  }

  if (isLoading || !accommodation || !unit) {
    return (
      <div className="container-site py-12">
        <div className="skeleton h-6 w-48 rounded mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="skeleton h-12 w-full rounded-2xl" />
            <div className="skeleton h-96 w-full rounded-3xl" />
          </div>
          <div className="skeleton h-96 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  // Link back to the selected room's detail page (preserving stay params)
  const backParams = new URLSearchParams(searchParams);
  backParams.delete('accommodationId');
  backParams.delete('unitId');
  const backQs = backParams.toString();
  const unitDetailHref = `/accommodations/${accommodation.id}/units/${unit.id}${backQs ? `?${backQs}` : ''}`;

  // Handle Step 1 (Guest Form) submission
  function handleGuestFormSubmit(data: BookingGuestDetails) {
    setGuestDetails(data);
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="bg-warm-50/50 min-h-screen py-10 pb-24">
      <div className="container-site">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs text-warm-600 mb-6">
          <Link to="/" className="hover:text-brand-950 transition-colors">
            Home
          </Link>
          <span className="mx-2 text-warm-300">/</span>
          <Link to="/accommodations" className="hover:text-brand-950 transition-colors">
            Accommodations
          </Link>
          <span className="mx-2 text-warm-300">/</span>
          <Link
            to={`/accommodations/${accommodation.id}`}
            className="hover:text-brand-950 transition-colors"
          >
            {accommodation.name}
          </Link>
          <span className="mx-2 text-warm-300">/</span>
          <Link to={unitDetailHref} className="hover:text-brand-950 transition-colors">
            {unit.name}
          </Link>
          <span className="mx-2 text-warm-300">/</span>
          <span className="text-brand-950 font-medium">Reservation</span>
        </nav>

        {/* Wizard Steps Indicator */}
        <BookingSteps currentStep={currentStep} />

        {/* 2-Column Booking Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Main Booking Area (2 Columns) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Guest Information Form (Phase 2.6) */}
            {currentStep === 1 && (
              <GuestInformationForm
                initialData={guestDetails ?? undefined}
                onSubmit={handleGuestFormSubmit}
                onBack={() => navigate(unitDetailHref)}
              />
            )}

            {/* Step 2: Review & Summary (Phase 2.7) */}
            {currentStep === 2 && guestDetails && (
              <BookingReviewSummary
                accommodation={accommodation}
                unit={unit}
                checkIn={checkIn}
                checkOut={checkOut}
                adults={adults}
                children={children}
                guestDetails={guestDetails}
                onEditGuest={() => {
                  setCurrentStep(1);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onProceedToPayment={() => {
                  setCurrentStep(3);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {/* Step 3: Payment Gateway (Phase 2.8) */}
            {currentStep === 3 && guestDetails && (
              <PaymentGateway
                accommodation={accommodation}
                unit={unit}
                checkIn={checkIn}
                checkOut={checkOut}
                guestDetails={guestDetails}
                onBack={() => {
                  setCurrentStep(2);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onPaymentSuccess={async (method) => {
                  const result = await createBooking({
                    accommodation,
                    unit,
                    checkIn,
                    checkOut,
                    adults,
                    children,
                    guestDetails,
                    paymentMethod: method,
                  });
                  navigate(`/booking/confirmation?bookingNumber=${result.booking.bookingNumber}`);
                }}
              />
            )}
          </div>

          {/* Sticky Summary Column (1 Column) */}
          <aside className="lg:col-span-1" aria-label="Booking Summary">
            <BookingSummaryCard
              accommodation={accommodation}
              unit={unit}
              checkIn={checkIn}
              checkOut={checkOut}
              adults={adults}
              children={children}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
