<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PricingRule extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'id',
        'name',
        'description',
        'type',
        'adjustment_type',
        'adjustment_value',
        'start_date',
        'end_date',
        'days_of_week',
        'min_nights',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'adjustment_value' => 'integer',
            'days_of_week' => 'array',
            'min_nights' => 'integer',
            'is_active' => 'boolean',
            'start_date' => 'date:Y-m-d',
            'end_date' => 'date:Y-m-d',
        ];
    }
}
