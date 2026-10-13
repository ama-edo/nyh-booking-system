<?php

namespace Database\Seeders;

use App\Models\PricingRule;
use App\Models\Promotion;
use Illuminate\Database\Seeder;

class PricingAndPromotionSeeder extends Seeder
{
    public function run(): void
    {
        $rules = [
            [
                'id' => 'rule-001',
                'name' => 'Peak Bali Season (July–August)',
                'description' => 'High season surcharge for summer vacation influx across all properties.',
                'type' => 'seasonal',
                'adjustment_type' => 'percentage',
                'adjustment_value' => 25,
                'start_date' => '2026-07-01',
                'end_date' => '2026-08-31',
                'is_active' => true,
            ],
            [
                'id' => 'rule-002',
                'name' => 'Weekend Surge (Friday & Saturday)',
                'description' => 'Automatic weekend adjustment for short weekend getaways.',
                'type' => 'weekend',
                'adjustment_type' => 'percentage',
                'adjustment_value' => 15,
                'days_of_week' => [5, 6],
                'is_active' => true,
            ],
            [
                'id' => 'rule-003',
                'name' => 'Year-End Festive Holidays',
                'description' => 'Holiday surge for Christmas and New Year peak demand in Bali.',
                'type' => 'seasonal',
                'adjustment_type' => 'percentage',
                'adjustment_value' => 35,
                'start_date' => '2026-12-20',
                'end_date' => '2027-01-05',
                'is_active' => true,
            ],
            [
                'id' => 'rule-004',
                'name' => 'Extended Stay Incentive (7+ Nights)',
                'description' => 'Reward longer bookings with a 10% discount on total stay.',
                'type' => 'length_of_stay',
                'adjustment_type' => 'percentage',
                'adjustment_value' => -10,
                'min_nights' => 7,
                'is_active' => true,
            ],
        ];

        foreach ($rules as $r) {
            PricingRule::updateOrCreate(['id' => $r['id']], $r);
        }

        $promotions = [
            [
                'id' => 'promo-001',
                'code' => 'BALISUMMER26',
                'description' => 'Summer season 20% discount on all villa and studio stays.',
                'discount_type' => 'percentage',
                'discount_value' => 20,
                'min_spend' => 1000000,
                'max_discount' => 500000,
                'start_date' => '2026-06-01',
                'end_date' => '2026-09-30',
                'usage_limit' => 100,
                'usage_count' => 42,
                'status' => 'active',
            ],
            [
                'id' => 'promo-002',
                'code' => 'WELCOMEBALI',
                'description' => 'Rp 200,000 welcome voucher for first-time guests.',
                'discount_type' => 'fixed',
                'discount_value' => 200000,
                'min_spend' => 800000,
                'start_date' => '2026-01-01',
                'end_date' => '2026-12-31',
                'usage_limit' => 200,
                'usage_count' => 86,
                'status' => 'active',
            ],
            [
                'id' => 'promo-003',
                'code' => 'LONGSTAY15',
                'description' => '15% off bookings with minimum spend of Rp 3,000,000.',
                'discount_type' => 'percentage',
                'discount_value' => 15,
                'min_spend' => 3000000,
                'start_date' => '2026-03-01',
                'end_date' => '2026-11-30',
                'usage_limit' => 50,
                'usage_count' => 18,
                'status' => 'active',
            ],
        ];

        foreach ($promotions as $p) {
            Promotion::updateOrCreate(['id' => $p['id']], $p);
        }
    }
}
