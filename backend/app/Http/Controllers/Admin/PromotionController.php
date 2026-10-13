<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Promotion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PromotionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Promotion::with('usages');

        if ($request->has('status') && $request->status && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->has('search') && $request->search) {
            $s = '%' . $request->search . '%';
            $query->where(fn($q) => $q->where('code', 'ilike', $s)->orWhere('description', 'ilike', $s));
        }

        $promos = $query->orderBy('created_at', 'desc')->get()->map(function ($p) {
            $totalDiscount = (int) $p->usages->sum('discount_applied');
            return [
                'id'                 => $p->id,
                'code'               => $p->code,
                'description'        => $p->description,
                'discountType'       => $p->discount_type,
                'discountValue'      => $p->discount_value,
                'minSpend'           => $p->min_spend,
                'maxDiscount'        => $p->max_discount,
                'startDate'          => $p->start_date->format('Y-m-d'),
                'endDate'            => $p->end_date->format('Y-m-d'),
                'usageLimit'         => $p->usage_limit,
                'usageCount'         => $p->usage_count,
                'status'             => $p->status,
                'createdAt'          => $p->created_at->toISOString(),
                'totalDiscountGiven' => $totalDiscount,
            ];
        });

        return response()->json(['data' => $promos]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code'          => ['required', 'string', 'unique:promotions,code'],
            'description'   => ['nullable', 'string'],
            'discountType'  => ['required', 'string', 'in:percentage,fixed'],
            'discountValue' => ['required', 'integer', 'min:1'],
            'minSpend'      => ['nullable', 'integer', 'min:0'],
            'maxDiscount'   => ['nullable', 'integer', 'min:0'],
            'startDate'     => ['required', 'date_format:Y-m-d'],
            'endDate'       => ['required', 'date_format:Y-m-d', 'after_or_equal:startDate'],
            'usageLimit'    => ['required', 'integer', 'min:1'],
        ]);

        $promo = Promotion::create([
            'id'             => 'promo-' . Str::uuid(),
            'code'           => strtoupper(trim($validated['code'])),
            'description'    => $validated['description'] ?? null,
            'discount_type'  => $validated['discountType'],
            'discount_value' => $validated['discountValue'],
            'min_spend'      => $validated['minSpend'] ?? 0,
            'max_discount'   => $validated['maxDiscount'] ?? null,
            'start_date'     => $validated['startDate'],
            'end_date'       => $validated['endDate'],
            'usage_limit'    => $validated['usageLimit'],
            'usage_count'    => 0,
            'status'         => 'active',
        ]);

        return response()->json([
            'data' => [
                'id'                 => $promo->id,
                'code'               => $promo->code,
                'description'        => $promo->description,
                'discountType'       => $promo->discount_type,
                'discountValue'      => $promo->discount_value,
                'minSpend'           => $promo->min_spend,
                'maxDiscount'        => $promo->max_discount,
                'startDate'          => $promo->start_date->format('Y-m-d'),
                'endDate'            => $promo->end_date->format('Y-m-d'),
                'usageLimit'         => $promo->usage_limit,
                'usageCount'         => $promo->usage_count,
                'status'             => $promo->status,
                'createdAt'          => $promo->created_at->toISOString(),
                'totalDiscountGiven' => 0,
            ],
            'message' => 'Promotion created successfully.'
        ], 201);
    }

    public function show(string $id): JsonResponse
    {
        $promo = Promotion::with('usages.booking')->find($id);
        if (!$promo) return response()->json(['message' => 'Promotion not found.'], 404);
        return response()->json(['data' => $promo]);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $promo = Promotion::find($id);
        if (!$promo) return response()->json(['message' => 'Promotion not found.'], 404);

        $validated = $request->validate([
            'description'   => ['nullable', 'string'],
            'status'        => ['sometimes', 'string', 'in:active,expired,scheduled,disabled'],
            'usageLimit'    => ['sometimes', 'integer', 'min:1'],
        ]);

        if (isset($validated['usageLimit'])) {
            $validated['usage_limit'] = $validated['usageLimit'];
            unset($validated['usageLimit']);
        }

        $promo->update($validated);
        return response()->json(['data' => $promo, 'message' => 'Promotion updated successfully.']);
    }

    public function updateStatus(Request $request, string $id): JsonResponse
    {
        $request->validate(['status' => ['required', 'string', 'in:active,expired,scheduled,disabled']]);
        $promo = Promotion::find($id);
        if (!$promo) return response()->json(['message' => 'Promotion not found.'], 404);

        $promo->update(['status' => $request->status]);
        return response()->json(['message' => 'Promotion status updated.', 'status' => $promo->status]);
    }
}
