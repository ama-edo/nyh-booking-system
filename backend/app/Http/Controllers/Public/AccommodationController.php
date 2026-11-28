<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Accommodation;
use App\Models\Booking;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AccommodationController extends Controller
{
    /**
     * List all active accommodations with their active units.
     * GET /api/accommodations
     */
    public function index(Request $request): JsonResponse
    {
        $query = Accommodation::where('status', 'active')
            ->with(['units' => function ($q) {
                $q->where('status', 'active');
            }]);

        if ($request->has('type') && $request->type) {
            $query->where('type', $request->type);
        }

        $accommodations = $query->get()->map(function (Accommodation $acc) {
            return $this->formatAccommodation($acc);
        });

        return response()->json(['data' => $accommodations]);
    }

    /**
     * Get single accommodation details with all units.
     * GET /api/accommodations/{id}
     */
    public function show(string $id): JsonResponse
    {
        $acc = Accommodation::with([
            'units' => function ($query) {
                $query->orderby('id', 'asc');
            }
        ])->find($id);

        if (!$acc) {
            return response()->json(['message' => 'Accommodation not found.'], 404);
        }

        return response()->json(['data' => $this->formatAccommodation($acc)]);
    }

    /**
     * Booked (occupancy-blocking) date ranges for every unit of an accommodation.
     * Used by the public availability calendar. Exposes NO guest data.
     * GET /api/accommodations/{id}/booked-ranges
     *
     * Response: { data: { [unitId]: [{ checkIn, checkOut }] } }
     */
    public function bookedRanges(string $id): JsonResponse
    {
        $acc = Accommodation::with('units:id,accommodation_id')->find($id);

        if (!$acc) {
            return response()->json(['message' => 'Accommodation not found.'], 404);
        }

        $unitIds = $acc->units->pluck('id');

        $ranges = Booking::whereIn('unit_id', $unitIds)
            ->whereNotIn('status', ['cancelled'])
            ->whereDate('check_out', '>=', Carbon::today())
            ->orderBy('check_in')
            ->get(['unit_id', 'check_in', 'check_out']);

        $result = [];
        foreach ($unitIds as $unitId) {
            $result[$unitId] = [];
        }
        foreach ($ranges as $b) {
            $result[$b->unit_id][] = [
                'checkIn'  => $b->check_in->format('Y-m-d'),
                'checkOut' => $b->check_out->format('Y-m-d'),
            ];
        }

        return response()->json(['data' => (object) $result]);
    }

    private function formatAccommodation(Accommodation $acc): array
    {
        $units = $acc->units->map(function ($u) {
            return [
                'id'              => $u->id,
                'name'            => $u->name,
                'description'     => $u->description,
                'type'            => $u->type,
                'capacity'        => $u->capacity,
                'pricePerNight'   => $u->price_per_night,
                'status'          => $u->status,
                'images'          => $u->images ?? [],
                'amenities'       => $u->amenities ?? [],
                'accommodationId' => $u->accommodation_id,
            ];
        });

        $startingPrice = $units->isNotEmpty()
            ? (int) $units->min('pricePerNight')
            : $acc->starting_price;

        return [
            'id'            => $acc->id,
            'name'          => $acc->name,
            'description'   => $acc->description,
            'type'          => $acc->type,
            'location'      => $acc->location,
            'address'       => $acc->address,
            'images'        => $acc->images ?? [],
            'amenities'     => $acc->amenities ?? [],
            'startingPrice' => $startingPrice,
            'units'         => $units,
        ];
    }
}
