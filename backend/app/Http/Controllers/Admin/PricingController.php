<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AccommodationUnit;
use App\Models\PricingRule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PricingController extends Controller
{
    /**
     * Get pricing overview matrix and stats.
     * GET /api/admin/pricing
     */
    public function index(Request $request): JsonResponse
    {
        $units = AccommodationUnit::with('accommodation')->orderBy('name')->get();
        $rules = PricingRule::all();

        $weekendRule = $rules->where('type', 'weekend')->where('is_active', true)->first();
        $seasonalRule = $rules->where('type', 'seasonal')->where('is_active', true)->first();

        $weekendMultiplier = $weekendRule ? (1 + ($weekendRule->adjustment_value / 100)) : 1.15;
        $peakMultiplier    = $seasonalRule ? (1 + ($seasonalRule->adjustment_value / 100)) : 1.25;

        $unitRows = $units->map(function ($u) use ($weekendMultiplier, $peakMultiplier) {
            $base = $u->price_per_night;
            return [
                'unitId'            => $u->id,
                'unitName'          => $u->name,
                'accommodationName' => $u->accommodation?->name ?? 'Property',
                'type'              => $u->type,
                'baseRate'          => $base,
                'weekendRate'       => (int) round($base * $weekendMultiplier),
                'peakRate'          => (int) round($base * $peakMultiplier),
                'isCustomPricing'   => false,
            ];
        });

        $activeRulesCount = $rules->where('is_active', true)->count();
        $avgNightlyRate = (int) round($units->avg('price_per_night') ?? 0);

        return response()->json([
            'data' => [
                'stats' => [
                    'avgNightlyRate'   => $avgNightlyRate,
                    'activeRulesCount' => $activeRulesCount,
                    'totalUnits'       => $units->count(),
                    'weekendSurge'     => $weekendRule ? $weekendRule->adjustment_value : 15,
                ],
                'units' => $unitRows,
                'rules' => $rules->map(fn($r) => [
                    'id'              => $r->id,
                    'name'            => $r->name,
                    'description'     => $r->description,
                    'type'            => $r->type,
                    'adjustmentType'  => $r->adjustment_type,
                    'adjustmentValue' => $r->adjustment_value,
                    'daysOfWeek'      => $r->days_of_week,
                    'startDate'       => $r->start_date?->format('Y-m-d'),
                    'endDate'         => $r->end_date?->format('Y-m-d'),
                    'minNights'       => $r->min_nights,
                    'isActive'        => $r->is_active,
                ]),
            ]
        ]);
    }
}
