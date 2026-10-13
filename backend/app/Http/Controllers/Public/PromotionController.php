<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Promotion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PromotionController extends Controller
{
    /**
     * Validate a promo code against a cart subtotal.
     * POST /api/promotions/validate
     */
    public function validate(Request $request): JsonResponse
    {
        $request->validate([
            'code'     => ['required', 'string'],
            'subtotal' => ['required', 'integer', 'min:0'],
        ]);

        $code = strtoupper(trim($request->code));
        $promo = Promotion::where('code', $code)->first();

        if (!$promo) {
            return response()->json([
                'isValid' => false,
                'message' => 'Invalid promotion code.',
            ], 404);
        }

        if (!$promo->isValidForAmount($request->subtotal)) {
            $reason = 'Promotion code is not applicable for this stay.';
            if ($promo->status !== 'active') {
                $reason = 'This promotion is no longer active.';
            } elseif ($promo->usage_limit > 0 && $promo->usage_count >= $promo->usage_limit) {
                $reason = 'Promotion code usage limit has been reached.';
            } elseif ($request->subtotal < $promo->min_spend) {
                $reason = 'Minimum spend of Rp ' . number_format($promo->min_spend, 0, ',', '.') . ' is required.';
            }

            return response()->json([
                'isValid' => false,
                'message' => $reason,
            ], 422);
        }

        $discountAmount = $promo->calculateDiscount($request->subtotal);

        return response()->json([
            'isValid'        => true,
            'discountAmount' => $discountAmount,
            'promotion'      => [
                'id'            => $promo->id,
                'code'          => $promo->code,
                'description'   => $promo->description,
                'discountType'  => $promo->discount_type,
                'discountValue' => $promo->discount_value,
            ],
            'message'        => 'Promotion code applied successfully.',
        ]);
    }
}
