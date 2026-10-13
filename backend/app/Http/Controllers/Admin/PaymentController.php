<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Payment::with('booking.guest');

        if ($request->has('status') && $request->status && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->has('method') && $request->method && $request->method !== 'all') {
            $query->where('method', $request->method);
        }

        if ($request->has('search') && $request->search) {
            $s = '%' . $request->search . '%';
            $query->where(function ($q) use ($s) {
                $q->where('transaction_id', 'ilike', $s)
                  ->orWhereHas('booking', fn($b) => $b->where('booking_number', 'ilike', $s)->orWhereHas('guest', fn($g) => $g->where('full_name', 'ilike', $s)));
            });
        }

        $payments = $query->orderBy('created_at', 'desc')->get()->map(function ($p) {
            $b = $p->booking;
            $g = $b?->guest;

            return [
                'id'                => $p->id,
                'transactionId'     => $p->transaction_id ?? 'N/A',
                'bookingId'         => $p->booking_id,
                'bookingNumber'     => $b?->booking_number ?? 'N/A',
                'guestId'           => $g?->id ?? '',
                'guestName'         => $g?->full_name ?? 'Guest',
                'guestEmail'        => $g?->email ?? '',
                'accommodationName' => $b?->accommodation_name ?? '',
                'unitName'          => $b?->unit_name ?? '',
                'amount'            => $p->amount,
                'method'            => $p->method,
                'status'            => $p->status,
                'paidAt'            => $p->paid_at?->toISOString(),
                'createdAt'         => $p->created_at->toISOString(),
                'notes'             => $p->notes,
            ];
        });

        return response()->json(['data' => $payments]);
    }

    public function show(string $id): JsonResponse
    {
        $p = Payment::with('booking.guest')->find($id);
        if (!$p) return response()->json(['message' => 'Payment record not found.'], 404);
        return response()->json(['data' => $p]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'bookingId' => ['required', 'string', 'exists:bookings,id'],
            'amount'    => ['required', 'integer', 'min:1'],
            'method'    => ['required', 'string', 'in:bank_transfer,credit_card,debit_card,e_wallet,cash,other'],
            'status'    => ['required', 'string', 'in:paid,pending'],
            'notes'     => ['nullable', 'string'],
        ]);

        $booking = Booking::find($validated['bookingId']);

        $payment = Payment::create([
            'id'             => 'pay-' . Str::uuid(),
            'booking_id'     => $validated['bookingId'],
            'amount'         => $validated['amount'],
            'method'         => $validated['method'],
            'status'         => $validated['status'],
            'transaction_id' => 'MAN-' . now()->format('YmdHis') . '-' . rand(100, 999),
            'paid_at'        => $validated['status'] === 'paid' ? now() : null,
            'notes'          => $validated['notes'] ?? null,
        ]);

        if ($validated['status'] === 'paid') {
            $booking->update(['payment_status' => 'paid']);
        }

        return response()->json(['data' => $payment, 'message' => 'Payment recorded successfully.'], 201);
    }

    public function updateStatus(Request $request, string $id): JsonResponse
    {
        $request->validate([
            'status' => ['required', 'string', 'in:unpaid,pending,paid,partially_paid,refunded,failed']
        ]);

        $payment = Payment::with('booking')->find($id);
        if (!$payment) return response()->json(['message' => 'Payment record not found.'], 404);

        $payment->update([
            'status'  => $request->status,
            'paid_at' => $request->status === 'paid' ? now() : $payment->paid_at,
        ]);

        // Synchronize with booking payment status
        if ($payment->booking) {
            $payment->booking->update(['payment_status' => $request->status]);
        }

        return response()->json([
            'message' => 'Payment status updated successfully.',
            'status'  => $payment->status,
        ]);
    }
}
