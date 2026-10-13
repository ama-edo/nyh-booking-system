<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Booking::with(['guest', 'unit.accommodation']);

        if ($request->has('status') && $request->status && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->has('paymentStatus') && $request->paymentStatus && $request->paymentStatus !== 'all') {
            $query->where('payment_status', $request->paymentStatus);
        }

        if ($request->has('search') && $request->search) {
            $s = '%' . $request->search . '%';
            $query->where(function ($q) use ($s) {
                $q->where('booking_number', 'ilike', $s)
                  ->orWhere('accommodation_name', 'ilike', $s)
                  ->orWhere('unit_name', 'ilike', $s)
                  ->orWhereHas('guest', fn($g) => $g->where('full_name', 'ilike', $s)->orWhere('email', 'ilike', $s));
            });
        }

        if ($request->has('checkInFrom') && $request->checkInFrom) {
            $query->whereDate('check_in', '>=', $request->checkInFrom);
        }

        if ($request->has('checkInTo') && $request->checkInTo) {
            $query->whereDate('check_in', '<=', $request->checkInTo);
        }

        $bookings = $query->orderBy('created_at', 'desc')->get()->map(function ($b) {
            return [
                'id'                => $b->id,
                'bookingNumber'     => $b->booking_number,
                'guestId'           => $b->guest_id,
                'guestName'         => $b->guest?->full_name ?? 'Guest',
                'guestEmail'        => $b->guest?->email ?? '',
                'guestPhone'        => $b->guest?->phone ?? '',
                'guestCountry'      => $b->guest?->country ?? '',
                'unitId'            => $b->unit_id,
                'accommodationName' => $b->accommodation_name,
                'unitName'          => $b->unit_name,
                'checkIn'           => $b->check_in->format('Y-m-d'),
                'checkOut'          => $b->check_out->format('Y-m-d'),
                'nights'            => $b->nights,
                'adults'            => $b->adults,
                'children'          => $b->children,
                'status'            => $b->status,
                'paymentStatus'     => $b->payment_status,
                'subtotal'          => $b->subtotal,
                'tax'               => $b->tax,
                'discount'          => $b->discount,
                'additionalFees'    => $b->additional_fees,
                'grandTotal'        => $b->grand_total,
                'notes'             => $b->notes,
                'internalNotes'     => $b->internal_notes,
                'createdAt'         => $b->created_at->toISOString(),
                'updatedAt'         => $b->updated_at->toISOString(),
            ];
        });

        return response()->json(['data' => $bookings]);
    }

    public function show(string $id): JsonResponse
    {
        $b = Booking::with(['guest', 'unit.accommodation', 'payments'])->find($id);
        if (!$b) return response()->json(['message' => 'Booking not found.'], 404);

        return response()->json([
            'data' => [
                'id'                => $b->id,
                'bookingNumber'     => $b->booking_number,
                'guestId'           => $b->guest_id,
                'guestName'         => $b->guest?->full_name ?? 'Guest',
                'guestEmail'        => $b->guest?->email ?? '',
                'guestPhone'        => $b->guest?->phone ?? '',
                'guestCountry'      => $b->guest?->country ?? '',
                'unitId'            => $b->unit_id,
                'accommodationName' => $b->accommodation_name,
                'unitName'          => $b->unit_name,
                'checkIn'           => $b->check_in->format('Y-m-d'),
                'checkOut'          => $b->check_out->format('Y-m-d'),
                'nights'            => $b->nights,
                'adults'            => $b->adults,
                'children'          => $b->children,
                'status'            => $b->status,
                'paymentStatus'     => $b->payment_status,
                'subtotal'          => $b->subtotal,
                'tax'               => $b->tax,
                'discount'          => $b->discount,
                'additionalFees'    => $b->additional_fees,
                'grandTotal'        => $b->grand_total,
                'notes'             => $b->notes,
                'internalNotes'     => $b->internal_notes,
                'payments'          => $b->payments,
                'createdAt'         => $b->created_at->toISOString(),
                'updatedAt'         => $b->updated_at->toISOString(),
            ]
        ]);
    }

    public function updateStatus(Request $request, string $id): JsonResponse
    {
        $request->validate([
            'status' => ['required', 'string', 'in:pending,confirmed,checked_in,checked_out,cancelled,no_show']
        ]);

        $booking = Booking::find($id);
        if (!$booking) return response()->json(['message' => 'Booking not found.'], 404);

        $booking->update([
            'status'       => $request->status,
            'cancelled_at' => $request->status === 'cancelled' ? now() : $booking->cancelled_at,
        ]);

        return response()->json([
            'message' => 'Booking status updated successfully.',
            'status'  => $booking->status,
        ]);
    }

    public function updatePaymentStatus(Request $request, string $id): JsonResponse
    {
        $request->validate([
            'paymentStatus' => ['required', 'string', 'in:unpaid,pending,paid,partially_paid,refunded,failed']
        ]);

        $booking = Booking::find($id);
        if (!$booking) return response()->json(['message' => 'Booking not found.'], 404);

        $booking->update(['payment_status' => $request->paymentStatus]);

        return response()->json([
            'message'       => 'Payment status updated successfully.',
            'paymentStatus' => $booking->payment_status,
        ]);
    }

    public function cancel(Request $request, string $id): JsonResponse
    {
        $booking = Booking::find($id);
        if (!$booking) return response()->json(['message' => 'Booking not found.'], 404);

        $booking->update([
            'status'         => 'cancelled',
            'payment_status' => 'refunded',
            'cancelled_at'   => now(),
        ]);

        return response()->json(['message' => 'Booking cancelled and refunded successfully.']);
    }
}
