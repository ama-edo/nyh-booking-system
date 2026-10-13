<?php

namespace Database\Seeders;

use App\Models\Accommodation;
use App\Models\AccommodationUnit;
use Illuminate\Database\Seeder;

class AccommodationSeeder extends Seeder
{
    public function run(): void
    {
        $accommodations = [
            [
                'id' => 'acc-001',
                'name' => 'Private Studio Room at Canggu - NYH 1',
                'description' => 'A serene modern studio nestled in a lush bamboo garden. Features a king bed, en-suite bathroom, kitchenette, and a private terrace with garden views. Perfect for solo travelers and couples seeking a peaceful Bali retreat.',
                'type' => 'private_room',
                'location' => 'Ubud, Bali',
                'address' => 'Jl. Raya Ubud, Ubud, Gianyar, Bali',
                'images' => ['/images/category-private-room.jpg'],
                'amenities' => [
                    ['id' => 'a1', 'name' => 'Free Wi-Fi', 'icon' => '📶'],
                    ['id' => 'a2', 'name' => 'Air Conditioning', 'icon' => '❄️'],
                    ['id' => 'a3', 'name' => 'Private Bathroom', 'icon' => '🚿'],
                    ['id' => 'a4', 'name' => 'Kitchenette', 'icon' => '🍳'],
                    ['id' => 'a5', 'name' => 'Garden View', 'icon' => '🌿'],
                ],
                'starting_price' => 450000,
                'status' => 'active',
                'units' => [
                    [
                        'id' => 'unit-001-a',
                        'name' => 'Garden Studio — King',
                        'description' => 'Cozy king bed studio with bamboo garden view and private terrace.',
                        'type' => 'private_room',
                        'capacity' => 2,
                        'price_per_night' => 450000,
                        'status' => 'active',
                        'images' => ['/images/category-private-room.jpg'],
                        'amenities' => [
                            ['id' => 'a1', 'name' => 'Free Wi-Fi', 'icon' => '📶'],
                            ['id' => 'a2', 'name' => 'Air Conditioning', 'icon' => '❄️'],
                            ['id' => 'a3', 'name' => 'Private Bathroom', 'icon' => '🚿'],
                            ['id' => 'a4', 'name' => 'Kitchenette', 'icon' => '🍳'],
                            ['id' => 'a5', 'name' => 'Garden View', 'icon' => '🌿'],
                        ],
                    ],
                    [
                        'id' => 'unit-001-b',
                        'name' => 'Garden Studio — Twin',
                        'description' => 'Comfortable twin bed studio with bamboo garden view.',
                        'type' => 'private_room',
                        'capacity' => 2,
                        'price_per_night' => 420000,
                        'status' => 'active',
                        'images' => ['/images/category-private-room.jpg'],
                        'amenities' => [
                            ['id' => 'a1', 'name' => 'Free Wi-Fi', 'icon' => '📶'],
                            ['id' => 'a2', 'name' => 'Air Conditioning', 'icon' => '❄️'],
                            ['id' => 'a3', 'name' => 'Private Bathroom', 'icon' => '🚿'],
                        ],
                    ],
                ],
            ],
            [
                'id' => 'acc-002',
                'name' => 'Rice Field View Room',
                'description' => 'Wake up to breathtaking Ubud rice terrace views from your private room. A blend of traditional Balinese architecture and modern comfort, with a semi-outdoor bathroom surrounded by tropical plants.',
                'type' => 'private_room',
                'location' => 'Ubud, Bali',
                'address' => 'Jl. Suweta, Ubud, Gianyar, Bali',
                'images' => ['/images/category-private-room.jpg'],
                'amenities' => [
                    ['id' => 'a1', 'name' => 'Free Wi-Fi', 'icon' => '📶'],
                    ['id' => 'a2', 'name' => 'Rice Field View', 'icon' => '🌾'],
                    ['id' => 'a3', 'name' => 'Outdoor Shower', 'icon' => '🚿'],
                    ['id' => 'a6', 'name' => 'Breakfast Included', 'icon' => '🍽️'],
                ],
                'starting_price' => 380000,
                'status' => 'active',
                'units' => [
                    [
                        'id' => 'unit-002-a',
                        'name' => 'Terrace Room',
                        'description' => 'Private room with direct rice terrace views and a private balcony.',
                        'type' => 'private_room',
                        'capacity' => 2,
                        'price_per_night' => 380000,
                        'status' => 'active',
                        'images' => ['/images/category-private-room.jpg'],
                        'amenities' => [
                            ['id' => 'a1', 'name' => 'Free Wi-Fi', 'icon' => '📶'],
                            ['id' => 'a2', 'name' => 'Rice Field View', 'icon' => '🌾'],
                            ['id' => 'a6', 'name' => 'Breakfast Included', 'icon' => '🍽️'],
                        ],
                    ],
                ],
            ],
            [
                'id' => 'acc-003',
                'name' => 'Purnama Private Villa',
                'description' => 'An exclusive private villa with your own infinity pool overlooking Ubud\'s iconic rice terraces. Featuring a fully equipped kitchen, outdoor dining bale, 2 bedrooms, and full butler service.',
                'type' => 'villa',
                'location' => 'Ubud, Bali',
                'address' => 'Jl. Pengosekan, Ubud, Gianyar, Bali',
                'images' => ['/images/category-villa.jpg'],
                'amenities' => [
                    ['id' => 'a1', 'name' => 'Free Wi-Fi', 'icon' => '📶'],
                    ['id' => 'a7', 'name' => 'Private Pool', 'icon' => '🏊'],
                    ['id' => 'a8', 'name' => 'Full Kitchen', 'icon' => '🍳'],
                    ['id' => 'a9', 'name' => 'Butler Service', 'icon' => '🫅'],
                    ['id' => 'a10', 'name' => 'Rice Terrace View', 'icon' => '🌾'],
                    ['id' => 'a2', 'name' => 'Air Conditioning', 'icon' => '❄️'],
                ],
                'starting_price' => 2500000,
                'status' => 'active',
                'units' => [
                    [
                        'id' => 'unit-003-a',
                        'name' => 'Purnama Villa — 2 Bedroom',
                        'description' => 'Complete private villa with 2 bedrooms, private infinity pool, and full kitchen.',
                        'type' => 'villa',
                        'capacity' => 4,
                        'price_per_night' => 2500000,
                        'status' => 'active',
                        'images' => ['/images/category-villa.jpg'],
                        'amenities' => [
                            ['id' => 'a1', 'name' => 'Free Wi-Fi', 'icon' => '📶'],
                            ['id' => 'a7', 'name' => 'Private Pool', 'icon' => '🏊'],
                            ['id' => 'a8', 'name' => 'Full Kitchen', 'icon' => '🍳'],
                            ['id' => 'a9', 'name' => 'Butler Service', 'icon' => '🫅'],
                            ['id' => 'a10', 'name' => 'Rice Terrace View', 'icon' => '🌾'],
                        ],
                    ],
                ],
            ],
            [
                'id' => 'acc-004',
                'name' => 'Seminyak Beach Villa',
                'description' => 'Sophisticated beachside villa just 200m from Seminyak beach. Features a private pool, outdoor dining, and modern Balinese interior design. Ideal for families and groups seeking a premium beach experience.',
                'type' => 'villa',
                'location' => 'Seminyak, Bali',
                'address' => 'Jl. Oberoi, Seminyak, Kuta, Badung, Bali',
                'images' => ['/images/category-villa.jpg'],
                'amenities' => [
                    ['id' => 'a1', 'name' => 'Free Wi-Fi', 'icon' => '📶'],
                    ['id' => 'a7', 'name' => 'Private Pool', 'icon' => '🏊'],
                    ['id' => 'a11', 'name' => 'Beach Access', 'icon' => '🏖️'],
                    ['id' => 'a12', 'name' => 'Outdoor Dining', 'icon' => '🍽️'],
                    ['id' => 'a2', 'name' => 'Air Conditioning', 'icon' => '❄️'],
                ],
                'starting_price' => 3200000,
                'status' => 'active',
                'units' => [
                    [
                        'id' => 'unit-004-a',
                        'name' => 'Beach Villa — 3 Bedroom',
                        'description' => 'Spacious 3-bedroom villa near Seminyak beach with private pool.',
                        'type' => 'villa',
                        'capacity' => 6,
                        'price_per_night' => 3200000,
                        'status' => 'active',
                        'images' => ['/images/category-villa.jpg'],
                        'amenities' => [
                            ['id' => 'a1', 'name' => 'Free Wi-Fi', 'icon' => '📶'],
                            ['id' => 'a7', 'name' => 'Private Pool', 'icon' => '🏊'],
                            ['id' => 'a11', 'name' => 'Beach Access', 'icon' => '🏖️'],
                        ],
                    ],
                ],
            ],
            [
                'id' => 'acc-005',
                'name' => 'Canggu Social Hostel',
                'description' => 'A vibrant community-focused dormitory for students, digital nomads, and long-stay travelers in the heart of Canggu. Includes co-working space, communal kitchen, social events, and fast Wi-Fi. Meet your Bali community here.',
                'type' => 'dormitory',
                'location' => 'Canggu, Bali',
                'address' => 'Jl. Batu Bolong, Canggu, Kuta Utara, Badung, Bali',
                'images' => ['/images/category-dormitory.jpg'],
                'amenities' => [
                    ['id' => 'a1', 'name' => 'Free Wi-Fi', 'icon' => '📶'],
                    ['id' => 'a13', 'name' => 'Co-Working Space', 'icon' => '💻'],
                    ['id' => 'a14', 'name' => 'Communal Kitchen', 'icon' => '🍳'],
                    ['id' => 'a15', 'name' => 'Locker Storage', 'icon' => '🔒'],
                    ['id' => 'a16', 'name' => 'Social Events', 'icon' => '🎉'],
                ],
                'starting_price' => 120000,
                'status' => 'active',
                'units' => [
                    [
                        'id' => 'unit-005-a',
                        'name' => 'Mixed Dorm — 8 Bed',
                        'description' => 'Modern 8-bed mixed dormitory with privacy curtains and personal reading lights.',
                        'type' => 'dormitory',
                        'capacity' => 1,
                        'price_per_night' => 120000,
                        'status' => 'active',
                        'images' => ['/images/category-dormitory.jpg'],
                        'amenities' => [
                            ['id' => 'a1', 'name' => 'Free Wi-Fi', 'icon' => '📶'],
                            ['id' => 'a15', 'name' => 'Locker Storage', 'icon' => '🔒'],
                            ['id' => 'a13', 'name' => 'Co-Working Space', 'icon' => '💻'],
                        ],
                    ],
                    [
                        'id' => 'unit-005-b',
                        'name' => 'Female Dorm — 6 Bed',
                        'description' => 'Female-only 6-bed dormitory with en-suite bathroom.',
                        'type' => 'dormitory',
                        'capacity' => 1,
                        'price_per_night' => 130000,
                        'status' => 'active',
                        'images' => ['/images/category-dormitory.jpg'],
                        'amenities' => [
                            ['id' => 'a1', 'name' => 'Free Wi-Fi', 'icon' => '📶'],
                            ['id' => 'a15', 'name' => 'Locker Storage', 'icon' => '🔒'],
                            ['id' => 'a3', 'name' => 'Private Bathroom', 'icon' => '🚿'],
                        ],
                    ],
                ],
            ],
            [
                'id' => 'acc-006',
                'name' => 'Ubud Student Lodge',
                'description' => 'Affordable long-stay dormitory accommodation tailored for students, interns, and young professionals in Ubud. Fully furnished with monthly rates available, study areas, and a relaxed communal atmosphere.',
                'type' => 'dormitory',
                'location' => 'Ubud, Bali',
                'address' => 'Jl. Monkey Forest, Ubud, Gianyar, Bali',
                'images' => ['/images/category-dormitory.jpg'],
                'amenities' => [
                    ['id' => 'a1', 'name' => 'Free Wi-Fi', 'icon' => '📶'],
                    ['id' => 'a17', 'name' => 'Study Area', 'icon' => '📚'],
                    ['id' => 'a14', 'name' => 'Communal Kitchen', 'icon' => '🍳'],
                    ['id' => 'a15', 'name' => 'Locker Storage', 'icon' => '🔒'],
                ],
                'starting_price' => 95000,
                'status' => 'active',
                'units' => [
                    [
                        'id' => 'unit-006-a',
                        'name' => 'Student Dorm — 4 Bed',
                        'description' => 'Quiet 4-bed dormitory ideal for long-term student stays.',
                        'type' => 'dormitory',
                        'capacity' => 1,
                        'price_per_night' => 95000,
                        'status' => 'active',
                        'images' => ['/images/category-dormitory.jpg'],
                        'amenities' => [
                            ['id' => 'a1', 'name' => 'Free Wi-Fi', 'icon' => '📶'],
                            ['id' => 'a17', 'name' => 'Study Area', 'icon' => '📚'],
                            ['id' => 'a15', 'name' => 'Locker Storage', 'icon' => '🔒'],
                        ],
                    ],
                ],
            ],
        ];

        foreach ($accommodations as $accData) {
            $units = $accData['units'];
            unset($accData['units']);

            $acc = Accommodation::updateOrCreate(['id' => $accData['id']], $accData);

            foreach ($units as $unitData) {
                $unitData['accommodation_id'] = $acc->id;
                AccommodationUnit::updateOrCreate(['id' => $unitData['id']], $unitData);
            }
        }
    }
}
