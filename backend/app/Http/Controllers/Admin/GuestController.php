<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Guest;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class GuestController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $today = Carbon::today('Asia/Makassar')->format('Y-m-d');
        $query = Guest::with('bookings');

        if ($request->has('search') && $request->search) {
            $s = '%' . $request->search . '%';
            $query->where(fn($q) => $q->where('full_name', 'ilike', $s)->orWhere('email', 'ilike', $s)->orWhere('phone', 'ilike', $s));
        }

        if ($request->has('country') && $request->country) {
            $query->where('country', $request->country);
        }

        $guests = $query->orderBy('created_at', 'desc')->get()->map(function ($g) use ($today) {
            $bookings = $g->bookings;
            $completedStays = $bookings->where('status', 'checked_out')->count();
            $totalSpend = (int) $bookings->where('status', '!=', 'cancelled')->sum('grand_total');

            // Stay status: in_house, upcoming, past, none
            $hasInHouse = $bookings->where('status', 'checked_in')->isNotEmpty();
            $hasUpcoming = $bookings->where('status', 'confirmed')->where('check_in', '>=', $today)->isNotEmpty();

            $stayStatus = 'past';
            if ($hasInHouse) $stayStatus = 'in_house';
            elseif ($hasUpcoming) $stayStatus = 'upcoming';
            elseif ($bookings->isEmpty()) $stayStatus = 'none';

            return [
                'id'             => $g->id,
                'fullName'       => $g->full_name,
                'email'          => $g->email,
                'phone'          => $g->phone,
                'country'        => $g->country,
                'notes'          => $g->notes,
                'totalBookings'  => $bookings->count(),
                'completedStays' => $completedStays,
                'totalSpend'     => $totalSpend,
                'stayStatus'     => $stayStatus,
                'createdAt'      => $g->created_at->toISOString(),
            ];
        });

        return response()->json(['data' => $guests]);
    }

    public function show(string $id): JsonResponse
    {
        $guest = Guest::with('bookings.payments')->find($id);
        if (!$guest) return response()->json(['message' => 'Guest not found.'], 404);

        return response()->json([
            'data' => [
                'id'       => $guest->id,
                'fullName' => $guest->full_name,
                'email'    => $guest->email,
                'phone'    => $guest->phone,
                'country'  => $guest->country,
                'notes'    => $guest->notes,
                'bookings' => $guest->bookings->map(fn($b) => [
                    'id'                => $b->id,
                    'bookingNumber'     => $b->booking_number,
                    'accommodationName' => $b->accommodation_name,
                    'unitName'          => $b->unit_name,
                    'checkIn'           => $b->check_in->format('Y-m-d'),
                    'checkOut'          => $b->check_out->format('Y-m-d'),
                    'status'            => $b->status,
                    'paymentStatus'     => $b->payment_status,
                    'grandTotal'        => $b->grand_total,
                    'createdAt'         => $b->created_at->toISOString(),
                ]),
            ]
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'fullName' => ['required', 'string', 'max:255'],
            'email'    => ['required', 'email', 'unique:guests,email'],
            'phone'    => ['required', 'string', 'max:50'],
            'country'  => ['nullable', 'string', 'max:100'],
            'notes'    => ['nullable', 'string'],
        ]);

        $guest = Guest::create([
            'id'        => 'guest-' . Str::uuid(),
            'full_name' => $validated['fullName'],
            'email'     => strtolower(trim($validated['email'])),
            'phone'     => $validated['phone'],
            'country'   => $validated['country'] ?? 'Indonesia',
            'notes'     => $validated['notes'] ?? null,
        ]);

        return response()->json(['data' => $guest, 'message' => 'Guest registered successfully.'], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $guest = Guest::find($id);
        if (!$guest) return response()->json(['message' => 'Guest not found.'], 404);

        $validated = $request->validate([
            'fullName' => ['sometimes', 'string', 'max:255'],
            'phone'    => ['sometimes', 'string', 'max:50'],
            'country'  => ['nullable', 'string', 'max:100'],
            'notes'    => ['nullable', 'string'],
        ]);

        if (isset($validated['fullName'])) {
            $validated['full_name'] = $validated['fullName'];
            unset($validated['fullName']);
        }

        $guest->update($validated);
        return response()->json(['data' => $guest, 'message' => 'Guest updated successfully.']);
    }
}
