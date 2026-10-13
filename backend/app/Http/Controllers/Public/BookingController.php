<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\AccommodationUnit;
use App\Models\Booking;
use App\Models\Guest;
use App\Models\Payment;
use App\Models\Promotion;
use App\Models\PromotionUsage;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class BookingController extends Controller
{
    /**
     * Create a new booking with atomic transaction and double-booking prevention.
     * POST /api/bookings
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'unitId'                => ['required', 'string', 'exists:accommodation_units,id'],
            'checkIn'               => ['required', 'date_format:Y-m-d'],
            'checkOut'              => ['required', 'date_format:Y-m-d', 'after:checkIn'],
            'adults'                => ['required', 'integer', 'min:1'],
            'children'              => ['nullable', 'integer', 'min:0'],
            'guestDetails.fullName' => ['required', 'string', 'max:255'],
            'guestDetails.email'    => ['required', 'email', 'max:255'],
            'guestDetails.phone'    => ['required', 'string', 'max:50'],
            'guestDetails.country'  => ['nullable', 'string', 'max:100'],
            'guestDetails.specialRequests' => ['nullable', 'string'],
            'guestDetails.estimatedArrival' => ['nullable', 'string'],
            'paymentMethod'         => ['required', 'string', 'in:bank_transfer,credit_card,debit_card,e_wallet,cash,other'],
            'promoCode'             => ['nullable', 'string'],
        ]);

        $unitId   = $validated['unitId'];
        $checkIn  = $validated['checkIn'];
        $checkOut = $validated['checkOut'];
        $adults   = (int) $validated['adults'];
        $children = (int) ($validated['children'] ?? 0);
        $totalGuests = $adults + $children;

        $guestInfo = $validated['guestDetails'];

        $result = DB::transaction(function () use (
            $unitId, $checkIn, $checkOut, $adults, $children, $totalGuests, $guestInfo, $validated
        ) {
            // 1. Lock the unit for atomic concurrency check
            $unit = AccommodationUnit::with('accommodation')->lockForUpdate()->find($unitId);

            if ($unit->status !== 'active') {
                return response()->json(['message' => 'The selected unit is currently not available for booking.'], 422);
            }

            if ($unit->capacity < $totalGuests) {
                return response()->json(['message' => "The selected unit only accommodates up to {$unit->capacity} guests."], 422);
            }

            // 2. Strict double-booking check within transaction
            $hasOverlap = Booking::where('unit_id', $unitId)
                ->whereNotIn('status', ['cancelled'])
                ->where('check_in', '<', $checkOut)
                ->where('check_out', '>', $checkIn)
                ->lockForUpdate()
                ->exists();

            if ($hasOverlap) {
                return response()->json([
                    'message' => 'The unit was just booked for the selected dates by another guest. Please choose other dates or units.'
                ], 409);
            }

            // 3. Authoritative Pricing Calculation
            $nights = (int) Carbon::parse($checkIn)->diffInDays(Carbon::parse($checkOut));
            $subtotal = $unit->price_per_night * $nights;
            $discount = 0;
            $promotion = null;

            if (!empty($validated['promoCode'])) {
                $code = strtoupper(trim($validated['promoCode']));
                $promo = Promotion::lockForUpdate()->where('code', $code)->first();

                if ($promo && $promo->isValidForAmount($subtotal)) {
                    $discount = $promo->calculateDiscount($subtotal);
                    $promotion = $promo;
                    $promo->increment('usage_count');
                }
            }

            // Exclusive 11% Tax
            $taxableAmount = max(0, $subtotal - $discount);
            $tax = (int) round($taxableAmount * 0.11);
            $grandTotal = $subtotal - $discount + $tax;

            // 4. Find or Create Guest record
            $guest = Guest::firstOrCreate(
                ['email' => strtolower(trim($guestInfo['email']))],
                [
                    'id'        => 'guest-' . Str::uuid(),
                    'full_name' => $guestInfo['fullName'],
                    'phone'     => $guestInfo['phone'],
                    'country'   => $guestInfo['country'] ?? 'Indonesia',
                    'notes'     => $guestInfo['specialRequests'] ?? null,
                ]
            );

            // 5. Generate Booking Reference: NYH-YYYYMM-XXXXX
            $yearMonth = Carbon::now()->format('Ym');
            $randomPart = strtoupper(Str::random(5));
            $bookingNumber = "NYH-{$yearMonth}-{$randomPart}";

            // 6. Create Booking
            $bookingId = 'bk-' . Str::uuid();
            $booking = Booking::create([
                'id'                 => $bookingId,
                'booking_number'     => $bookingNumber,
                'guest_id'           => $guest->id,
                'unit_id'            => $unit->id,
                'accommodation_name' => $unit->accommodation->name,
                'unit_name'          => $unit->name,
                'check_in'           => $checkIn,
                'check_out'          => $checkOut,
                'nights'             => $nights,
                'adults'             => $adults,
                'children'           => $children,
                'status'             => 'confirmed',
                'payment_status'     => 'paid',
                'subtotal'           => $subtotal,
                'tax'                => $tax,
                'discount'           => $discount,
                'additional_fees'    => 0,
                'grand_total'        => $grandTotal,
                'promotion_id'       => $promotion?->id,
                'notes'              => $guestInfo['specialRequests'] ?? null,
            ]);

            // 7. Record Promotion Usage if applied
            if ($promotion) {
                PromotionUsage::create([
                    'promotion_id'     => $promotion->id,
                    'booking_id'       => $booking->id,
                    'guest_id'         => $guest->id,
                    'discount_applied' => $discount,
                    'used_at'          => now(),
                ]);
            }

            // 8. Create Payment Record
            $payment = Payment::create([
                'id'             => 'pay-' . Str::uuid(),
                'booking_id'     => $booking->id,
                'amount'         => $grandTotal,
                'method'         => $validated['paymentMethod'],
                'status'         => 'paid',
                'transaction_id' => 'TRX-' . Carbon::now()->format('YmdHis') . '-' . rand(100, 999),
                'paid_at'        => now(),
            ]);

            return [
                'booking' => [
                    'id'                   => $booking->id,
                    'bookingNumber'        => $booking->booking_number,
                    'guestId'              => $guest->id,
                    'unitId'               => $unit->id,
                    'accommodationName'    => $booking->accommodation_name,
                    'unitName'             => $booking->unit_name,
                    'accommodationAddress' => $unit->accommodation->address,
                    'accommodationLocation'=> $unit->accommodation->location,
                    'guestFullName'        => $guest->full_name,
                    'guestEmail'           => $guest->email,
                    'guestPhone'           => $guest->phone,
                    'guestCountry'         => $guest->country,
                    'checkIn'              => $booking->check_in->format('Y-m-d'),
                    'checkOut'             => $booking->check_out->format('Y-m-d'),
                    'nights'               => $booking->nights,
                    'adults'               => $booking->adults,
                    'children'             => $booking->children,
                    'status'               => $booking->status,
                    'paymentStatus'        => $booking->payment_status,
                    'subtotal'             => $booking->subtotal,
                    'tax'                  => $booking->tax,
                    'discount'             => $booking->discount,
                    'additionalFees'       => $booking->additional_fees,
                    'grandTotal'           => $booking->grand_total,
                    'notes'                => $booking->notes,
                    'createdAt'            => $booking->created_at->toISOString(),
                    'updatedAt'            => $booking->updated_at->toISOString(),
                ],
                'payment' => [
                    'id'            => $payment->id,
                    'bookingId'     => $payment->booking_id,
                    'amount'        => $payment->amount,
                    'method'        => $payment->method,
                    'status'        => $payment->status,
                    'transactionId' => $payment->transaction_id,
                    'paidAt'        => $payment->paid_at?->toISOString(),
                ],
                'guest' => [
                    'id'        => $guest->id,
                    'fullName'  => $guest->full_name,
                    'email'     => $guest->email,
                    'phone'     => $guest->phone,
                    'country'   => $guest->country,
                ]
            ];
        });

        if ($result instanceof JsonResponse) {
            return $result;
        }

        return response()->json([
            'data'    => $result,
            'message' => 'Reservation confirmed successfully.'
        ], 201);
    }

    /**
     * Lookup a booking by bookingNumber or ID (for Confirmation and MyBooking).
     * GET /api/bookings/{bookingReference}
     */
    public function show(string $bookingReference): JsonResponse
    {
        $booking = Booking::with(['guest', 'unit.accommodation', 'payments'])
            ->where('booking_number', $bookingReference)
            ->orWhere('id', $bookingReference)
            ->first();

        if (!$booking) {
            return response()->json(['message' => 'Booking not found.'], 404);
        }

        $unit = $booking->unit;
        $guest = $booking->guest;

        return response()->json([
            'data' => [
                'id'                   => $booking->id,
                'bookingNumber'        => $booking->booking_number,
                'guestId'              => $booking->guest_id,
                'unitId'               => $booking->unit_id,
                'accommodationName'    => $booking->accommodation_name,
                'unitName'             => $booking->unit_name,
                'accommodationAddress' => $unit?->accommodation?->address,
                'accommodationLocation'=> $unit?->accommodation?->location,
                'guestFullName'        => $guest?->full_name,
                'guestEmail'           => $guest?->email,
                'guestPhone'           => $guest?->phone,
                'guestCountry'         => $guest?->country,
                'checkIn'              => $booking->check_in->format('Y-m-d'),
                'checkOut'             => $booking->check_out->format('Y-m-d'),
                'nights'               => $booking->nights,
                'adults'               => $booking->adults,
                'children'             => $booking->children,
                'status'               => $booking->status,
                'paymentStatus'        => $booking->payment_status,
                'subtotal'             => $booking->subtotal,
                'tax'                  => $booking->tax,
                'discount'             => $booking->discount,
                'additionalFees'       => $booking->additional_fees,
                'grandTotal'           => $booking->grand_total,
                'notes'                => $booking->notes,
                'createdAt'            => $booking->created_at->toISOString(),
                'updatedAt'            => $booking->updated_at->toISOString(),
            ]
        ]);
    }

    /**
     * Cancel booking by guest.
     * POST /api/bookings/{bookingReference}/cancel
     */
    public function cancel(string $bookingReference): JsonResponse
    {
        $booking = Booking::where('booking_number', $bookingReference)
            ->orWhere('id', $bookingReference)
            ->first();

        if (!$booking) {
            return response()->json(['message' => 'Booking not found.'], 404);
        }

        if ($booking->status === 'cancelled') {
            return response()->json(['message' => 'Booking is already cancelled.'], 400);
        }

        if (in_array($booking->status, ['checked_in', 'checked_out'])) {
            return response()->json(['message' => 'Cannot cancel an active or completed stay.'], 400);
        }

        $booking->update([
            'status'         => 'cancelled',
            'payment_status' => 'refunded',
            'cancelled_at'   => now(),
        ]);

        return response()->json([
            'message' => 'Booking cancelled successfully.',
            'status'  => 'cancelled',
        ]);
    }
}
