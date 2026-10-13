<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Booking extends Model
{
    use HasFactory, SoftDeletes;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'id',
        'booking_number',
        'guest_id',
        'unit_id',
        'accommodation_name',
        'unit_name',
        'check_in',
        'check_out',
        'nights',
        'adults',
        'children',
        'status',
        'payment_status',
        'subtotal',
        'tax',
        'discount',
        'additional_fees',
        'grand_total',
        'promotion_id',
        'notes',
        'internal_notes',
        'cancelled_at',
    ];

    protected function casts(): array
    {
        return [
            'check_in' => 'date:Y-m-d',
            'check_out' => 'date:Y-m-d',
            'nights' => 'integer',
            'adults' => 'integer',
            'children' => 'integer',
            'subtotal' => 'integer',
            'tax' => 'integer',
            'discount' => 'integer',
            'additional_fees' => 'integer',
            'grand_total' => 'integer',
            'cancelled_at' => 'datetime',
        ];
    }

    public function guest(): BelongsTo
    {
        return $this->belongsTo(Guest::class, 'guest_id');
    }

    public function unit(): BelongsTo
    {
        return $this->belongsTo(AccommodationUnit::class, 'unit_id');
    }

    public function promotion(): BelongsTo
    {
        return $this->belongsTo(Promotion::class, 'promotion_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class, 'booking_id');
    }

    public function promotionUsage(): HasOne
    {
        return $this->hasOne(PromotionUsage::class, 'booking_id');
    }

    /**
     * Scope to check for date overlaps on a unit.
     * Rule: existingCheckIn < requestedCheckOut AND existingCheckOut > requestedCheckIn
     * Excludes cancelled bookings.
     */
    public function scopeOverlapping($query, string $unitId, string $checkIn, string $checkOut, ?string $excludeBookingId = null)
    {
        return $query->where('unit_id', $unitId)
            ->whereNotIn('status', ['cancelled'])
            ->where('check_in', '<', $checkOut)
            ->where('check_out', '>', $checkIn)
            ->when($excludeBookingId, fn($q) => $q->where('id', '!=', $excludeBookingId));
    }
}
