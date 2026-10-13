<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PricingRule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PricingRuleController extends Controller
{
    public function index(): JsonResponse
    {
        $rules = PricingRule::all();
        return response()->json(['data' => $rules]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'            => ['required', 'string', 'max:255'],
            'description'     => ['nullable', 'string'],
            'type'            => ['required', 'string', 'in:seasonal,weekend,length_of_stay,early_bird'],
            'adjustmentType'  => ['required', 'string', 'in:percentage,fixed'],
            'adjustmentValue' => ['required', 'integer'],
            'daysOfWeek'      => ['nullable', 'array'],
            'startDate'       => ['nullable', 'date_format:Y-m-d'],
            'endDate'         => ['nullable', 'date_format:Y-m-d'],
            'minNights'       => ['nullable', 'integer', 'min:1'],
            'isActive'        => ['nullable', 'boolean'],
        ]);

        $rule = PricingRule::create([
            'id'               => 'rule-' . Str::uuid(),
            'name'             => $validated['name'],
            'description'      => $validated['description'] ?? null,
            'type'             => $validated['type'],
            'adjustment_type'  => $validated['adjustmentType'],
            'adjustment_value' => $validated['adjustmentValue'],
            'days_of_week'     => $validated['daysOfWeek'] ?? null,
            'start_date'       => $validated['startDate'] ?? null,
            'end_date'         => $validated['endDate'] ?? null,
            'min_nights'       => $validated['minNights'] ?? null,
            'is_active'        => $validated['isActive'] ?? true,
        ]);

        return response()->json(['data' => $rule, 'message' => 'Pricing rule created successfully.'], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $rule = PricingRule::find($id);
        if (!$rule) return response()->json(['message' => 'Pricing rule not found.'], 404);

        $validated = $request->validate([
            'name'            => ['sometimes', 'string', 'max:255'],
            'adjustmentValue' => ['sometimes', 'integer'],
            'isActive'        => ['sometimes', 'boolean'],
        ]);

        if (isset($validated['adjustmentValue'])) {
            $validated['adjustment_value'] = $validated['adjustmentValue'];
            unset($validated['adjustmentValue']);
        }

        if (isset($validated['isActive'])) {
            $validated['is_active'] = $validated['isActive'];
            unset($validated['isActive']);
        }

        $rule->update($validated);
        return response()->json(['data' => $rule, 'message' => 'Pricing rule updated successfully.']);
    }

    public function destroy(string $id): JsonResponse
    {
        $rule = PricingRule::find($id);
        if (!$rule) return response()->json(['message' => 'Pricing rule not found.'], 404);
        $rule->delete();
        return response()->json(['message' => 'Pricing rule deleted successfully.']);
    }
}
