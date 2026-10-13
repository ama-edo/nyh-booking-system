<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            [
                'group' => 'property',
                'key' => 'property_settings',
                'value' => [
                    'propertyName' => 'NYH Hospitality',
                    'contactEmail' => 'reservations@nyh.id',
                    'contactPhone' => '+62 361 123 4567',
                    'address' => 'Jl. Raya Ubud No. 88',
                    'city' => 'Ubud, Bali',
                    'country' => 'Indonesia',
                    'timezone' => 'Asia/Makassar',
                    'checkInTime' => '14:00',
                    'checkOutTime' => '12:00',
                    'logoUrl' => '',
                    'websiteUrl' => 'https://nyh.id',
                ],
            ],
            [
                'group' => 'booking',
                'key' => 'booking_settings',
                'value' => [
                    'minNights' => 1,
                    'maxNights' => 30,
                    'cancellationWindowDays' => 3,
                    'depositPercent' => 100, // Confirmed 100% full payment
                    'taxRatePercent' => 11,  // Confirmed 11% exclusive tax
                    'overbookingBuffer' => 0, // Confirmed 0 strict
                    'allowSameDayBooking' => false,
                    'requireIdVerification' => true,
                ],
            ],
            [
                'group' => 'notifications',
                'key' => 'notification_settings',
                'value' => [
                    'newBooking' => true,
                    'cancellation' => true,
                    'paymentReceived' => true,
                    'checkInReminder' => true,
                    'lowAvailability' => false,
                    'dailySummary' => true,
                ],
            ],
        ];

        foreach ($settings as $item) {
            Setting::updateOrCreate(['key' => $item['key']], $item);
        }
    }
}
