<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Promotion extends Model
{
    use HasFactory, SoftDeletes;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'id',
        'code',
        'description',
        'discount_type',
        'discount_value',
        'min_spend',
        'max_discount',
        'start_date',
        'end_date',
        'usage_limit',
        'usage_count',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'discount_value' => 'integer',
            'min_spend' => 'integer',
            'max_discount' => 'integer',
            'usage_limit' => 'integer',
            'usage_count' => 'integer',
            'start_date' => 'date:Y-m-d',
            'end_date' => 'date:Y-m-d',
        ];
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class, 'promotion_id');
    }

    public function usages(): HasMany
    {
        return $this->hasMany(PromotionUsage::class, 'promotion_id');
    }

    public function isValidForAmount(int $subtotal): bool
    {
        $today = now()->format('Y-m-d');
        if ($this->status !== 'active') return false;
        if ($this->start_date > $today || $this->end_date < $today) return false;
        if ($this->usage_limit > 0 && $this->usage_count >= $this->usage_limit) return false;
        if ($subtotal < $this->min_spend) return false;
        return true;
    }

    public function calculateDiscount(int $subtotal): int
    {
        if (!$this->isValidForAmount($subtotal)) return 0;

        if ($this->discount_type === 'percentage') {
            $discount = (int) round(($subtotal * $this->discount_value) / 100);
            if ($this->max_discount && $discount > $this->max_discount) {
                $discount = $this->max_discount;
            }
            return $discount;
        }

        return min($this->discount_value, $subtotal);
    }
}
