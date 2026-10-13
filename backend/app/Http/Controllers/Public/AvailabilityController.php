<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\AccommodationUnit;
use App\Models\Booking;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AvailabilityController extends Controller
{
    /**
     * Check unit availability for a date range.
     * GET /api/availability?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD&unitId=...&adults=1&children=0
     */
    public function check(Request $request): JsonResponse
    {
        $request->validate([
            'checkIn'   => ['required', 'date_format:Y-m-d'],
            'checkOut'  => ['required', 'date_format:Y-m-d', 'after:checkIn'],
            'unitId'    => ['nullable', 'string', 'exists:accommodation_units,id'],
            'adults'    => ['nullable', 'integer', 'min:1'],
            'children'  => ['nullable', 'integer', 'min:0'],
        ]);

        $checkIn  = $request->checkIn;
        $checkOut = $request->checkOut;
        $unitId   = $request->unitId;
        $guests   = (int) ($request->adults ?? 1) + (int) ($request->children ?? 0);

        // Find all unit IDs that have overlapping non-cancelled bookings
        $bookedUnitIds = Booking::whereNotIn('status', ['cancelled'])
            ->where('check_in', '<', $checkOut)
            ->where('check_out', '>', $checkIn)
            ->pluck('unit_id')
            ->unique()
            ->toArray();

        if ($unitId) {
            $unit = AccommodationUnit::find($unitId);
            $isAvailable = !in_array($unitId, $bookedUnitIds) 
                && $unit->status === 'active' 
                && $unit->capacity >= $guests;

            return response()->json([
                'data' => [
                    'unitId'      => $unitId,
                    'isAvailable' => $isAvailable,
                    'checkIn'     => $checkIn,
                    'checkOut'    => $checkOut,
                    'nights'      => Carbon::parse($checkIn)->diffInDays(Carbon::parse($checkOut)),
                ]
            ]);
        }

        // Return all available active units meeting capacity
        $availableUnits = AccommodationUnit::where('status', 'active')
            ->where('capacity', '>=', $guests)
            ->whereNotIn('id', $bookedUnitIds)
            ->pluck('id');

        return response()->json([
            'data' => [
                'availableUnitIds' => $availableUnits,
                'checkIn'          => $checkIn,
                'checkOut'         => $checkOut,
                'count'            => $availableUnits->count(),
            ]
        ]);
    }
}
