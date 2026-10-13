<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AccommodationUnit;
use App\Models\Booking;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class UnitController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $today = Carbon::today('Asia/Makassar')->format('Y-m-d');
        $query = AccommodationUnit::with('accommodation');

        if ($request->has('accommodationId') && $request->accommodationId) {
            $query->where('accommodation_id', $request->accommodationId);
        }

        if ($request->has('type') && $request->type) {
            $query->where('type', $request->type);
        }

        if ($request->has('status') && $request->status) {
            $query->where('status', $request->status);
        }

        $units = $query->orderBy('name')->get();

        // Get currently active bookings today
        $activeBookings = Booking::with('guest')
            ->where('status', 'checked_in')
            ->where('check_in', '<=', $today)
            ->where('check_out', '>', $today)
            ->get()
            ->keyBy('unit_id');

        $data = $units->map(function ($unit) use ($activeBookings) {
            $currBooking = $activeBookings->get($unit->id);
            $isOccupied = $currBooking !== null;

            return [
                'id'                => $unit->id,
                'name'              => $unit->name,
                'description'       => $unit->description,
                'type'              => $unit->type,
                'capacity'          => $unit->capacity,
                'pricePerNight'     => $unit->price_per_night,
                'status'            => $unit->status,
                'images'            => $unit->images ?? [],
                'amenities'         => $unit->amenities ?? [],
                'accommodationId'   => $unit->accommodation_id,
                'accommodationName' => $unit->accommodation?->name ?? 'Property',
                'isOccupied'        => $isOccupied,
                'currentBooking'    => $currBooking ? [
                    'id'            => $currBooking->id,
                    'bookingNumber' => $currBooking->booking_number,
                    'guestName'     => $currBooking->guest?->full_name ?? 'Guest',
                    'checkIn'       => $currBooking->check_in->format('Y-m-d'),
                    'checkOut'      => $currBooking->check_out->format('Y-m-d'),
                ] : null,
            ];
        });

        return response()->json(['data' => $data]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'accommodationId' => ['required', 'string', 'exists:accommodations,id'],
            'name'            => ['required', 'string', 'max:255'],
            'type'            => ['required', 'string', 'in:private_room,villa,dormitory'],
            'capacity'        => ['required', 'integer', 'min:1'],
            'pricePerNight'   => ['required', 'integer', 'min:0'],
            'status'          => ['nullable', 'string', 'in:active,inactive,maintenance'],
            'description'     => ['nullable', 'string'],
            'images'          => ['nullable', 'array'],
            'amenities'       => ['nullable', 'array'],
        ]);

        $unit = AccommodationUnit::create([
            'id'               => 'unit-' . Str::slug($validated['name']) . '-' . rand(100, 999),
            'accommodation_id' => $validated['accommodationId'],
            'name'             => $validated['name'],
            'type'             => $validated['type'],
            'capacity'         => $validated['capacity'],
            'price_per_night'  => $validated['pricePerNight'],
            'status'           => $validated['status'] ?? 'active',
            'description'      => $validated['description'] ?? null,
            'images'           => $validated['images'] ?? [],
            'amenities'        => $validated['amenities'] ?? [],
        ]);

        return response()->json(['data' => $unit, 'message' => 'Unit created successfully.'], 201);
    }

    public function show(string $id): JsonResponse
    {
        $unit = AccommodationUnit::with(['accommodation', 'bookings.guest'])->find($id);
        if (!$unit) {
            return response()->json(['message' => 'Unit not found.'], 404);
        }
        return response()->json(['data' => $unit]);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $unit = AccommodationUnit::find($id);
        if (!$unit) {
            return response()->json(['message' => 'Unit not found.'], 404);
        }

        $validated = $request->validate([
            'name'          => ['sometimes', 'string', 'max:255'],
            'type'          => ['sometimes', 'string', 'in:private_room,villa,dormitory'],
            'capacity'      => ['sometimes', 'integer', 'min:1'],
            'pricePerNight' => ['sometimes', 'integer', 'min:0'],
            'status'        => ['sometimes', 'string', 'in:active,inactive,maintenance'],
            'description'   => ['nullable', 'string'],
        ]);

        if (isset($validated['pricePerNight'])) {
            $validated['price_per_night'] = $validated['pricePerNight'];
            unset($validated['pricePerNight']);
        }

        $unit->update($validated);
        $unit->load('accommodation');

        $formatted = [
            'id'                => $unit->id,
            'name'              => $unit->name,
            'description'       => $unit->description,
            'type'              => $unit->type,
            'capacity'          => $unit->capacity,
            'pricePerNight'     => $unit->price_per_night,
            'status'            => $unit->status,
            'images'            => $unit->images ?? [],
            'amenities'         => $unit->amenities ?? [],
            'accommodationId'   => $unit->accommodation_id,
            'accommodationName' => $unit->accommodation?->name ?? 'Property',
        ];

        return response()->json(['data' => $formatted, 'message' => 'Unit updated successfully.']);
    }

    public function updateStatus(Request $request, string $id): JsonResponse
    {
        $request->validate(['status' => ['required', 'string', 'in:active,inactive,maintenance']]);
        $unit = AccommodationUnit::find($id);
        if (!$unit) return response()->json(['message' => 'Unit not found.'], 404);

        $unit->update(['status' => $request->status]);
        return response()->json(['message' => 'Unit status updated.', 'status' => $unit->status]);
    }

    public function updatePrice(Request $request, string $id): JsonResponse
    {
        $request->validate(['pricePerNight' => ['required', 'integer', 'min:0']]);
        $unit = AccommodationUnit::find($id);
        if (!$unit) return response()->json(['message' => 'Unit not found.'], 404);

        $unit->update(['price_per_night' => $request->pricePerNight]);
        return response()->json(['message' => 'Unit price updated.', 'pricePerNight' => $unit->price_per_night]);
    }

    public function destroy(string $id): JsonResponse
    {
        $unit = AccommodationUnit::find($id);
        if (!$unit) return response()->json(['message' => 'Unit not found.'], 404);
        $unit->delete();
        return response()->json(['message' => 'Unit deleted successfully.']);
    }
}
