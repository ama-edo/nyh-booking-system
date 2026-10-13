<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Accommodation extends Model
{
    use HasFactory, SoftDeletes;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'id',
        'name',
        'description',
        'type',
        'location',
        'address',
        'status',
        'images',
        'amenities',
        'starting_price',
    ];

    protected function casts(): array
    {
        return [
            'images' => 'array',
            'amenities' => 'array',
            'starting_price' => 'integer',
        ];
    }

    public function units(): HasMany
    {
        return $this->hasMany(AccommodationUnit::class, 'accommodation_id');
    }
}
